// Re-render the original Three.js typography frames when the design changes.
// Run with a local website server and a WebGL-enabled Chrome debugging session.
import { mkdir, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { build } from 'vite';
const server = process.env.INTRO_RENDER_URL || 'http://127.0.0.1:5173/';
const debugPort = process.env.INTRO_DEBUG_PORT || '9232';
const bundle = await build({
  configFile: false,
  logLevel: 'warn',
  build: {
    write: false,
    lib: { entry: 'src/components/IntroTitleWorker.ts', formats: ['es'], fileName: 'intro-render-worker' },
    rollupOptions: { output: { inlineDynamicImports: true } },
    minify: 'esbuild',
  },
});
const workerCode = (Array.isArray(bundle) ? bundle[0] : bundle).output.find(chunk => chunk.type === 'chunk').code;
const target = await fetch(`http://127.0.0.1:${debugPort}/json/new?about:blank`,{method:'PUT'}).then(r=>r.json());
const ws = new WebSocket(target.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
ws.addEventListener('message', e => {
  const message = JSON.parse(e.data);
  if (message.id && pending.has(message.id)) {
    const {resolve,reject}=pending.get(message.id);
    message.error ? reject(new Error(message.error.message)) : resolve(message.result);
    pending.delete(message.id);
  }
});
await new Promise(resolve=>ws.addEventListener('open',resolve,{once:true}));
const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});
const evalJS=async expression => {
  const result=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result.value;
};
await send('Page.enable');
await send('Runtime.enable');
await send('Network.enable');
await send('Network.setBlockedURLs',{urls:['*.mp4','*maps.google*','*fonts.googleapis*','*fonts.gstatic*']});
await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
await send('Page.navigate',{url:server});
await new Promise(r=>setTimeout(r,500));
await evalJS(`(() => {
  if (window.worker) window.worker.terminate();
  const workerUrl = URL.createObjectURL(new Blob([${JSON.stringify(workerCode)}], { type: 'text/javascript' }));
  window.initRender = (viewport) => new Promise((resolve,reject)=>{
    const canvas = new OffscreenCanvas(1,1);
    const worker = new Worker(workerUrl,{type:'module'});
    window.worker = worker;
    worker.onmessage=({data})=> data.type==='ready' ? resolve(true) : data.type==='failed' && reject(new Error(data.reason || 'Worker failed'));
    worker.onerror=event=>reject(new Error(event.message));
    worker.postMessage({type:'init',canvas,viewport},[canvas]);
  });
  window.captureFrame = elapsed => new Promise((resolve,reject)=>{
    window.worker.onmessage=({data})=>{
      if(data.type==='failed') reject(new Error(data.reason || 'Render failed'));
      if(data.type==='frame'){
        const reader=new FileReader();
        reader.onload=()=>resolve(reader.result.split(',')[1]);
        reader.onerror=reject;
        reader.readAsDataURL(data.blob);
      }
    };
    window.worker.postMessage({type:'capture',elapsed});
  });
})()`);
const sizes = [
  ['desktop', 1120, 630, { left: 30, top: 202, width: 1060, height: 226 }],
  ['mobile', 540, 960, { left: 19, top: 350, width: 502, height: 260 }],
];
const test = process.argv.includes('--test');
for (const [name,width,height,slot] of sizes) {
  console.log('initializing', name);
  await evalJS(`window.initRender(${JSON.stringify({width,height,slot,pixelRatio:1})})`);
  if (test) {
    const frame = await evalJS('window.captureFrame(850)');
    await writeFile(`intro-render-${name}.png`,Buffer.from(frame,'base64'));
    const shattered = await evalJS('window.captureFrame(1390)');
    await writeFile(`intro-render-${name}-shatter.png`,Buffer.from(shattered,'base64'));
  } else {
    await mkdir(`.intro-frames/${name}`,{recursive:true});
    for(let frame=0;frame<60;frame++){
      const base64=await evalJS(`window.captureFrame(${frame*1000/30})`);
      await writeFile(`.intro-frames/${name}/${String(frame).padStart(3,'0')}.png`,Buffer.from(base64,'base64'));
      if(frame%10===0) console.log(name,frame);
    }
  }
  await evalJS('window.worker.terminate()');
  if (!test) {
    const filename = name === 'desktop' ? 'landscape' : 'portrait';
    const encoded = spawnSync('ffmpeg', [
      '-hide_banner', '-loglevel', 'error', '-y', '-framerate', '30',
      '-i', `.intro-frames/${name}/%03d.png`, '-c:v', 'libx264',
      '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p',
      '-movflags', '+faststart', '-an', `public/video/intro-title-${filename}.mp4`,
    ], { stdio: 'inherit' });
    if (encoded.status !== 0) throw new Error(`Encoding failed for ${name}`);
  }
}
ws.close();
