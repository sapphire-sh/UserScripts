enum WebsiteKeys {
	TWITTER = 'twitter',
	PIXIV = 'pixiv',
	PIXIV_FANBOX = 'pixiv_fanbox',
	MELONBOOKS = 'melonbooks',
	TORANOANA = 'toranoana',
}

type RegularExpressions = {
	[T in WebsiteKeys]: RegExp;
};

interface Query {
	[key: string]: string;
}

const MELONBOOKS_PRODUCT_URL = 'https://www.melonbooks.co.jp/detail/detail.php';

const parseQuery = (text: string): Query => Object.fromEntries(new URLSearchParams(text));

const stringifyQuery = (query: Query): string => new URLSearchParams(query).toString();

const processQuery = (key: Exclude<WebsiteKeys, WebsiteKeys.TWITTER>, text?: string): string => {
	switch (key) {
		case WebsiteKeys.PIXIV: {
			if (text === undefined || text === '') {
				throw new Error('text not found');
			}
			const query = parseQuery(text);
			return `?${stringifyQuery(query)}`;
		}
		case WebsiteKeys.PIXIV_FANBOX:
		case WebsiteKeys.TORANOANA: {
			return '';
		}
		case WebsiteKeys.MELONBOOKS: {
			if (text === undefined || text === '') {
				throw new Error('text not found');
			}
			const query = parseQuery(text);
			return `?product_id=${query.product_id}`;
		}
	}
};

const getSanitizedURL = (key: WebsiteKeys, match: RegExpMatchArray): string => {
	if (key === WebsiteKeys.TWITTER) {
		const [, screenName, tweetID] = match;
		return `https://twitter.com/${screenName}/status/${tweetID}`;
	}
	const [, matchedURL] = match;
	const baseURL = key === WebsiteKeys.MELONBOOKS ? MELONBOOKS_PRODUCT_URL : matchedURL;
	const query = processQuery(key, match[2]);
	return `${baseURL}${query}`;
};

const regularExpressions: RegularExpressions = {
	[WebsiteKeys.TWITTER]: /^https:\/\/(?:.+\.)?twitter.com\/(.+)\/status\/(\d+)/,
	[WebsiteKeys.PIXIV]: /^(https:\/\/www.pixiv.net\/member_illust.php)\?(.+)#?/,
	[WebsiteKeys.PIXIV_FANBOX]: /^(https:\/\/.+.fanbox.cc\/posts\/\d+)\?(.+)/,
	[WebsiteKeys.TORANOANA]: /^(https?:\/\/www.toranoana.jp\/mailorder\/article\/.+)\?(.+)#?/,
	[WebsiteKeys.MELONBOOKS]: /^(https:\/\/www.melonbooks.co.jp\/(?:detail|products)\/detail.php)\?(.+)#?/,
};

const main = () => {
	const keys = Object.values(WebsiteKeys);
	for (const key of keys) {
		const regularExpression = regularExpressions[key];
		const match = regularExpression.exec(window.location.href);
		if (match === null) {
			continue;
		}
		const url = getSanitizedURL(key, match);
		window.history.replaceState(window.history.state, '', url);
	}
};

try {
	main();
} catch (error) {
	console.error(error);
}

export {};
