import assert from 'node:assert/strict';
import { test } from 'node:test';

import { getDestination } from '../src/safe-link.ts';

const wrap = (url: string) => `?url=${encodeURIComponent(url)}&data=05%7C02&reserved=0`;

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

test('ignores missing and invalid URLs', () => {
  for (const search of ['', '?url=', '?other=1', '?url=example.com', '?url=%2Fpath']) {
    assert.equal(getDestination(search), null);
  }
});

test('ignores protocols other than http and https', () => {
  for (const url of ['javascript:alert(1)', 'data:text/html,hi', 'file:///etc/passwd']) {
    assert.equal(getDestination(wrap(url)), null);
  }
});
