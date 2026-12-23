<script lang="ts">
	import { invoke } from '@tauri-apps/api/core';
	import { SourceType } from '$lib/classes';
	import LL from '$lib/i18n/i18n-svelte';
	import { globalState } from '$lib/runes/main.svelte';
	import { ProjectService } from '$lib/services/ProjectService';
	import { get } from 'svelte/store';

	type NasheedSuggestion = {
		title: string;
		artist: string;
		query: string;
	};

	const suggestions: NasheedSuggestion[] = [
		{ title: 'Ya Ilahi (Vocals Only)', artist: 'Muad', query: 'Muad Ya Ilahi vocals only nasheed' },
		{ title: 'Ya Nabi Salam Alayka (Arabic)', artist: 'Maher Zain', query: 'Maher Zain Ya Nabi Salam Alayka Arabic vocals only' },
		{ title: 'Shukran Laka Rabbi (No Music)', artist: 'Ahmed Bukhatir', query: 'Ahmed Bukhatir Shukran Laka Rabbi no music' },
		{ title: 'Ana Al\'abdu Nashid', artist: 'Mishary Alafasy', query: 'Mishary Alafasy Ana Al abdu nasheed' },
		{ title: 'La Ilaha Illa Allah', artist: 'Mishary Alafasy', query: 'Mishary Alafasy La Ilaha Illa Allah nasheed' },
		{ title: 'Rahman', artist: 'Mishary Alafasy', query: 'Mishary Alafasy Rahman nasheed' },
		{ title: 'Ahbabtuk', artist: 'Mishary Alafasy', query: 'Mishary Alafasy Ahbabtuk nasheed' },
		{ title: 'La Illah Illa Allah', artist: 'Ahmed Bukhatir', query: 'Ahmed Bukhatir La Illah Illa Allah nasheed' },
		{ title: 'Ya Adheeman', artist: 'Ahmed Bukhatir', query: 'Ahmed Bukhatir Ya Adheeman nasheed' },
		{ title: 'Zayed Al wafa', artist: 'Ahmed Bukhatir', query: 'Ahmed Bukhatir Zayed Al wafa nasheed' },
		{ title: 'Ya Akhi', artist: 'Ahmed Bukhatir', query: 'Ahmed Bukhatir Ya Akhi nasheed' },
		{ title: 'Dunia Albashar', artist: 'Ahmed Bukhatir', query: 'Ahmed Bukhatir Dunia Albashar nasheed' },
		{ title: 'Noori', artist: 'Ahmed Bukhatir', query: 'Ahmed Bukhatir Noori nasheed' },
		{ title: 'Qamarun Qamarun', artist: 'Mohamed Tarek', query: 'Qamarun Qamarun Ya Nabi Salam Alayka Mohamed Tarek' }
	];

	let downloadingQuery = $state<string | null>(null);
	let downloadError = $state('');

	/**
	 * Télécharge la nasheed via yt-dlp puis l'ajoute aux assets du projet.
	 * @param {NasheedSuggestion} suggestion Nasheed à récupérer.
	 * @returns {Promise<void>}
	 */
	async function downloadSuggestion(suggestion: NasheedSuggestion): Promise<void> {
		if (downloadingQuery !== null) return;
		const project = globalState.currentProject;
		if (!project) return;

		downloadingQuery = suggestion.query;
		downloadError = '';
		try {
			// ytsearch1 laisse yt-dlp résoudre la recherche sans ouvrir le navigateur.
			const sourceUrl = `ytsearch1:${suggestion.query}`;
			const downloadPath = await ProjectService.getAssetFolderForProject(project.detail.id);
			const result = await invoke<string>('download_from_youtube', {
				url: sourceUrl,
				type: 'audio',
				downloadPath,
				downloadRequestId: globalThis.crypto?.randomUUID?.() ?? `nasheed-${Date.now()}`,
				options: {}
			});
			project.content.addAsset(result, sourceUrl, SourceType.YouTube, {
				youtubeDownloadType: 'audio'
			});
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			downloadError = `${get(LL).editor.downloadErrorPrefix()} ${message}`;
		} finally {
			downloadingQuery = null;
		}
	}
</script>

<section class="space-y-2">
	<div class="flex items-center gap-2 text-sm font-semibold text-primary">
		<span class="material-icons text-accent-primary text-base">library_music</span>
		{get(LL).editor.downloadFromSocialMedia()}
	</div>
	<p class="text-xs text-thirdly">
		{get(LL).editor.supportedLinksHint()}
	</p>
	<div class="space-y-2">
		{#each suggestions as suggestion (suggestion.title + suggestion.artist)}
			<div class="flex items-center justify-between gap-3 rounded-lg border border-color bg-bg-secondary px-3 py-2">
				<div class="min-w-0">
					<p class="truncate text-sm font-medium text-primary">{suggestion.title}</p>
					<p class="truncate text-xs text-thirdly">{suggestion.artist}</p>
				</div>
				<button
					class="btn flex shrink-0 items-center gap-1 px-3 py-1.5 text-xs"
					type="button"
					disabled={downloadingQuery !== null}
					onclick={() => void downloadSuggestion(suggestion)}
				>
					<span class="material-icons text-sm">
						{downloadingQuery === suggestion.query ? 'sync' : 'download'}
					</span>
					{downloadingQuery === suggestion.query
						? get(LL).editor.downloadingMedia()
						: get(LL).common.download()}
				</button>
			</div>
		{/each}
	</div>
	{#if downloadError}
		<p class="text-xs text-red-400">{downloadError}</p>
	{/if}
</section>