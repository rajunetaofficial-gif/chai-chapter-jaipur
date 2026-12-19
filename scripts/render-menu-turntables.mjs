// Generates transparent 12 x 8 turntable atlases from offline Three.js geometry.
// Run with a dedicated WebGL-enabled Chrome debugging session (port 9239).
import { build } from 'vite';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const port = process.env.MENU_RENDER_DEBUG_PORT || '9239';
const bundle = await build({
  configFile: false,
  logLevel: 'warn',
  build: {
    write: false,
    lib: { entry: 'scripts/menu-turntable-scenes.mjs', formats: ['es'], fileName: 'menu-turntable' },
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
const code = (Array.isArray(bundle) ? bundle[0] : bundle).output.find(chunk => chunk.type === 'chunk').code;
const target = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' }).then(res => res.json());
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(resolve => socket.addEventListener('open', resolve, { once: true }));
let nextId = 0;
const pending = new Map();
socket.addEventListener('message', event => {
  const { id, result, error } = JSON.parse(event.data);
  if (!pending.has(id)) return;
  const { resolve, reject } = pending.get(id);
  pending.delete(id);
  error ? reject(new Error(error.message)) : resolve(result);
});
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++nextId;
  pending.set(id, { resolve, reject });
  socket.send(JSON.stringify({ id, method, params }));
});
async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result.value;
}

try {
  await send('Page.enable');
  await send('Runtime.enable');
  await evaluate(`(async()=>{const blob=URL.createObjectURL(new Blob([${JSON.stringify(code)}],{type:'text/javascript'}));window.renderMenuTurntable=(await import(blob)).renderTurntable;URL.revokeObjectURL(blob);return true})()`);
  await mkdir('public/images/menu/turntables', { recursive: true });
  const selected = process.argv.slice(2);
  for (const name of selected.length ? selected : ['kulhad', 'momos', 'pizza', 'cake']) {
    if (!['kulhad', 'momos', 'pizza', 'cake'].includes(name)) throw new Error(`Unknown model: ${name}`);
    console.log('Rendering', name);
    const photo = name === 'kulhad' ? null : `data:image/webp;base64,${(await readFile(`scripts/menu-textures/${name}-overhead.webp`)).toString('base64')}`;
    const lengths = await evaluate(`window.renderMenuTurntable(${JSON.stringify(name)},192,96,${JSON.stringify(photo)}).then(data=>{window.menuAtlas=data;return {large:data.large.length,compact:data.compact.length}})`);
    for (const variant of ['large', 'compact']) {
      const chunks = [];
      for (let offset = 0; offset < lengths[variant]; offset += 200000) {
        chunks.push(await evaluate(`window.menuAtlas.${variant}.slice(${offset},${offset + 200000})`));
      }
      const buffer = Buffer.from(chunks.join(''), 'base64');
      await writeFile(`public/images/menu/turntables/${name}${variant === 'compact' ? '-compact' : ''}.webp`, buffer);
      console.log(name, variant, buffer.length, 'bytes');
    }
  }
} finally {
  socket.close();
  await fetch(`http://127.0.0.1:${port}/json/close/${target.id}`).catch(() => {});
}
