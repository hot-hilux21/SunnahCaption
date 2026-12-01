import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';

import { FawazHadithApiProvider } from '$lib/services/hadith/FawazHadithApiProvider';

describe('FawazHadithApiProvider', () => {
	let fetchMock: ReturnType<typeof vi.fn>;

	beforeEach(() => {
		fetchMock = vi.fn();
		vi.stubGlobal('fetch', fetchMock);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('normalizes editions and filters by language', async () => {
		fetchMock.mockResolvedValueOnce({
			ok: true,
			json: async () => ({
				bukhari: {
					collection: [
						{
							name: 'eng-bukhari',
							book: 'bukhari',
							language: 'English',
							direction: 'ltr'
						},
						{
							name: 'ara-bukhari',
							book: 'bukhari',
							language: 'Arabic',
							direction: 'rtl'
						}
					]
				}
			})
		});

		const provider = new FawazHadithApiProvider();
		const collections = await provider.getCollections('English');

		expect(collections).toHaveLength(1);
		expect(collections[0]).toMatchObject({
			id: 'eng-bukhari',
			book: 'bukhari',
			language: 'English',
			direction: 'ltr'
		});
	});

	it('loads, searches and pages hadiths', async () => {
		fetchMock.mockResolvedValueOnce({
			ok: true,
			json: async () => ({
				metadata: { name: 'Sahih al-Bukhari' },
				hadiths: [
					{
						hadithnumber: 1,
						arabicnumber: 1,
						text: 'Actions are judged by intentions.',
						grades: ['Sahih'],
						reference: { book: 1, hadith: 1 }
					},
					{
						hadithnumber: 2,
						text: 'The strong believer is better.',
						grades: 'not-an-array'
					}
				]
			})
		});

		const provider = new FawazHadithApiProvider();
		const hadiths = await provider.getHadiths({
			collection: 'eng-bukhari',
			search: 'intentions',
			limit: 10,
			offset: 0
		});

		expect(hadiths).toHaveLength(1);
		expect(hadiths[0]).toMatchObject({
			collection: 'eng-bukhari',
			collectionName: 'Sahih al-Bukhari',
			number: 1,
			arabicNumber: 1,
			text: 'Actions are judged by intentions.',
			grades: ['Sahih'],
			reference: { book: 1, hadith: 1 },
			source: 'fawazahmed0/hadith-api'
		});
	});

	it('falls back to the minified edition URL when needed', async () => {
		fetchMock
			.mockResolvedValueOnce({ ok: false })
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({ hadiths: [] })
			});

		const provider = new FawazHadithApiProvider();
		await expect(provider.getHadiths({ collection: 'eng-bukhari' })).resolves.toEqual([]);
		expect(fetchMock).toHaveBeenCalledTimes(2);
	});
});
