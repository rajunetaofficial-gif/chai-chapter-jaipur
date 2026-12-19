// Render the opening once at build time. The site only decodes a short H.264 clip.
import { build } from 'vite';
import { mkdir, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';

const port = process.env.INTRO_DEBUG_PORT || '9271';
const server = process.env.INTRO_RENDER_URL || 'http://127.0.0.1/';
const frames = 'node_modules/.cache/chai-intro-frames';
const fps = 24;
const frameCount = 56;
const bundle = await build({
  configFile: false,
  logLevel: 'warn',
  build: {
    write: false,
    lib: { entry: 'scripts/chai-intro-scene.mjs', formats: ['es'], fileName: 'chai-intro-render' },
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

function encode(args) {
  const result = spawnSync('ffmpeg.exe', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });
  if (result.status !== 0) throw new Error('FFmpeg could not encode the intro asset');
}

try {
  await send('Page.enable');
  await send('Page.navigate', { url: new URL('images/responsive/raju-neta-gold-192.webp', server).href });
  await new Promise(resolve => setTimeout(resolve, 700));
  await evaluate(`(async () => {
    const moduleUrl = URL.createObjectURL(new Blob([${JSON.stringify(code)}], { type: 'text/javascript' }));
    const module = await import(moduleUrl);
    window.chaiIntroScene = await module.createChaiIntroScene(720, ${JSON.stringify(new URL('images/responsive/raju-neta-gold-192.webp', server).href)});
    URL.revokeObjectURL(moduleUrl);
  })()`);
  await mkdir(frames, { recursive: true });

  const capture = async (time, path) => {
    const base64 = await evaluate(`window.chaiIntroScene.renderFrame(${time})`);
    await writeFile(path, Buffer.from(base64, 'base64'));
  };

  if (process.argv.includes('--test')) {
    for (const time of [0, .8, 1.45, 2.1]) await capture(time, `${frames}/preview-${time}.png`);
  } else {
    for (let frame = 0; frame < frameCount; frame++) {
      await capture(frame / fps, `${frames}/${String(frame).padStart(3, '0')}.png`);
      if (frame % 12 === 0) console.log(`Rendered ${frame + 1}/${frameCount} frames`);
    }
    const input = ['-framerate', String(fps), '-i', `${frames}/%03d.png`, '-frames:v', String(frameCount)];
    const common = ['-c:v', 'libx264', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an'];
    encode([...input, ...common, '-crf', '18', '-maxrate', '900k', '-bufsize', '1800k', 'public/video/intro-chai-pour.mp4']);
    encode([...input, '-vf', 'scale=480:480:flags=lanczos', ...common, '-crf', '20', '-maxrate', '500k', '-bufsize', '1000k', 'public/video/intro-chai-pour-compact.mp4']);
    encode(['-i', `${frames}/000.png`, '-frames:v', '1', '-lossless', '1', 'public/video/intro-chai-pour.webp']);
    encode(['-i', `${frames}/000.png`, '-vf', 'scale=480:480:flags=lanczos', '-frames:v', '1', '-lossless', '1', 'public/video/intro-chai-pour-compact.webp']);
    console.log('Rendered both intro videos and their WebP posters');
  }
} finally {
  socket.close();
  await fetch(`http://127.0.0.1:${port}/json/close/${target.id}`).catch(() => {});
}
