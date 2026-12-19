import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { MENU_CATEGORIES, MENU_ITEMS, PRODUCT_ASSET_MANIFEST } from '../src/data/menuData.ts';

const baseline = JSON.parse(await readFile(new URL('./menu-data-baseline.json', import.meta.url), 'utf8'));
const actual = MENU_CATEGORIES.map(({ id, name, items }) => ({
  id, name, items: items.map(({ id, name, price, featured }) => ({ id, name, price, featured })),
}));
const errors = [];
if (JSON.stringify(actual) !== JSON.stringify(baseline)) errors.push('Menu categories, items, prices or featured selections differ from the client baseline.');
if (MENU_CATEGORIES.length !== 13 || MENU_ITEMS.length !== 76) errors.push('Expected 13 categories and 76 entries.');
if (new Set(MENU_ITEMS.map(item => item.id)).size !== 76) errors.push('Duplicate menu item identifiers.');
if (PRODUCT_ASSET_MANIFEST.length !== MENU_ITEMS.length) errors.push('Incomplete asset manifest.');

const seen = new Map();
const hashes = new Map();
const unresolved = [];
let totalBytes = 0;
for (const asset of PRODUCT_ASSET_MANIFEST) {
  if (!asset.imagePath || !asset.thumbnailPath) {
    unresolved.push(asset.productName);
    continue;
  }
  for (const file of [asset.imagePath, asset.thumbnailPath]) {
    if (!/^\/images\/menu\/products\/[a-z0-9-]+-(256|640)\.webp$/.test(file)) {
      errors.push(`Invalid or category image path for ${asset.productName}: ${file}`);
      continue;
    }
    if (seen.has(file)) errors.push(`Repeated path: ${file} (${seen.get(file)}, ${asset.productName})`);
    seen.set(file, asset.productName);
    try {
      const bytes = await readFile(new URL(`../public${file}`, import.meta.url));
      const hash = createHash('sha256').update(bytes).digest('hex');
      if (hashes.has(hash)) errors.push(`Identical product image contents: ${file} and ${hashes.get(hash)}`);
      hashes.set(hash, file);
      totalBytes += bytes.length;
      if (bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.toString('ascii', 8, 12) !== 'WEBP') errors.push(`Invalid WebP: ${file}`);
    } catch (error) {
      errors.push(`${asset.productName}: ${file} missing or unreadable (${error.code || error.message})`);
    }
  }
}

const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const categories = MENU_CATEGORIES.map(category => {
  const cards = PRODUCT_ASSET_MANIFEST.filter(asset => asset.categoryId === category.id).map(asset => `
    <article class="card">
      ${asset.thumbnailPath ? `<img src="../public${escape(asset.thumbnailPath)}" alt="${escape(asset.productName)}" width="256" height="256">` : '<div class="missing">Client photo required</div>'}
      <h3>${escape(asset.productName)}</h3>
      <p>${escape(asset.verification)}</p>
      <code>${escape(asset.imagePath ?? 'No product image assigned')}</code>
    </article>`).join('');
  return `<section><h2>${escape(category.name)} (${category.items.length})</h2><div class="grid">${cards}</div></section>`;
}).join('');
const report = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Chai Chapter — product asset review</title><style>
body{margin:0;padding:30px;background:#f3e9db;color:#25180f;font:15px/1.5 system-ui,sans-serif}h1,h2{font-family:Georgia,serif}h2{margin-top:35px;border-bottom:1px solid #cbb49c;padding-bottom:8px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:14px}.card{min-width:0;padding:12px;background:#fffcf6;border:1px solid #d9c5ac;border-radius:10px;overflow-wrap:anywhere}.card img,.missing{width:100%;height:180px;object-fit:contain;background:#ede0ce;border-radius:6px}.missing{display:grid;place-items:center;color:#805d43;font-size:13px}.card h3{margin:9px 0 5px;font-size:15px}.card p,.card code{font-size:11px}.card code{color:#77553c}header{max-width:900px}p{margin:5px 0}
</style></head><body><header><h1>Product asset review</h1><p>${MENU_ITEMS.length} items · ${PRODUCT_ASSET_MANIFEST.length - unresolved.length} unique product references · ${unresolved.length} pending product photos</p><p>All current product imagery is illustrative. Review the food content and serving presentation with the café before treating any asset as an actual product photograph. Open this file from the project folder.</p></header>${categories}</body></html>`;
await writeFile(new URL('./menu-asset-review.html', import.meta.url), report, 'utf8');

console.log(`${MENU_CATEGORIES.length} categories, ${MENU_ITEMS.length} products, ${MENU_ITEMS.filter(item => item.price === null).length} unconfirmed prices`);
console.log(`${PRODUCT_ASSET_MANIFEST.length - unresolved.length} mapped product references, ${hashes.size} unique verified WebP files, ${(totalBytes / 1024 / 1024).toFixed(2)} MiB total`);
console.log('Unresolved product photo requirements:', unresolved.join('; ') || 'none');
if (errors.length) {
  for (const error of errors) console.error(error);
  process.exitCode = 1;
} else {
  console.log('PASS: original menu data and pricing, unique product paths and content hashes. Development review: scripts/menu-asset-review.html');
}
