import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('static page and browser entry preserve the registration boundary', async () => {
  const [html, ...registrationSources] = await Promise.all([
    readFile('public/index.html', 'utf8'),
    readFile('public/browser-entry.js', 'utf8'),
    ...['browser-entry.ts', 'form-model.ts', 'registration-form-controller.ts', 'registration-page.ts', 'registration-validator.ts', 'registration-view.ts'].map((file) => readFile(`src/registration/${file}`, 'utf8'))
  ]);
  for (const label of ['First Name', 'Last Name', 'Email', 'Password', 'Age', 'Country', 'Terms &amp; Conditions', 'submit-button']) assert.match(html, new RegExp(label));
  assert.match(html, /connect-src 'none'/);
  assert.match(html, /http-equiv="Content-Security-Policy"/);
  assert.match(html, /autocomplete="new-password"/);
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /form-action 'self'/);
  assert.match(html, /<button id="submit-button" type="button">/);
  assert.doesNotMatch(html, /<button id="submit-button" type="submit">/);
  for (const source of registrationSources) assert.doesNotMatch(source, /jira|dotenv|localStorage|sessionStorage|fetch\(|XMLHttpRequest|document\.cookie/);
});