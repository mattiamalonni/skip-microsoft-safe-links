import { cleanPage } from './page.ts';
import { cleanText } from './safe-link.ts';
import { getSettings, saveSettings } from './settings.ts';

const getElement = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const skip = getElement<HTMLInputElement>('skip');
const input = getElement<HTMLTextAreaElement>('input');
const result = getElement('result');
const output = getElement<HTMLOutputElement>('output');
const copy = getElement<HTMLButtonElement>('copy');
const status = getElement('status');
const cleanPageButton = getElement<HTMLButtonElement>('clean-page');
const pageStatus = getElement('page-status');

const translate = (name: string | undefined) => chrome.i18n.getMessage(name ?? '');

document.documentElement.lang = translate('language');
for (const element of document.querySelectorAll<HTMLElement>('[data-message]')) {
  element.textContent = translate(element.dataset['message']);
}
input.placeholder = translate(input.dataset['placeholder']);

skip.checked = (await getSettings()).skip;
skip.addEventListener('change', () => void saveSettings({ skip: skip.checked }));

cleanPageButton.addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const count = tab?.id === undefined ? null : await cleanPage(tab.id);
  if (count === null) pageStatus.textContent = translate('pageNotAllowed');
  else if (count === 0) pageStatus.textContent = translate('pageWithoutLinks');
  else pageStatus.textContent = chrome.i18n.getMessage('pageCleaned', String(count));
});

input.addEventListener('input', () => {
  const { text, count } = cleanText(input.value);
  output.value = text;
  result.hidden = count === 0;
  status.textContent = count === 0 && input.value.trim() ? translate('nothingFound') : '';
});

copy.addEventListener('click', async () => {
  await navigator.clipboard.writeText(output.value);
  status.textContent = translate('copied');
});

input.focus();
