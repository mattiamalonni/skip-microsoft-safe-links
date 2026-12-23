import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

import { cleanText, getDestination, SAFE_LINK_PATTERNS } from '../src/safe-link.ts';

const OUTLOOK = 'https://eur01.safelinks.protection.outlook.com/';
const wrap = (url: string, page = OUTLOOK) =>
  `${page}?url=${encodeURIComponent(url)}&data=05%7C02&reserved=0`;

test('returns the original URL', () => {
  for (const url of [
    'https://example.com/',
    'https://example.com/a?b=1&c=2#d',
    'https://example.com/?q=100%25',
    'https://example.com/?next=https%3A%2F%2Fother.com%2F%3Fa%3D1%26b%3D2',
    'https://example.com/caff%C3%A8',
    'http://example.com/',
  ]) {
    assert.equal(getDestination(wrap(url)), url);
  }
});

test('supports Outlook, Teams and the clouds of the US government', () => {
  for (const page of [
    OUTLOOK,
    'https://gcc02.safelinks.protection.outlook.com/ap/w-59584e83/',
    'https://usg01.safelinks.protection.office365.us/',
    'https://res.teams.public.onecdn.static.microsoft/evergreen/safelinks/index.html',
    'https://statics.teams.cdn.office.net/evergreen-assets/safelinks/1/atp-safelinks.html',
  ]) {
    assert.equal(getDestination(wrap('https://example.com/', page)), 'https://example.com/');
  }
});

test('ignores the other sites', () => {
  for (const page of [
    'https://example.com/',
    'https://evilsafelinks.protection.outlook.com/',
    'https://safelinks.protection.outlook.com.example.com/',
    'https://example.com/a.safelinks.protection.outlook.com/',
    'https://statics.teams.cdn.office.net/other/',
  ]) {
    assert.equal(getDestination(wrap('https://example.com/', page)), null);
  }
});

test('opens the Safe Links inside others', () => {
  const url = 'https://example.com/?a=1&b=%25';
  assert.equal(getDestination(wrap(wrap(wrap(url)))), url);
  // The inner one has no valid destination, so it is the last one that can be opened
  assert.equal(getDestination(wrap(wrap('mailto:a@b.c'))), wrap('mailto:a@b.c'));
});

test('ignores missing and invalid URLs', () => {
  for (const search of ['', '?url=', '?other=1', '?url=example.com', '?url=%2Fpath']) {
    assert.equal(getDestination(OUTLOOK + search), null);
  }
  assert.equal(getDestination('not a link'), null);
});

test('ignores protocols other than http and https', () => {
  for (const url of ['javascript:alert(1)', 'data:text/html,hi', 'file:///etc/passwd']) {
    assert.equal(getDestination(wrap(url)), null);
  }
});

test('cleans a text', () => {
  const a = 'https://example.com/a';
  const b = 'https://example.com/b?c=1';
  assert.deepEqual(cleanText(`Hi (${wrap(a)}), see\n<${wrap(b)}>. Or https://other.com/.`), {
    text: `Hi (${a}), see\n<${b}>. Or https://other.com/.`,
    count: 2,
  });
  assert.deepEqual(cleanText('No links'), { text: 'No links', count: 0 });
});

const readJson = async (path: string) =>
  JSON.parse(await readFile(new URL(`../src/${path}`, import.meta.url), 'utf8'));

test('runs on the pages it knows', async () => {
  const manifest = await readJson('manifest.json');
  assert.deepEqual(manifest.content_scripts[0].matches, SAFE_LINK_PATTERNS);
});

test('has the same version everywhere, and every translation', async () => {
  const [manifest, packageJson] = await Promise.all([
    readJson('manifest.json'),
    readJson('../package.json'),
  ]);
  assert.equal(manifest.version, packageJson.version);

  const [en, it] = await Promise.all(
    ['en', 'it'].map((language) => readJson(`_locales/${language}/messages.json`)),
  );
  assert.deepEqual(Object.keys(it), Object.keys(en));
});

test('has the text of every message it uses', async () => {
  const messages = await readJson('_locales/en/messages.json');
  const files = await Promise.all(
    ['manifest.json', 'popup.html', 'popup.ts', 'background.ts'].map((file) =>
      readFile(new URL(`../src/${file}`, import.meta.url), 'utf8'),
    ),
  );
  const names = [
    ...files
      .join('\n')
      .matchAll(
        /__MSG_(\w+)__|data-(?:message|placeholder)="(\w+)"|(?:translate|getMessage)\('(\w+)'/g,
      ),
  ].map(([, ...groups]) => groups.find(Boolean)!);
  assert.ok(names.length > 10);
  assert.deepEqual(new Set(names), new Set(Object.keys(messages)));
});
