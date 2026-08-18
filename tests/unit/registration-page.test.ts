import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('static registration markup exposes labelled controls and accessible error relationships', async () => {
  const html = await readFile('public/index.html', 'utf8');
  const controls = [
    ['first-name', 'first-name-error'],
    ['last-name', 'last-name-error'],
    ['email', 'email-error'],
    ['password', 'password-error'],
    ['age', 'age-error'],
    ['country', 'country-error'],
    ['accepted-terms', 'terms-error']
  ] as const;

  for (const [controlId, errorId] of controls) {
    assert.match(html, new RegExp(`for="${controlId}"`));
    assert.match(html, new RegExp(`id="${controlId}"`));
    assert.match(html, new RegExp(`aria-describedby="${errorId}"`));
    assert.match(html, new RegExp(`id="${errorId}"`));
  }
  assert.match(html, /<option value="" selected disabled>Select Country<\/option>/);
  assert.match(html, /id="form-status"[^>]*role="status"[^>]*aria-live="polite"/);
});