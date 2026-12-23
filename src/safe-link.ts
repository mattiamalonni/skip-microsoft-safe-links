/**
 * Returns the destination of a Safe Links page, or null when there is nothing safe to open.
 */
export function getDestination(search: string): string | null {
  // URLSearchParams already decodes the value: decoding it again would corrupt URLs that contain "%"
  const url = new URLSearchParams(search).get('url');
  if (!url || !URL.canParse(url)) return null;

  const { protocol, href } = new URL(url);
  return protocol === 'https:' || protocol === 'http:' ? href : null;
}
