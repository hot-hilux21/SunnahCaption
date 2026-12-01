import { describe, expect, it } from 'vitest';

import { getHadithLanguage, hasNativeHadithLanguage } from '$lib/services/hadith/hadithLocale';

describe('hadithLocale', () => {
	it('maps every supported app locale to a provider language', () => {
		expect(getHadithLanguage('ar')).toBe('Arabic');
		expect(getHadithLanguage('de')).toBe('English');
		expect(getHadithLanguage('en')).toBe('English');
		expect(getHadithLanguage('es')).toBe('English');
		expect(getHadithLanguage('fr')).toBe('French');
		expect(getHadithLanguage('id')).toBe('Indonesian');
		expect(getHadithLanguage('tr')).toBe('Turkish');
		expect(getHadithLanguage('zh')).toBe('English');
	});

	it('falls back to English for unknown locales', () => {
		expect(getHadithLanguage('pt')).toBe('English');
	});

	it('reports native provider support', () => {
		expect(hasNativeHadithLanguage('ar')).toBe(true);
		expect(hasNativeHadithLanguage('fr')).toBe(true);
		expect(hasNativeHadithLanguage('de')).toBe(false);
		expect(hasNativeHadithLanguage('zh')).toBe(false);
	});
});
