import { test } from 'node:test';
import assert from 'node:assert/strict';
import { browserFromUserAgent, tabsToText } from '../server/browserTabs.js';

test('grabbed tabs become paste lines, skipping TabVault and browser pages', () => {
  const text = tabsToText([
    { title: 'Fractions Worksheet - Google Classroom', url: 'https://classroom.google.com/c/abc' },
    { title: 'TabVault', url: 'http://127.0.0.1:5173/' },
    { title: 'New Tab', url: 'chrome://newtab/' },
    { title: 'https://en.wikipedia.org/wiki/Moon', url: 'https://en.wikipedia.org/wiki/Moon' },
    { title: 'Spelling\nList.pdf', url: 'file:///Users/kid/Spelling%20List.pdf' },
  ]);
  assert.equal(
    text,
    'Fractions Worksheet - Google Classroom - https://classroom.google.com/c/abc\nhttps://en.wikipedia.org/wiki/Moon\nSpelling List.pdf',
  );
});

test('picks the browser TabVault is open in', () => {
  const chrome = 'Mozilla/5.0 (Macintosh) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
  const safari = 'Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15';
  assert.equal(browserFromUserAgent(chrome).app, 'Google Chrome');
  assert.equal(browserFromUserAgent(safari).app, 'Safari');
  assert.equal(browserFromUserAgent(`${chrome} Edg/131.0.0.0`).app, 'Microsoft Edge');
});
