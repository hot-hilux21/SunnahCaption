import type { Hadith } from '$lib/types/hadith';

/** Éditions anglaises disponibles dans fawazahmed0/hadith-api. */
const ENGLISH_EDITIONS: Record<string, string> = {
	abudawud: 'eng-abudawud',
	bukhari: 'eng-bukhari',
	ibnmajah: 'eng-ibnmajah',
	malik: 'eng-malik',
	muslim: 'eng-muslim',
	nasai: 'eng-nasai',
	nawawi: 'eng-nawawi',
	qudsi: 'eng-qudsi',
	tirmidhi: 'eng-tirmidhi'
};

export interface ParsedHadithLink {
	/** Édition de l'API à charger, ou `null` si la collection sunnah.com n'est pas disponible. */
	collection: string | null;
	/** Numéro du hadith demandé, lorsqu'il figure dans le lien. */
	hadithNumber?: number;
	/** Lien d'origine normalisé. */
	url: string;
}

/**
 * Extrait le nom de collection et le numéro d'un lien sunnah.com.
 *
 * Formats acceptés : `sunnah.com/bukhari:1`, `sunnah.com/bukhari/1`.
 *
 * @param url URL sunnah.com.
 * @returns Collection API, numéro éventuel et URL normalisée.
 */
function parseSunnahComUrl(url: URL): ParsedHadithLink | null {
	const match = url.pathname.match(/^\/([a-z0-9-]+)(?::|\/)?(\d+)?/i);
	if (!match) return null;

	const slug = match[1].toLowerCase();
	const hadithNumber = match[2] ? Number(match[2]) : undefined;
	return {
		collection: ENGLISH_EDITIONS[slug] ?? null,
		hadithNumber: Number.isFinite(hadithNumber) ? hadithNumber : undefined,
		url: `https://sunnah.com/${slug}${hadithNumber ? `:${hadithNumber}` : ''}`
	};
}

/**
 * Extrait l'édition d'un lien direct vers un fichier JSON de l'API Hadith.
 *
 * @param url URL jsDelivr de l'API.
 * @returns Édition trouvée, ou `null`.
 */
function parseApiEditionUrl(url: URL): string | null {
	const match = url.pathname.match(/\/editions\/([a-z-]+)\.min\.json$/i) ??
		url.pathname.match(/\/editions\/([a-z-]+)\.json$/i);
	return match ? match[1] : null;
}

/**
 * Analyse un lien sunnah.com, un lien direct de l'API Hadith ou un raccourci
 * `collection:numéro`. Un texte de recherche simple renvoie `null`.
 *
 * @param input Saisie utilisateur.
 * @returns Informations extraites du lien, ou `null` si ce n'est pas un lien.
 */
export function parseHadithLink(input: string): ParsedHadithLink | null {
	const value = input.trim();
	if (!value) return null;

	const shorthand = value.match(/^([a-z0-9-]+):(\d+)$/i);
	if (shorthand) {
		const slug = shorthand[1].toLowerCase();
		return {
			collection: ENGLISH_EDITIONS[slug] ?? null,
			hadithNumber: Number(shorthand[2]),
			url: `https://sunnah.com/${slug}:${shorthand[2]}`
		};
	}

	let url: URL;
	try {
		url = new URL(value);
	} catch {
		return null;
	}

	if (url.hostname === 'sunnah.com' || url.hostname === 'www.sunnah.com') {
		return parseSunnahComUrl(url);
	}

	const edition = parseApiEditionUrl(url);
	if (edition) {
		return { collection: edition, url: value };
	}

	return null;
}

/**
 * Construit le lien sunnah.com d'un hadith lorsque sa collection est connue.
 *
 * @param hadith Hadith normalisé.
 * @returns URL de référence ou `null`.
 */
export function getSunnahComUrl(hadith: Hadith): string | null {
	const book = hadith.collection.replace(/^[a-z]{3}-/i, '').toLowerCase();
	if (!Object.values(ENGLISH_EDITIONS).includes(hadith.collection) && !ENGLISH_EDITIONS[book]) {
		return null;
	}
	return `https://sunnah.com/${book}:${hadith.number}`;
}
