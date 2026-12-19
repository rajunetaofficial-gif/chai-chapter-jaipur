// Offline Three.js renders for the menu. No restaurant-facing page loads this module.
import * as THREE from 'three';

const TAU = Math.PI * 2;
const random = (seed = 1) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};

function texture(draw, size = 512, wrapping = true) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d'), size);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  if (wrapping) map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 4;
  return map;
}

function grain(base, seed, scale = 25, grainSize = 1) {
  return texture((ctx, size) => {
    const rng = random(seed);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);
    const pixels = ctx.getImageData(0, 0, size, size);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const shift = (rng() - .5) * scale;
      for (let channel = 0; channel < 3; channel++) pixels.data[i + channel] += shift;
    }
    ctx.putImageData(pixels, 0, 0);
    for (let i = 0; i < 1900; i++) {
      const shade = rng() > .53 ? '#fff2d5' : '#2c160b';
      ctx.globalAlpha = .025 + rng() * .11;
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.ellipse(rng() * size, rng() * size, .5 + rng() * grainSize, .4 + rng() * grainSize, rng() * TAU, 0, TAU);
      ctx.fill();
    }
  });
}

function material(color, roughness = .65, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, ...extra });
}

function mesh(group, geometry, surface, x = 0, y = 0, z = 0) {
  const object = new THREE.Mesh(geometry, surface);
  object.position.set(x, y, z);
  object.castShadow = true;
  object.receiveShadow = true;
  group.add(object);
  return object;
}

function ring(group, radius, tube, surface, y) {
  const object = mesh(group, new THREE.TorusGeometry(radius, tube, 12, 96), surface, 0, y, 0);
  object.rotation.x = Math.PI / 2;
  return object;
}

function disk(group, radius, surface, y) {
  const object = mesh(group, new THREE.CircleGeometry(radius, 96), surface, 0, y, 0);
  object.rotation.x = -Math.PI / 2;
  return object;
}

// A photo-textured, tessellated circular surface. Its radial height and local
// relief make the photographed toppings and steam-basket contents follow the
// actual rotating object's perspective instead of spinning a flat billboard.
function photographicSurface(group, radius, photo, heightAt, uvRadius = .473) {
  const geometry = new THREE.BufferGeometry();
  const points = [], uvs = [], indices = [];
  const rings = 72, segments = 144;
  for (let row = 0; row <= rings; row++) {
    const fraction = row / rings;
    for (let col = 0; col <= segments; col++) {
      const angle = col / segments * TAU;
      const x = Math.cos(angle) * fraction, z = Math.sin(angle) * fraction;
      const u = .5 + x * uvRadius, v = .5 - z * uvRadius;
      points.push(radius * x, heightAt(fraction, u, v), radius * z);
      uvs.push(u, v);
      if (row < rings && col < segments) {
        const a = row * (segments + 1) + col;
        const b = a + segments + 1;
        indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return mesh(group, geometry, new THREE.MeshBasicMaterial({ map: photo, side: THREE.DoubleSide, transparent: true, alphaTest: .25, toneMapped: false }));
}

function kulhad() {
  const group = new THREE.Group();
  const clayMap = grain('#b85e31', 81, 43, 2.5);
  const clayCanvas = clayMap.image;
  const clayContext = clayCanvas.getContext('2d');
  const mottling = random(48);
  for (let i = 0; i < 15; i++) {
    const x = mottling() * clayCanvas.width, y = mottling() * clayCanvas.height;
    const radius = 24 + mottling() * 65;
    const spot = clayContext.createRadialGradient(x, y, 0, x, y, radius);
    spot.addColorStop(0, i % 3 === 0 ? 'rgba(89,34,16,.31)' : 'rgba(230,145,81,.24)');
    spot.addColorStop(1, 'rgba(160,78,38,0)');
    clayContext.fillStyle = spot;
    clayContext.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  clayMap.needsUpdate = true;
  const clay = material(0xffffff, .88, { map: clayMap, bumpMap: clayMap, bumpScale: .035 });
  const shape = [[0, .02], [.47, .02], [.52, .10], [.55, .25], [.65, .65], [.73, 1.01], [.83, 1.39], [.86, 1.48], [.84, 1.53], [.78, 1.53], [.75, 1.45], [.71, 1.30], [.62, .80], [.47, .15], [0, .13]];
  const geometry = new THREE.LatheGeometry(shape.map(([x, y]) => new THREE.Vector2(x, y)), 192);
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y > .12 && y < 1.37) {
      const angle = Math.atan2(pos.getZ(i), pos.getX(i));
      const rib = (Math.cos(angle * 23 + .18 * Math.sin(angle * 4)) * .028 + Math.sin(angle * 7) * .008) * Math.sin(Math.PI * (y - .12) / 1.25);
      pos.setXYZ(i, pos.getX(i) * (1 + rib), y, pos.getZ(i) * (1 + rib));
    }
  }
  geometry.computeVertexNormals();
  mesh(group, geometry, clay);
  ring(group, .813, .033, clay, 1.501);
  ring(group, .534, .022, clay, .16);
  const tea = texture((ctx, size) => {
    const rng = random(30);
    const grad = ctx.createRadialGradient(size * .42, size * .42, 5, size / 2, size / 2, size * .52);
    grad.addColorStop(0, '#d39a5c'); grad.addColorStop(.72, '#c58b50'); grad.addColorStop(.89, '#d6a66f'); grad.addColorStop(1, '#b47c44');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 1200; i++) {
      const a = rng() * TAU, distance = size * (.35 + rng() * .14), radius = .6 + Math.pow(rng(), 2) * 4.8;
      ctx.beginPath(); ctx.arc(size / 2 + Math.cos(a) * distance, size / 2 + Math.sin(a) * distance, radius, 0, TAU);
      ctx.strokeStyle = `rgba(250, 220, 166, ${.22 + rng() * .40})`; ctx.lineWidth = .55 + rng(); ctx.stroke();
    }
  });
  disk(group, .766, new THREE.MeshBasicMaterial({ map: tea, toneMapped: false }), 1.433);
  return group;
}

function bambooTexture() {
  return texture((ctx, size) => {
    const rng = random(25);
    ctx.fillStyle = '#bc8b48'; ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 400; i++) {
      const y = rng() * size;
      ctx.fillStyle = rng() > .5 ? 'rgba(255,224,171,.16)' : 'rgba(56,32,11,.13)';
      ctx.fillRect(0, y, size, .5 + rng() * 2.4);
    }
    for (let x = 0; x < size; x += 30) {
      ctx.fillStyle = 'rgba(80,43,13,.21)'; ctx.fillRect(x, 0, 1.5, size);
      ctx.fillStyle = 'rgba(242,202,131,.26)'; ctx.fillRect(x + 1, 0, 2, size);
    }
  });
}

function momos(photo) {
  const group = new THREE.Group();
  const bamboo = bambooTexture();
  const wall = material(0xffffff, .86, { map: bamboo, bumpMap: bamboo, bumpScale: .03 });
  const rim = material('#c59a59', .68);
  const profile = [[0, 0], [1.09, 0], [1.2, .06], [1.21, .12], [1.23, .54], [1.21, .59], [1.12, .59], [1.11, .53], [1.10, .15], [0, .15]];
  mesh(group, new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 120), wall);
  ring(group, 1.181, .038, rim, .574);
  ring(group, 1.19, .025, rim, .105);
  for (let i = 0; i < 3; i++) ring(group, 1.224, .009, material('#9e713d', .85), .26 + i * .08);
  const centers = [[.50,.77], [.30,.67], [.71,.67], [.23,.48], [.50,.50], [.77,.47], [.30,.30], [.50,.19], [.70,.30]];
  photographicSurface(group, 1.236, photo, (r, u, v) => {
    if (r > .86) return .52 + .06 * Math.sin(Math.PI * (r - .86) / .14);
    let height = .24;
    for (const [x, y] of centers) {
      const distance = Math.hypot((u - x) / .145, (v - y) / .15);
      if (distance < 1) height = Math.max(height, .25 + .53 * Math.sqrt(1 - distance * distance));
    }
    return height;
  });
  return group;
}

function plate(group, radius) {
  const surface = material('#252624', .36);
  const profile = [[0, .02], [radius * .85, .02], [radius, .075], [radius, .12], [radius * .91, .16], [radius * .79, .09], [0, .09]];
  mesh(group, new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 96), surface);
}

function pizza(photo) {
  const group = new THREE.Group();
  plate(group, 1.55);
  const crust = grain('#c77f36', 114, 52, 5);
  const dough = material(0xffffff, .77, { map: crust, bumpMap: crust, bumpScale: .035 });
  mesh(group, new THREE.CylinderGeometry(1.30, 1.27, .15, 100), dough, 0, .18);
  ring(group, 1.22, .105, dough, .25);
  photographicSurface(group, 1.55, photo, r => {
    if (r < .72) return .31;
    if (r < .81) return .31 + .045 * Math.sin(Math.PI * (r - .72) / .09);
    if (r < .88) return .31 - (r - .81) * 2.5;
    return .135 + .028 * Math.sin(Math.PI * (r - .88) / .12);
  });
  return group;
}

function cake(photo) {
  const group = new THREE.Group();
  plate(group, 1.33);
  const crumb = grain('#63351f', 41, 44, 3.5);
  const chocolate = material(0xffffff, .53, { map: crumb, bumpMap: crumb, bumpScale: .035 });
  const ganache = material('#64402e', .34);
  mesh(group, new THREE.CylinderGeometry(1.02, 1.04, .76, 96), chocolate, 0, .47);
  mesh(group, new THREE.CylinderGeometry(1.035, 1.025, .075, 96), ganache, 0, .85);
  ring(group, 1.008, .031, ganache, .855);
  const rng = random(117);
  const trim = material('#412217', .55);
  for (let i = 0; i < 92; i++) {
    const angle = i / 92 * TAU;
    const y = .11 + rng() * .13;
    const flake = mesh(group, new THREE.BoxGeometry(.05 + rng() * .06, .047 + rng() * .05, .017), trim, Math.cos(angle) * 1.03, y, Math.sin(angle) * 1.03);
    flake.rotation.y = Math.PI / 2 - angle;
    flake.rotation.z = rng() - .5;
  }
  photographicSurface(group, 1.032, photo, r => .895 + .065 * Math.exp(-Math.pow((r - .8) / .1, 2)), .402);
  return group;
}

const models = { kulhad, momos, pizza, cake };

export async function renderTurntable(name, frameSize = 192, frames = 96, photoSource) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(frameSize, frameSize, false);
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight('#fff4e6', '#786044', 1.45));
  const key = new THREE.DirectionalLight('#fff0d8', 2.75);
  key.position.set(-3.5, 5.5, 5.0); key.castShadow = true;
  key.shadow.mapSize.set(512, 512); key.shadow.camera.left = -2; key.shadow.camera.right = 2;
  key.shadow.camera.top = 2; key.shadow.camera.bottom = -2; key.shadow.bias = -.001;
  scene.add(key);
  const fill = new THREE.DirectionalLight('#f4eddf', .75);
  fill.position.set(3.5, 3.2, -3.5); scene.add(fill);

  const photo = photoSource ? await new THREE.TextureLoader().loadAsync(photoSource) : undefined;
  if (photo) {
    photo.colorSpace = THREE.SRGBColorSpace;
    photo.anisotropy = 4;
  }
  const model = models[name](photo);
  scene.add(model);
  const box = new THREE.Box3().setFromObject(model);
  const center = box.getCenter(new THREE.Vector3());
  const dimensions = box.getSize(new THREE.Vector3());
  const size = Math.max(dimensions.x, dimensions.z, dimensions.y) * (name === 'kulhad' ? 1.41 : 1.22);
  const camera = new THREE.OrthographicCamera(-size / 2, size / 2, size / 2, -size / 2, .01, 30);
  camera.position.set(0, center.y + (name === 'pizza' ? 4.4 : 3.2), name === 'pizza' ? 4.1 : 5.5);
  camera.lookAt(center);
  const cols = 12;
  const atlas = document.createElement('canvas');
  atlas.width = frameSize * cols;
  atlas.height = frameSize * Math.ceil(frames / cols);
  const context = atlas.getContext('2d');
  const compactSize = 128;
  const compact = document.createElement('canvas');
  compact.width = compactSize * cols;
  compact.height = compactSize * Math.ceil(frames / cols);
  const compactContext = compact.getContext('2d');
  compactContext.imageSmoothingQuality = 'high';
  for (let frame = 0; frame < frames; frame++) {
    model.rotation.y = frame / frames * TAU;
    renderer.render(scene, camera);
    context.drawImage(renderer.domElement, frame % cols * frameSize, Math.floor(frame / cols) * frameSize);
    compactContext.drawImage(renderer.domElement, frame % cols * compactSize, Math.floor(frame / cols) * compactSize, compactSize, compactSize);
    if (frame % 12 === 0) await new Promise(resolve => setTimeout(resolve, 0));
  }
  renderer.dispose();
  model.traverse(object => {
    if (!object.isMesh) return;
    object.geometry.dispose();
    for (const mat of Array.isArray(object.material) ? object.material : [object.material]) {
      mat.map?.dispose(); mat.bumpMap?.dispose(); mat.dispose();
    }
  });
  return { large: atlas.toDataURL('image/webp', .86).split(',')[1], compact: compact.toDataURL('image/webp', .81).split(',')[1] };
}
