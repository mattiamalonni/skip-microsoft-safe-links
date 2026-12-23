import { cleanText, getDestination } from './safe-link.ts';

/**
 * Both functions run in the page, one after the other, so they cannot use anything outside of them.
 * The extension can run in a page only after a click on its icon, or on its menu or shortcut.
 */
function readLinks(): { links: string[]; texts: string[] } {
  const links = new Set<string>();
  const texts = new Set<string>();
  for (const link of document.querySelectorAll<HTMLAnchorElement>('a[href]')) links.add(link.href);

  const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const text = walker.currentNode.nodeValue ?? '';
    if (/safelinks/i.test(text)) texts.add(text);
  }
  return { links: [...links], texts: [...texts] };
}

function replaceLinks(links: Record<string, string>, texts: Record<string, string>): number {
  let count = 0;
  for (const link of document.querySelectorAll<HTMLAnchorElement>('a[href]')) {
    const destination = Object.hasOwn(links, link.href) ? links[link.href] : undefined;
    // Leave alone what the user is writing
    if (destination === undefined || link.isContentEditable) continue;
    link.href = destination;
    count++;
  }

  const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const text = node.nodeValue ?? '';
    const parent = node.parentElement;
    if (!Object.hasOwn(texts, text) || !parent || parent.isContentEditable) continue;
    if (parent.closest('script, style, textarea')) continue;
    node.nodeValue = texts[text]!;
    // The text of a link is about the same link, which is already counted
    if (!parent.closest('a[href]')) count++;
  }
  return count;
}

const toRecord = (entries: [string, string | null][]): Record<string, string> =>
  Object.fromEntries(entries.filter((entry): entry is [string, string] => entry[1] !== null));

/**
 * Replaces the Safe Links of a page with their destinations, until it is loaded again. Returns how
 * many there were, or null where Chrome does not let extensions run.
 */
export async function cleanPage(tabId: number): Promise<number | null> {
  try {
    // Webmails often show messages in a frame
    const frames = await chrome.scripting.executeScript({
      target: { tabId, allFrames: true },
      func: readLinks,
    });
    const counts = await Promise.all(
      frames.map(async ({ frameId, result }) => {
        if (!result) return 0;
        const links = toRecord(result.links.map((link) => [link, getDestination(link)]));
        const texts = toRecord(
          result.texts.map((text) => {
            const cleaned = cleanText(text);
            return [text, cleaned.count > 0 ? cleaned.text : null];
          }),
        );
        if (Object.keys(links).length + Object.keys(texts).length === 0) return 0;
        const [replacement] = await chrome.scripting.executeScript({
          target: { tabId, frameIds: [frameId] },
          func: replaceLinks,
          args: [links, texts],
        });
        return replacement?.result ?? 0;
      }),
    );
    return counts.reduce((total, count) => total + count, 0);
  } catch {
    return null;
  }
}
