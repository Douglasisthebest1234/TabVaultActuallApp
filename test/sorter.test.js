import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classify, parseLine, sortTabs } from '../shared/sorter.js';

test('homework always wins, even on YouTube', () => {
  assert.equal(classify('YouTube - fractions homework help', ''), 'homework');
  assert.equal(classify('Book Report: Hatchet (due Monday)', ''), 'homework');
  assert.equal(classify('Fractions', 'https://www.khanacademy.org/math'), 'homework');
});

test('sorts school, entertainment and other', () => {
  assert.equal(classify('Lincoln Middle School - Lunch Menu', ''), 'school');
  assert.equal(classify('Cool Math Games - Run 3', ''), 'entertainment');
  assert.equal(classify('Netflix - Home', ''), 'entertainment');
  assert.equal(classify('Weather forecast for this weekend', ''), 'other');
});

test('reads titles, links, and "title - link" lines', () => {
  assert.deepEqual(parseLine('Netflix - Home'), { title: 'Netflix - Home', url: '' });
  assert.equal(parseLine('https://en.wikipedia.org/wiki/Solar_System').title, 'Wikipedia · Solar System');
  assert.deepEqual(parseLine('My essay - https://docs.google.com/document/d/abc123def456/edit'), {
    title: 'My essay',
    url: 'https://docs.google.com/document/d/abc123def456/edit',
  });
  assert.equal(parseLine('   '), null);
});

test('skips blank lines and duplicates', () => {
  const groups = sortTabs('Netflix - Home\n\nNetflix - Home\nMath homework');
  assert.equal(groups.entertainment.length, 1);
  assert.equal(groups.homework.length, 1);
});
