/** The pages of Safe Links, as match patterns. The manifest lists the same ones. */
export const SAFE_LINK_PATTERNS: string[] = [
  'https://*.safelinks.protection.outlook.com/*',
  'https://*.safelinks.protection.office365.us/*',
  'https://*.teams.public.onecdn.static.microsoft/*',
  'https://statics.teams.cdn.office.net/evergreen-assets/safelinks/*',
];

const SAFE_LINKS = SAFE_LINK_PATTERNS.map((pattern) => {
  const source = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`^${source.replace('//*\\.', '//([^/]+\\.)?').replace(/\*$/, '.*')}$`);
});

// More than enough for a message forwarded many times
const MAX_DEPTH = 10;

function parseUrl(text: string | null): URL | null {
  return text && URL.canParse(text) ? new URL(text) : null;
}

function unwrap(link: URL): URL | null {
  if (!SAFE_LINKS.some((regExp) => regExp.test(link.origin + link.pathname))) return null;
  // The value is already decoded: decoding it again would corrupt URLs that contain "%"
  const destination = parseUrl(link.searchParams.get('url'));
  const isWebPage = destination?.protocol === 'https:' || destination?.protocol === 'http:';
  return isWebPage ? destination : null;
}

/**
 * Returns the destination of a Safe Link, or null when it is another link or there is nothing safe
 * to open. A Safe Link can contain another one, for example in a forwarded message.
 */
export function getDestination(link: string): string | null {
  let destination: URL | null = null;
  let next = parseUrl(link);
  for (let depth = 0; next && depth < MAX_DEPTH; depth++) {
    next = unwrap(next);
    destination = next ?? destination;
  }
  return destination?.href ?? null;
}

/** Replaces the Safe Links of a text with their destinations. */
export function cleanText(text: string): { text: string; count: number } {
  let count = 0;
  const cleaned = text.replace(/https?:\/\/[^\s<>"']+/gi, (match) => {
    // The punctuation after a link is not part of it
    const link = match.replace(/[).,;:!?\]]+$/, '');
    const destination = getDestination(link);
    if (!destination) return match;
    count++;
    return destination + match.slice(link.length);
  });
  return { text: cleaned, count };
}
