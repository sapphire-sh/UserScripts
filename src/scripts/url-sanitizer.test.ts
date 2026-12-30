import { afterEach, describe, expect, it, vi } from 'vitest';

const openPage = async (href: string): Promise<string> => {
	const location = { href };
	const history = {
		pushState: (_state: unknown, _unused: string, url: string) => {
			location.href = url;
		},
	};
	vi.stubGlobal('window', { location, history });
	vi.resetModules();
	await import('./url-sanitizer');
	return location.href;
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
		expect(await openPage(href)).toBe('https://www.melonbooks.co.jp/detail/detail.php?product_id=3971070');
	});

	it('leaves a melonbooks page that is not a product unchanged', async () => {
		const href = 'https://www.melonbooks.co.jp/search/search.php?name=a';
		expect(await openPage(href)).toBe(href);
	});
});
