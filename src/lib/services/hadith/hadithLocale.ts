import type { Locales } from '$lib/i18n/i18n-types';

/**
 * Langues provider disponibles pour l'API fawazahmed0/hadith-api.
 *
 * L'API ne couvre pas toutes les langues de l'interface SunnahCaption, on
 * conserve donc une liste explicite pour les tests et la documentation.
 */
export const HADITH_PROVIDER_LANGUAGES = [
	'Arabic',
	'English',
	'French',
	'Indonesian',
	'Turkish'
] as const;

/**
 * Correspondance entre la locale applicative SunnahCaption et la langue
 * attendue par le provider de hadiths.
 *
 * Les langues non supportees par le provider retombent sur l'anglais pour
 * conserver un contenu lisible sans blocage.
 *
 * @param locale Locale applicative (`ar`, `de`, `en`, `es`, `fr`, `id`, `tr`, `zh`).
 * @returns Nom de langue provider.
 */
/**
 * Normalise une locale applicative ou un nom de langue provider vers le nom
 * de langue attendu par fawazahmed0/hadith-api.
 *
 * @param localeOrLanguage Locale (`ar`) ou langue provider (`Arabic`, `English`).
 * @returns Nom de langue provider.
 */
export function getHadithLanguage(localeOrLanguage: Locales | string): string {
	const normalized = String(localeOrLanguage).trim().toLowerCase();
	const providerLanguage = {
		arabic: 'Arabic',
		english: 'English',
		french: 'French',
		indonesian: 'Indonesian',
		turkish: 'Turkish'
	}[normalized];
	if (providerLanguage) return providerLanguage;

	switch (localeOrLanguage) {
		case 'ar':
			return 'Arabic';
		case 'fr':
			return 'French';
		case 'id':
			return 'Indonesian';
		case 'tr':
			return 'Turkish';
		case 'de':
		case 'es':
		case 'zh':
		case 'en':
		default:
			return 'English';
	}
}

/**
 * Indique si une locale dispose d'une edition native dans le provider.
 *
 * @param locale Locale applicative.
 * @returns `true` si la langue est supportee nativement.
 */
export function hasNativeHadithLanguage(locale: Locales | string): boolean {
	return locale === 'ar' || locale === 'fr' || locale === 'id' || locale === 'tr' || locale === 'en';
}
