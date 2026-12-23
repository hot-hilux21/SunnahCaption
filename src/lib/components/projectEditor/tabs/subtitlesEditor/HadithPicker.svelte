<script lang="ts">
	import LL, { locale } from '$lib/i18n/i18n-svelte';
	import { globalState } from '$lib/runes/main.svelte';
	import { FawazHadithApiProvider } from '$lib/services/hadith/FawazHadithApiProvider';
	import { getHadithLanguage } from '$lib/services/hadith/hadithLocale';
	import { getSunnahComUrl, parseHadithLink } from '$lib/services/hadith/hadithLink';
	import type { Hadith, HadithCollection } from '$lib/types/hadith';
	import { openUrl } from '@tauri-apps/plugin-opener';
	import { onMount } from 'svelte';
	import { get } from 'svelte/store';

	let { onClose }: { onClose: () => void } = $props();

	const provider = new FawazHadithApiProvider();
	let collections = $state<HadithCollection[]>([]);
	let selectedCollection = $state(globalState.currentProject?.detail.hadithCollection ?? '');
	let hadiths = $state<Hadith[]>([]);
	let selectedHadithKey = $state<string | null>(null);
	let search = $state('');
	let linkInput = $state('');
	let isLoading = $state(false);
	let errorMessage = $state('');
	let loadToken = 0;

	let copy = $derived(
		($LL.editor as unknown as {
			hadithPicker: {
				title: () => string;
				collection: () => string;
				search: () => string;
				linkPlaceholder: () => string;
				load: () => string;
				invalidLink: () => string;
				openOnSunnah: () => string;
				add: () => string;
				noResults: () => string;
				error: () => string;
				source: () => string;
			};
		}).hadithPicker
	);

	let filteredHadiths = $derived.by(() => {
		const needle = search.trim().toLowerCase();
		const matches = needle
			? hadiths.filter(
					(hadith) =>
						hadith.text.toLowerCase().includes(needle) ||
						String(hadith.number).includes(needle)
				)
			: hadiths;
		// Limite le rendu : une collection complète peut contenir des milliers d'entrées.
		return matches.slice(0, 100);
	});

	let selectedHadith = $derived(
		hadiths.find((hadith) => hadithKey(hadith) === selectedHadithKey) ?? null
	);
	let selectedSunnahUrl = $derived(selectedHadith ? getSunnahComUrl(selectedHadith) : null);

	/**
	 * Construit une clé stable pour identifier un hadith dans la liste.
	 * @param {Hadith} hadith Hadith à identifier.
	 * @returns {string} Clé unique.
	 */
	function hadithKey(hadith: Hadith): string {
		return `${hadith.collection}:${hadith.number}`;
	}

	/**
	 * Charge les hadiths d'une collection et ignore les réponses obsolètes.
	 * @param {string} collection Identifiant de l'édition.
	 * @returns {Promise<void>}
	 */
	async function loadHadiths(collection: string, hadithNumber?: number): Promise<void> {
		const token = ++loadToken;
		isLoading = true;
		errorMessage = '';
		hadiths = [];
		selectedHadithKey = null;

		try {
			const loaded = await provider.getHadiths({ collection });
			if (token === loadToken) {
				hadiths = loaded;
				if (hadithNumber !== undefined) {
					const target = loaded.find((hadith) => String(hadith.number) === String(hadithNumber));
					selectedHadithKey = target ? hadithKey(target) : null;
				}
			}
		} catch {
			if (token === loadToken) errorMessage = copy.error();
		} finally {
			if (token === loadToken) isLoading = false;
		}
	}

	/**
	 * Charge un lien sunnah.com/API ou applique la saisie comme filtre de recherche.
	 * @returns {Promise<void>}
	 */
	async function handleLinkSubmit(): Promise<void> {
		const parsed = parseHadithLink(linkInput);
		if (!parsed) {
			search = linkInput.trim();
			return;
		}
		if (!parsed.collection) {
			errorMessage = copy.invalidLink();
			return;
		}
		selectedCollection = parsed.collection;
		await loadHadiths(parsed.collection, parsed.hadithNumber);
	}

	/**
	 * Charge les collections disponibles dans la langue de l'interface,
	 * puis la collection par défaut du projet si elle existe.
	 * @returns {Promise<void>}
	 */
	async function loadCollections(): Promise<void> {
		try {
			collections = await provider.getCollections(getHadithLanguage(get(locale)));
			if (!collections.some((collection) => collection.id === selectedCollection)) {
				selectedCollection = collections[0]?.id ?? '';
			}
			if (selectedCollection) await loadHadiths(selectedCollection);
		} catch {
			errorMessage = copy.error();
		}
	}

	/**
	 * Ajoute le hadith sélectionné comme sous-titre.
	 * @returns {void}
	 */
	function addSelectedHadith(): void {
		if (!selectedHadith) return;

		if (globalState.getSubtitleTrack.addTextSubtitle(selectedHadith.text)) {
			globalState.currentProject?.detail.updateVideoDetailAttributes();
			onClose();
		}
	}

	onMount(() => {
		void loadCollections();
	});
</script>

<section class="flex h-full min-h-0 flex-col gap-2 bg-primary p-3 text-primary">
	<header class="flex items-center justify-between gap-2">
		<div class="flex items-center gap-2 text-sm font-semibold">
			<span class="material-icons text-accent">menu_book</span>
			{copy.title()}
		</div>
		<div class="flex items-center gap-2">
			<button
				class="rounded-md border border-color px-3 py-1.5 text-xs text-secondary"
				type="button"
				onclick={onClose}
			>
				{$LL.common.cancel()}
			</button>
			<button
				class="rounded-md bg-accent-primary px-3 py-1.5 text-xs font-semibold text-black disabled:opacity-50"
				type="button"
				disabled={!selectedHadith}
				onclick={addSelectedHadith}
			>
				{copy.add()}
			</button>
		</div>
	</header>

	<div class="flex items-center gap-2">
		<input
			class="min-w-0 flex-1 rounded-lg border border-color bg-bg-secondary px-3 py-2 text-sm"
			type="text"
			placeholder={copy.linkPlaceholder()}
			bind:value={linkInput}
			onkeydown={(event) => {
				if (event.key === 'Enter') void handleLinkSubmit();
			}}
		/>
		<button
			class="rounded-md border border-color px-3 py-2 text-xs text-secondary"
			type="button"
			onclick={() => void handleLinkSubmit()}
		>
			{copy.load()}
		</button>
	</div>

	<label class="text-xs text-secondary" for="hadith-picker-collection">{copy.collection()}</label>
	<select
		id="hadith-picker-collection"
		class="rounded-lg border border-color bg-bg-secondary px-3 py-2 text-sm"
		value={selectedCollection}
		onchange={(event) => {
			selectedCollection = event.currentTarget.value;
			void loadHadiths(selectedCollection);
		}}
	>
		{#each collections as collection (collection.id)}
			<option value={collection.id}>{collection.name} ({collection.language})</option>
		{/each}
	</select>

	<input
		class="rounded-lg border border-color bg-bg-secondary px-3 py-2 text-sm"
		type="search"
		placeholder={copy.search()}
		bind:value={search}
	/>

	{#if isLoading}
		<p class="p-3 text-xs text-thirdly">{$LL.common.loading()}</p>
	{:else if errorMessage}
		<p class="p-3 text-xs text-red-400">{errorMessage}</p>
	{:else if filteredHadiths.length === 0}
		<p class="p-3 text-xs text-thirdly">{copy.noResults()}</p>
	{:else}
		<div class="min-h-0 flex-1 overflow-y-auto rounded-lg border border-color">
			{#each filteredHadiths as hadith (hadithKey(hadith))}
				<button
					class="block w-full border-b border-color px-3 py-2 text-start text-xs last:border-0 hover:bg-accent"
					class:bg-accent={selectedHadithKey === hadithKey(hadith)}
					type="button"
					onclick={() => (selectedHadithKey = hadithKey(hadith))}
				>
					<span class="font-semibold text-accent-primary">#{hadith.number}</span>
					<span class="mt-1 line-clamp-3 block text-secondary" dir="auto">{hadith.text}</span>
				</button>
			{/each}
		</div>
	{/if}

	<div class="flex items-center justify-between gap-2 text-[10px] text-thirdly">
		<p>{copy.source()}</p>
		{#if selectedSunnahUrl}
			<button
				class="shrink-0 text-accent-primary"
				type="button"
				onclick={() => {
					if (selectedSunnahUrl) void openUrl(selectedSunnahUrl);
				}}
			>
				{copy.openOnSunnah()}
			</button>
		{/if}
	</div>
</section>
