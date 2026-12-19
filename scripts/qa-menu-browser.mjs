// Local production-preview QA via Chrome DevTools. No real reservation is sent.
import { mkdir, writeFile } from 'node:fs/promises';
import { MENU_CATEGORIES, MENU_ITEMS, FEATURED_ITEMS, PRODUCT_ASSET_MANIFEST, formatMenuPrice } from '../src/data/menuData.ts';

const base = process.env.MENU_QA_URL || 'http://127.0.0.1:4182';
const port = process.env.MENU_RENDER_DEBUG_PORT || '9239';
const target = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' }).then(res => res.json());
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(resolve => socket.addEventListener('open', resolve, { once: true }));
const pending = new Map();
const failures = [];
const errors = [];
const results = [];
let nextId = 0;
socket.addEventListener('message', event => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
  if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') errors.push(message.params.args.map(arg => arg.value || arg.description).join(' '));
  if (!pending.has(message.id)) return;
  const { resolve, reject } = pending.get(message.id);
  pending.delete(message.id);
  message.error ? reject(new Error(message.error.message)) : resolve(message.result);
});
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++nextId;
  pending.set(id, { resolve, reject });
  socket.send(JSON.stringify({ id, method, params }));
});
const evaluate = async expression => {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result.value;
};
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
function check(passed, label, details) {
  results.push({ passed: Boolean(passed), label, details });
  if (!passed) failures.push({ label, details });
  console.log(passed ? 'PASS' : 'FAIL', label, details ?? '');
}
const motion = value => send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value }] });
async function navigate(path, width, height) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 640 });
  await send('Page.navigate', { url: base + path });
  for (let i = 0; i < 60; i++) {
    if (await evaluate(`location.href.startsWith(${JSON.stringify(base + path.split('#')[0])}) && !!document.querySelector('main h1')`)) break;
    await wait(60);
  }
  await wait(350);
}
async function screenshot(name) {
  const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await writeFile(`scripts/menu-qa/${name}.png`, Buffer.from(result.data, 'base64'));
}
const items = () => evaluate(`[...document.querySelectorAll('.menu-product-grid .menu-item-card')].map(el=>[el.querySelector('.menu-item-name').textContent,el.querySelector('.menu-item-price').textContent])`);
const expected = items => items.map(item => [item.name, formatMenuPrice(item.price)]);
const selected = () => evaluate('document.querySelector("#menu-category-heading")?.textContent');
const select = async id => {
  await evaluate(`document.querySelector('.menu-category-button[data-category="${id}"]').click()`);
  await wait(350);
};
const navbarClear = () => evaluate(`(() => {
  const nav=document.querySelector('[data-navbar-row]').getBoundingClientRect();
  const heading=document.querySelector('.menu-detail-heading').getBoundingClientRect();
  const sidebar=document.querySelector('.menu-sidebar')?.getBoundingClientRect();
  return {nav:Math.round(nav.bottom), heading:Math.round(heading.top), sidebar:sidebar?Math.round(sidebar.top):null};
})()`);

await mkdir('scripts/menu-qa', { recursive: true });
await send('Page.enable');
await send('Page.bringToFront');
await send('Runtime.enable');
await send('Network.enable');
await send('Network.setBlockedURLs', { urls: ['*fonts.googleapis.com*', '*fonts.gstatic.com*', '*maps.google*', '*.mp4'] });
await send('Page.addScriptToEvaluateOnNewDocument', { source: `
  window.qaHour=13;
  const ActualDate=Date;
  window.Date=class extends ActualDate{constructor(...args){if(args.length)super(...args);else super(2026,11,17,window.qaHour,0,0)}};
  window.qaPaint=[];
  try{new PerformanceObserver(list=>window.qaPaint.push(...list.getEntries().map(e=>({name:e.name,startTime:e.startTime})))).observe({type:'paint',buffered:true})}catch{}
` });
await motion('reduce');
await navigate('/menu/', 1440, 900);
check(await selected() === MENU_CATEGORIES[0].name, 'desktop default category');
for (const category of MENU_CATEGORIES) {
  await select(category.id);
  check(JSON.stringify(await items()) === JSON.stringify(expected(category.items)), `${category.name}: prices and entries`);
  check(await evaluate('document.querySelectorAll(".menu-detail-heading").length === 1'), `${category.name}: one active showcase`);
  const bounds = await navbarClear();
  check(bounds.heading >= bounds.nav && bounds.sidebar >= bounds.nav, `${category.name}: navbar clearance`, bounds);
}
await select('quick-snacks');
await evaluate('window.scrollTo({top:document.querySelector(".menu-product-grid").getBoundingClientRect().top + scrollY + 140,behavior:"instant"})');
await wait(100);
await select('cold-coffee');
const deepBounds = await navbarClear();
check(deepBounds.heading >= deepBounds.nav && deepBounds.heading <= deepBounds.nav + 25, 'sidebar selection from deep scroll aligns showcase below navbar', deepBounds);
const files = PRODUCT_ASSET_MANIFEST.flatMap(a => a.imagePath ? [a.imagePath, a.thumbnailPath] : []);
const decode = await evaluate(`Promise.all(${JSON.stringify(files)}.map(async src=>{const img=new Image();img.src=src;try{await img.decode();return img.naturalWidth>0}catch{return false}})).then(values=>values.filter(Boolean).length)`);
check(decode === files.length, 'all product images decode', { decoded: decode, expected: files.length });

for (const query of ['mango', 'kitkat', 'coffee', 'cheese', 'pizza', 'unknown-qa']) {
  await evaluate(`(()=>{const input=document.querySelector('#menu-search');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,${JSON.stringify(query)});input.dispatchEvent(new Event('input',{bubbles:true}))})()`);
  await wait(200);
  check(JSON.stringify(await items()) === JSON.stringify(expected(MENU_ITEMS.filter(i=>i.name.toLowerCase().includes(query)))), `search ${query}`);
}
check(await evaluate('!!document.querySelector(".menu-empty")'), 'search empty state');
await evaluate('document.querySelector(".menu-search button").click()');
await wait(200);
check(await evaluate('document.querySelector("#menu-search").value===""'), 'clear search');

const viewports = [[1280,720],[1366,768],[1440,900],[1536,864],[1920,1080],[320,568],[360,800],[375,812],[390,844],[412,915],[430,932],[768,1024],[820,1180],[1024,768]];
for (const [width,height] of viewports) {
  await navigate('/menu/', width, height);
  const layout = await evaluate(`({width:innerWidth,client:document.documentElement.clientWidth,page:document.documentElement.scrollWidth,categoryCount:document.querySelectorAll('.menu-category-grid .menu-category-button').length,sidebar:!!document.querySelector('.menu-sidebar')})`);
  check(layout.page <= layout.client + 1 && (width < 1024 ? layout.categoryCount === 13 : layout.sidebar), `category layout ${width}×${height}`, layout);
  await select('quick-snacks');
  const details = await evaluate(`({width:document.documentElement.scrollWidth,client:document.documentElement.clientWidth,columns:getComputedStyle(document.querySelector('.menu-product-grid')).gridTemplateColumns.split(' ').length,overflow:[...document.querySelectorAll('.menu-item-card')].some(el=>el.getBoundingClientRect().right>document.documentElement.clientWidth+1),cards:document.querySelectorAll('.menu-product-grid .menu-item-card').length})`);
  const clear = await navbarClear();
  check(details.width <= details.client + 1 && !details.overflow && details.cards === 8 && clear.heading >= clear.nav && (width < 1440 || details.columns >= 4), `product layout and clear navbar ${width}×${height}`, { ...details, ...clear });
}

await navigate('/menu/', 390, 844);
await evaluate(`document.querySelector('[data-category="specialty-cakes"]').scrollIntoView({block:'center',behavior:'instant'})`);
const gridScroll = await evaluate('scrollY');
await select('specialty-cakes');
check(await selected() === 'Specialty Cakes', 'mobile category selection');
await evaluate('document.querySelector(".menu-all-categories").click()');
await wait(300);
check(await evaluate('!!document.querySelector(".menu-category-grid")') && Math.abs(await evaluate('scrollY') - gridScroll) <= 3, 'mobile category back scroll restore');
await evaluate('history.forward()'); await wait(300);
check(await selected() === 'Specialty Cakes', 'native history forward');
await evaluate('history.back()'); await wait(300);
check(await evaluate('!!document.querySelector(".menu-category-grid")'), 'native history back');
await navigate('/menu/?category=invalid', 390, 844);
check(await evaluate('!location.search && !!document.querySelector(".menu-category-grid")'), 'invalid direct link fallback');

await navigate('/menu/?category=momos', 1440, 900);
check(await selected() === 'Steamed & Fried Momos', 'direct link');
check(await evaluate('getComputedStyle(document.querySelector(".menu-category-float")).animationName === "none" && getComputedStyle(document.querySelector(".menu-steam")).display === "none"'), 'reduced motion');
await motion('no-preference');
await wait(900);
check(await evaluate('!!document.querySelector(".menu-sidebar [data-category=chai-specials] .menu-category-turntable")'), 'existing sidebar turntable resumes when reduced motion is disabled');
for (const id of ['chai-specials','momos','pizzas-bites','specialty-cakes']) {
  await select(id);
  for (let n=0;n<25;n++) {
    if (await evaluate('!!document.querySelector(".menu-detail-heading .menu-category-turntable")')) break;
    await wait(100);
  }
  const sample = () => evaluate(`(()=>{const visual=document.querySelector('.menu-detail-heading .menu-category-visual'); const atlas=visual.querySelector('.menu-category-turntable'); const steam=visual.querySelector('.menu-steam-trail'); return {frame:atlas?getComputedStyle(atlas).backgroundPosition:null,play:atlas?getComputedStyle(atlas).animationPlayState:null,steam:steam?getComputedStyle(steam).transform:null,steamOpacity:steam?getComputedStyle(steam).opacity:null}})()`);
  const snapshots = [await sample()];
  if (id === 'momos' || id === 'chai-specials') await screenshot(`animation-${id}-0s`);
  for (let index=1;index<=3;index++) {
    await wait(index === 3 ? 4000 : 2000);
    snapshots.push(await sample());
    if (id === 'momos' || id === 'chai-specials') await screenshot(`animation-${id}-${index===3?8:index*2}s`);
  }
  check(snapshots.every(s=>s.play==='running') && new Set(snapshots.map(s=>s.frame)).size>=3, `${id} rotating without hover`, snapshots.map(s=>s.frame));
  if (id === 'chai-specials' || id === 'momos') check(snapshots.every(s=>s.steam && s.steam!=='none') && new Set(snapshots.map(s=>s.steam)).size>=3, `${id} independent changing steam`, snapshots.map(s=>s.steamOpacity));
}
await select('cold-coffee');
check(await evaluate('!document.querySelector(".menu-detail-heading .menu-steam") && getComputedStyle(document.querySelector(".menu-detail-heading .menu-category-float")).animationPlayState==="running"'), 'cold coffee perspective animation without steam');
await screenshot('desktop-cold-coffee');
await select('thick-shakes'); await screenshot('desktop-shakes');
await select('french-fries'); await screenshot('desktop-fries');
await select('momos');
for (const [hour,theme] of [[8,'morning'],[13,'day'],[18,'evening'],[22,'night']]) {
  await evaluate(`window.qaHour=${hour};window.dispatchEvent(new Event('focus'));`); await wait(450);
  check(await evaluate('document.documentElement.dataset.theme') === theme, `automatic ${theme} theme`);
  await screenshot(`theme-${theme}`);
}
for (const theme of ['morning','day','evening','night']) {
  await evaluate('document.querySelector(\'button[aria-label^="Current theme:"]\').click()'); await wait(200);
  check(await evaluate('document.documentElement.dataset.theme') === theme, `manual ${theme} theme`);
}

await navigate('/menu/', 390, 844);
await wait(600);
check(await evaluate('!!document.querySelector("[data-category=chai-specials] .menu-category-turntable")'), 'mobile automatic chai turntable');
check(await evaluate(`getComputedStyle(document.querySelector('[data-category="specialty-cakes"] .menu-category-float')).animationPlayState === 'paused'`), 'offscreen category animations pause');
await screenshot('mobile-categories');
await select('momos'); await wait(500); await screenshot('mobile-momos');
await navigate('/menu/',390,844);
await evaluate(`document.querySelector('[data-category="chai-specials"]').focus()`);
await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
await send('Input.dispatchKeyEvent',{type:'char',key:'Enter',code:'Enter',text:'\r',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13}); await wait(300);
check(await selected() === MENU_CATEGORIES[0].name, 'keyboard category selection');

await motion('reduce');
await navigate('/#menu', 1440, 900);
const featured = await evaluate(`[...document.querySelectorAll('.menu-item-card--featured')].map(el=>[el.querySelector('.menu-item-name').textContent,el.querySelector('.menu-item-price').textContent,el.getAttribute('href'),el.querySelector('img').getAttribute('src')])`);
check(JSON.stringify(featured) === JSON.stringify(FEATURED_ITEMS.map(item=>[item.name,formatMenuPrice(item.price),'/menu/?category='+item.categoryId, '/images/menu/products/'+item.image+'-640.webp'])), 'six homepage featured product-specific assets, pricing and links');
check(await evaluate('document.querySelector(".menu-primary-cta").getAttribute("href")==="/menu/"'), 'homepage menu CTA');
await screenshot('homepage-featured');
await navigate('/#reserve', 390, 844);
check(await evaluate('!document.querySelector("#reserve form").checkValidity()'), 'booking requires valid guest inputs');
await evaluate(`(()=>{window.qaOpened={opener:null,location:{href:''}};window.open=()=>window.qaOpened;for(const [id,value] of [['guest-name','QA Guest'],['guest-phone','9999999999']]){const el=document.getElementById(id);Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,value);el.dispatchEvent(new Event('input',{bubbles:true}))}})()`);
await wait(250);
await evaluate('document.querySelector("#reserve form").requestSubmit()'); await wait(250);
check(await evaluate('window.qaOpened.location.href.startsWith("https://wa.me/") && decodeURIComponent(window.qaOpened.location.href).includes("QA Guest")'), 'booking prepares WhatsApp URL (intercepted locally)');

await send('Network.setCacheDisabled',{cacheDisabled:true});
await navigate('/menu/',390,844);
await wait(500);
const performance = await evaluate(`({paint:window.qaPaint,domContentLoaded:performance.getEntriesByType('navigation')[0]?.domContentLoadedEventEnd,menuResources:performance.getEntriesByType('resource').filter(x=>x.name.includes('/images/menu/')).length,menuBytes:performance.getEntriesByType('resource').filter(x=>x.name.includes('/images/menu/')).reduce((sum,x)=>sum+x.transferSize,0)})`);
await motion('no-preference');
await navigate('/menu/',390,844);
await wait(900);
const animatedPerformance = await evaluate(`({paint:window.qaPaint,domContentLoaded:performance.getEntriesByType('navigation')[0]?.domContentLoadedEventEnd,menuResources:performance.getEntriesByType('resource').filter(x=>x.name.includes('/images/menu/')).length,menuBytes:performance.getEntriesByType('resource').filter(x=>x.name.includes('/images/menu/')).reduce((sum,x)=>sum+x.transferSize,0)})`);
console.log('Local cold-cache mobile timing (reduced motion)', performance);
console.log('Local cold-cache mobile timing (animated)', animatedPerformance);
console.log('Runtime errors', errors, 'failed assertions', failures);
await writeFile('scripts/menu-qa/results.json', JSON.stringify({ results, errors, failures, performance, animatedPerformance }, null, 2));
socket.close();
await fetch(`http://127.0.0.1:${port}/json/close/${target.id}`).catch(()=>{});
if (failures.length || errors.length) process.exitCode = 1;
