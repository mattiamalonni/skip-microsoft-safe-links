import { cleanPage } from './page.ts';
import { getDestination, SAFE_LINK_PATTERNS } from './safe-link.ts';

const MENU_ITEM = 'copy-original-link';

chrome.runtime.onInstalled.addListener(async () => {
  // An update of the extension runs this again
  await chrome.contextMenus.removeAll();
  chrome.contextMenus.create({
    id: MENU_ITEM,
    title: chrome.i18n.getMessage('copyOriginalLink'),
    contexts: ['link'],
    targetUrlPatterns: SAFE_LINK_PATTERNS,
  });
});

/**
 * Runs in the page, because a service worker has no access to the clipboard. The Clipboard API works
 * only for a few seconds after a click and not in HTTP pages, unlike this command.
 */
function copy(text: string): boolean {
  const { activeElement } = document;
  const field = document.createElement('textarea');
  field.value = text;
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.documentElement.append(field);
  field.select();
  const isCopied = document.execCommand('copy');
  field.remove();
  if (activeElement instanceof HTMLElement) activeElement.focus({ preventScroll: true });
  return isCopied;
}

async function showBadge(tabId: number, isDone: boolean, text = '✓'): Promise<void> {
  await chrome.action.setBadgeBackgroundColor({ tabId, color: isDone ? '#1a7f37' : '#cf222e' });
  await chrome.action.setBadgeText({ tabId, text: isDone ? text : '!' });
  setTimeout(() => {
    // The tab can be closed in the meantime
    chrome.action.setBadgeText({ tabId, text: '' }).catch(() => {});
  }, 2000);
}

chrome.contextMenus.onClicked.addListener(async ({ menuItemId, linkUrl }, tab) => {
  const destination = linkUrl && getDestination(linkUrl);
  if (menuItemId !== MENU_ITEM || !destination || tab?.id === undefined) return;

  let isCopied = false;
  try {
    const [injection] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: copy,
      args: [destination],
    });
    isCopied = injection?.result === true;
  } catch {
    // Chrome does not let extensions run in some pages, such as the Web Store
  }
  await showBadge(tab.id, isCopied);
});

chrome.commands.onCommand.addListener(async (command, tab) => {
  if (command !== 'clean-page' || tab?.id === undefined) return;
  const count = await cleanPage(tab.id);
  await showBadge(tab.id, count !== null, String(count));
});
