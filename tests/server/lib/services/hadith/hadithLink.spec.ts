import { describe, expect, it } from 'vitest';

import { getSunnahComUrl, parseHadithLink } from '$lib/services/hadith/hadithLink';
import type { Hadith } from '$lib/types/hadith';

describe('hadith links', () => {
	it('maps a sunnah.com hadith link to the API edition', () => {
		expect(parseHadithLink('https://sunnah.com/bukhari:1')).toEqual({
			collection: 'eng-bukhari',
			hadithNumber: 1,
			url: 'https://sunnah.com/bukhari:1'
		});
	});

	it('accepts the collection/number path and API edition links', () => {
		expect(parseHadithLink('https://sunnah.com/muslim/5')?.collection).toBe('eng-muslim');
		expect(
			parseHadithLink(
				'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/eng-tirmidhi.json'
			)?.collection
		).toBe('eng-tirmidhi');
	});

	it('keeps unsupported sunnah.com collections as external links', () => {
		expect(parseHadithLink('https://sunnah.com/riyadussalihin:1')).toEqual({
			collection: null,
			hadithNumber: 1,
			url: 'https://sunnah.com/riyadussalihin:1'
		});
	});

	it('treats plain search text as not being a link', () => {
		expect(parseHadithLink('patience')).toBeNull();
	});

	it('builds the sunnah.com reference for a known hadith', () => {
		const hadith: Hadith = {
			collection: 'eng-bukhari',
			number: 12,
			text: 'Text',
			grades: [],
			source: 'test'
		};

		expect(getSunnahComUrl(hadith)).toBe('https://sunnah.com/bukhari:12');
	});
});
