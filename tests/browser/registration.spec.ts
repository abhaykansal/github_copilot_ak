import { createReadStream, existsSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';

const publicRoot = fileURLToPath(new URL('../../public/', import.meta.url));
let server: Server;
let baseUrl: string;

function contentType(path: string): string {
  return {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8'
  }[extname(path)] ?? 'application/octet-stream';
}

test.beforeAll(async () => {
  server = createServer((request, response) => {
    const requestedPath = request.url === '/' ? '/index.html' : request.url ?? '/index.html';
    const filePath = normalize(join(publicRoot, requestedPath));
    if (!filePath.startsWith(publicRoot) || !existsSync(filePath)) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, { 'Content-Type': contentType(filePath) });
    createReadStream(filePath).pipe(response);
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Test server did not expose a port.');
  baseUrl = `http://127.0.0.1:${address.port}`;
});

test.afterAll(async () => {
  await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

test('renders, validates, corrects, succeeds, and clears without I/O', async ({ page }) => {
  const registrationRequests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/register') || request.method() !== 'GET') registrationRequests.push(request.url());
  });
  await page.goto(baseUrl);
  await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.locator('#first-name-error')).toBeVisible();
  await page.locator('#first-name').fill('Ada');
  await page.locator('#last-name').fill('Lovelace');
  await page.locator('#email').fill('ada@example.com');
  await page.locator('#password').fill('Secure123');
  await page.locator('#age').fill('36');
  await page.locator('#country').selectOption('India');
  await page.locator('#accepted-terms').check();
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.locator('#form-status')).toHaveText('Registration successful!');
  await expect(page.locator('#first-name')).toHaveValue('');
  await expect(page.locator('#password')).toHaveValue('');
  expect(new URL(page.url()).search).toBe('');
  expect(await page.evaluate(() => ({ storage: localStorage.length, cookies: document.cookie }))).toEqual({ storage: 0, cookies: '' });
  expect(registrationRequests).toEqual([]);
});

test('fails closed when the browser entry script is unavailable', async ({ page }) => {
  await page.route('**/browser-entry.js', (route) => route.abort());
  await page.goto(baseUrl);
  await page.locator('#first-name').fill('Ada');
  await page.locator('#email').fill('ada@example.com');
  await page.locator('#password').fill('Secure123');
  await page.getByRole('button', { name: 'Create account' }).click();
  expect(new URL(page.url()).search).toBe('');
  expect(await page.evaluate(() => ({ storage: localStorage.length, cookies: document.cookie }))).toEqual({ storage: 0, cookies: '' });
});
