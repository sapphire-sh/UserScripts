import { afterEach, describe, expect, it, vi } from 'vitest';

interface HistoryEntry {
	state: unknown;
	url: string;
}

const SITE_STATE = { page: 'site state' };

const openPage = async (href: string): Promise<HistoryEntry[]> => {
	const entries: HistoryEntry[] = [{ state: SITE_STATE, url: href }];
	const location = { href };
	const history = {
		state: SITE_STATE,
		pushState: (state: unknown, _unused: string, url: string) => {
			entries.push({ state, url });
			location.href = url;
		},
		replaceState: (state: unknown, _unused: string, url: string) => {
			entries.splice(-1, 1, { state, url });
			location.href = url;
		},
	};
	vi.stubGlobal('window', { location, history });
	vi.resetModules();
	await import('./url-sanitizer');
	return entries;
};

describe('url-sanitizer', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it.each([
		'https://www.melonbooks.co.jp/products/detail.php?product_id=3971070',
		'https://www.melonbooks.co.jp/products/detail.php?product_id=3971070&adult_view=1',
		'https://www.melonbooks.co.jp/detail/detail.php?product_id=3971070',
		'https://www.melonbooks.co.jp/detail/detail.php?product_id=3971070&adult_view=1',
	])('rewrites the melonbooks product URL %s to the detail path with only the product id', async (href) => {
		const entries = await openPage(href);
		expect(entries.at(-1)?.url).toBe('https://www.melonbooks.co.jp/detail/detail.php?product_id=3971070');
	});

	it('leaves a melonbooks page that is not a product unchanged', async () => {
		const href = 'https://www.melonbooks.co.jp/search/search.php?name=a';
		expect(await openPage(href)).toEqual([{ state: SITE_STATE, url: href }]);
	});

	it.each([
		['https://twitter.com/example/status/1?s=20', 'https://twitter.com/example/status/1'],
		[
			'https://www.pixiv.net/member_illust.php?mode=medium&illust_id=1',
			'https://www.pixiv.net/member_illust.php?mode=medium&illust_id=1',
		],
		['https://example.fanbox.cc/posts/1?utm_source=a', 'https://example.fanbox.cc/posts/1'],
		['https://www.toranoana.jp/mailorder/article/1.html?a=b', 'https://www.toranoana.jp/mailorder/article/1.html'],
		[
			'https://www.melonbooks.co.jp/detail/detail.php?product_id=1',
			'https://www.melonbooks.co.jp/detail/detail.php?product_id=1',
		],
	])('rewrites %s in the current history entry and keeps its state', async (href, url) => {
		expect(await openPage(href)).toEqual([{ state: SITE_STATE, url }]);
	});
});
