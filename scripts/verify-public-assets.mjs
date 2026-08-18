import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const htmlPath = join(process.cwd(), 'public', 'index.html');
const html = await readFile(htmlPath, 'utf8');
const references = [...html.matchAll(/(?:src|href)="(\.\/[^"#?]+)"/g)]
  .map((match) => match[1])
  .filter((reference) => reference.endsWith('.js'));

if (references.length === 0) throw new Error('No browser JavaScript assets are referenced by public/index.html.');

const checked = new Set();
const pending = [...references];
while (pending.length > 0) {
  const reference = pending.pop();
  if (checked.has(reference)) continue;
  checked.add(reference);
  const assetPath = join(process.cwd(), 'public', reference.replace(/^\.\//, ''));
  try {
    const source = await readFile(assetPath, 'utf8');
    for (const importMatch of source.matchAll(/from ['"](\.\/[^'"]+\.js)['"]/g)) {
      pending.push(importMatch[1]);
    }
  } catch {
    throw new Error(`Missing published browser asset: ${reference}`);
  }
}

console.log(`Verified ${checked.size} browser assets for publication.`);
