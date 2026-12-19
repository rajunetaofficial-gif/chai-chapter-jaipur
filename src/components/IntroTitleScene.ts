import * as THREE from 'three';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { Font, type FontData } from 'three/addons/loaders/FontLoader.js';
import fontData from '../data/intro-font.json';
import { INTRO_WORDS, SHATTER_AT, INTRO_DURATION, type IntroViewport } from './introSequence';

interface Letter {
  mesh: THREE.Mesh<TextGeometry, THREE.ShaderMaterial>;
  word: number;
  advance: number;
  center: THREE.Vector3;
  size: number;
  origin: THREE.Vector3;
}

interface Fragment {
  letter: Letter;
  point: THREE.Vector3;
  velocity: THREE.Vector3;
  spin: THREE.Vector3;
  size: number;
  delay: number;
}

export interface IntroTitleScene {
  renderFrame: (elapsed: number) => void;
  dispose: () => void;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const easeOut = (value: number) => 1 - (1 - value) ** 3;

function createRandom() {
  let seed = 16427;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function tintLetter(geometry: TextGeometry) {
  const position = geometry.getAttribute('position');
  const colors = new Float32Array(position.count * 3);
  const palette = [
    new THREE.Color('#a76b29'),
    new THREE.Color('#f4ce88'),
    new THREE.Color('#b67e36'),
    new THREE.Color('#ffe8bc'),
  ];
  const box = geometry.boundingBox!;
  const height = box.max.y - box.min.y;
  const color = new THREE.Color();

  for (let index = 0; index < position.count; index++) {
    const band = clamp((position.getY(index) - box.min.y) / height) * 3;
    const first = Math.min(2, Math.floor(band));
    color.copy(palette[first]).lerp(palette[first + 1], band - first);
    color.toArray(colors, index * 3);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
}

// Sample the actual front-cap triangles of each glyph. Every chip starts on
// the letter that breaks apart, including the narrow strokes and serifs.
function sampleFace(geometry: TextGeometry, count: number, random: () => number) {
  const positions = geometry.getAttribute('position');
  const normals = geometry.getAttribute('normal');
  const triangles: { a: THREE.Vector3; b: THREE.Vector3; c: THREE.Vector3; total: number }[] = [];
  let total = 0;

  for (let index = 0; index < positions.count; index += 3) {
    if (normals.getZ(index) < 0.9 || normals.getZ(index + 1) < 0.9 || normals.getZ(index + 2) < 0.9) continue;
    const a = new THREE.Vector3().fromBufferAttribute(positions, index);
    const b = new THREE.Vector3().fromBufferAttribute(positions, index + 1);
    const c = new THREE.Vector3().fromBufferAttribute(positions, index + 2);
    const area = b.clone().sub(a).cross(c.clone().sub(a)).length() / 2;
    if (area < 0.000001) continue;
    total += area;
    triangles.push({ a, b, c, total });
  }

  return Array.from({ length: count }, () => {
    if (!triangles.length) return new THREE.Vector3();
    const target = random() * total;
    const triangle = triangles.find(({ total: area }) => area >= target) ?? triangles[triangles.length - 1];
    const u = Math.sqrt(random());
    const v = random();
    return triangle.a.clone().multiplyScalar(1 - u)
      .addScaledVector(triangle.b, u * (1 - v))
      .addScaledVector(triangle.c, u * v);
  });
}

export function createIntroTitleScene(
  canvas: OffscreenCanvas,
  viewport: IntroViewport,
  onContextLost: () => void,
): IntroTitleScene {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: 'low-power',
  });
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
  camera.position.z = 12;
  const root = new THREE.Group();
  scene.add(root);

  // A small purpose-built metal shader avoids the general-purpose lighting
  // and shadow variants that would slow down an opening sequence.
  const metalMaterial = new THREE.ShaderMaterial({
    vertexColors: true,
    uniforms: { studioLight: { value: new THREE.Vector3(-0.6, 0.75, 1) } },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vTint;
      void main() {
        vec4 local = vec4(position, 1.0);
        vec3 localNormal = normal;
        vTint = vec3(1.0);
        #ifdef USE_COLOR
          vTint *= color;
        #endif
        #ifdef USE_INSTANCING
          local = instanceMatrix * local;
          localNormal = mat3(instanceMatrix) * localNormal;
        #endif
        #ifdef USE_INSTANCING_COLOR
          vTint *= instanceColor;
        #endif
        vec4 view = modelViewMatrix * local;
        vNormal = normalize(normalMatrix * localNormal);
        vView = -view.xyz;
        gl_Position = projectionMatrix * view;
      }
    `,
    fragmentShader: `
      uniform vec3 studioLight;
      varying vec3 vNormal;
      varying vec3 vView;
      varying vec3 vTint;
      void main() {
        vec3 n = normalize(vNormal);
        vec3 v = normalize(vView);
        vec3 l = normalize(studioLight);
        float front = max(dot(n, l), 0.0);
        float rim = pow(1.0 - max(dot(n, v), 0.0), 2.0);
        float shine = pow(max(dot(n, normalize(l + v)), 0.0), 32.0);
        float fill = max(dot(n, normalize(vec3(0.8, -0.35, 0.55))), 0.0);
        vec3 metal = vTint * (0.34 + 0.72 * front + 0.24 * fill);
        metal += vec3(1.0, 0.78, 0.47) * (shine * 0.55 + rim * 0.20);
        gl_FragColor = vec4(metal, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  const font = new Font(fontData as unknown as FontData);
  const letters: Letter[] = [];

  INTRO_WORDS.forEach((word, wordIndex) => {
    const size = wordIndex === 2 ? 0.57 : 1;
    for (const char of word) {
      const geometry = new TextGeometry(char, {
        font,
        size,
        depth: size * 0.14,
        curveSegments: 6,
        bevelEnabled: true,
        bevelThickness: size * 0.024,
        bevelSize: size * 0.017,
        bevelSegments: 2,
      });
      geometry.computeBoundingBox();
      tintLetter(geometry);
      const center = geometry.boundingBox!.getCenter(new THREE.Vector3());
      geometry.translate(-center.x, -center.y, -center.z);

      const mesh = new THREE.Mesh(geometry, metalMaterial);
      root.add(mesh);
      letters.push({
        mesh,
        word: wordIndex,
        advance: font.data.glyphs[char].ha / font.data.resolution * size,
        center,
        size,
        origin: new THREE.Vector3(),
      });
    }
  });

  const random = createRandom();
  const fragments: Fragment[] = [];
  for (const letter of letters) {
    const count = letter.word === 2 ? 12 : 24;
    for (const point of sampleFace(letter.mesh.geometry, count, random)) {
      fragments.push({
        letter,
        point,
        velocity: new THREE.Vector3(
          (random() - 0.5) * 4.4,
          (random() - 0.37) * 5.2,
          1.1 + random() * 4.3,
        ),
        spin: new THREE.Vector3(random() * 8 - 4, random() * 10 - 5, random() * 9 - 4.5),
        size: (0.045 + random() ** 2 * 0.14) * letter.size,
        delay: random() * 0.085,
      });
    }
  }

  const fragmentGeometry = new THREE.TetrahedronGeometry(1);
  const chipPositions = fragmentGeometry.getAttribute('position');
  fragmentGeometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(chipPositions.count * 3).fill(1), 3));
  const chips = new THREE.InstancedMesh(fragmentGeometry, metalMaterial, fragments.length);
  chips.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  chips.frustumCulled = false;
  const chipColors = ['#ffdea1', '#d39642', '#f4c579', '#93602a', '#fff0cf'];
  fragments.forEach((_, index) => {
    chips.setColorAt(index, new THREE.Color(chipColors[index % chipColors.length]));
  });
  root.add(chips);

  const transform = new THREE.Object3D();
  let disposed = false;

  const layout = (viewport: IntroViewport) => {
    const { slot } = viewport;
    const width = Math.max(1, viewport.width);
    const height = Math.max(1, viewport.height);
    renderer.setPixelRatio(Math.min(viewport.pixelRatio, 1.5, Math.sqrt(1_050_000 / (width * height))));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    const compact = slot.width < 520;
    const rows = compact ? [[0], [1], [2]] : [[0, 1], [2]];
    const baselines = compact ? [1.05, -0.12, -1.13] : [0.19, -0.90];

    rows.forEach((words, rowIndex) => {
      const row = letters.filter(letter => words.includes(letter.word));
      let pen = 0;
      let left = Infinity;
      let right = -Infinity;
      row.forEach((letter, index) => {
        if (index && row[index - 1].word !== letter.word) pen += 0.36;
        const box = letter.mesh.geometry.boundingBox!;
        letter.origin.set(pen + letter.center.x, baselines[rowIndex] + letter.center.y, 0);
        left = Math.min(left, letter.origin.x + box.min.x);
        right = Math.max(right, letter.origin.x + box.max.x);
        pen += letter.advance + (letter.word === 2 ? 0.13 : 0.015);
      });
      const center = (left + right) / 2;
      row.forEach(letter => { letter.origin.x -= center; });
    });

    const box = new THREE.Box3();
    for (const letter of letters) {
      box.union(letter.mesh.geometry.boundingBox!.clone().translate(letter.origin));
    }
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    letters.forEach(letter => { letter.origin.y -= center.y; });
    const worldPerPixel = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z / height;
    const scale = Math.min(slot.width * 0.94 / size.x, slot.height * 0.92 / size.y) * worldPerPixel;
    root.scale.setScalar(scale);
    root.position.set(
      (slot.left + slot.width / 2 - width / 2) * worldPerPixel,
      -(slot.top + slot.height / 2 - height / 2) * worldPerPixel,
      0,
    );
  };

  const renderFrame = (elapsed: number) => {
    if (disposed) return;
    const breaking = elapsed >= SHATTER_AT;
    const broken = clamp((elapsed - SHATTER_AT) / (INTRO_DURATION - SHATTER_AT));
    metalMaterial.uniforms.studioLight.value.x = -0.8 + 1.6 * clamp(elapsed / SHATTER_AT);

    letters.forEach((letter, index) => {
      const mesh = letter.mesh;
      const side = index % 2 === 0 ? 1 : -1;
      const arrival = clamp((elapsed - 25 - index * 32) / 345);
      const settle = easeOut(arrival);
      const collapse = clamp((elapsed - SHATTER_AT - (index % 5) * 11) / 140);
      mesh.visible = arrival > 0 && collapse < 1;
      mesh.position.copy(letter.origin);
      mesh.position.y -= (1 - settle) * 0.42;
      mesh.position.z = (1 - settle) * 1.6 + collapse * 0.18;
      mesh.rotation.set((1 - settle) * -0.95, side * (1 - settle) * 0.68 + collapse * side * 0.35, 0);
      mesh.scale.setScalar((0.12 + 0.88 * settle) * (1 - collapse));
    });

    chips.visible = breaking;
    if (breaking) {
      fragments.forEach((fragment, index) => {
        const progress = clamp((broken - fragment.delay) / (1 - fragment.delay));
        const travel = easeOut(progress);
        transform.position.copy(fragment.letter.origin).add(fragment.point);
        transform.position.x += (fragment.velocity.x + fragment.letter.origin.x * 0.78) * travel;
        transform.position.y += fragment.velocity.y * travel - 2.2 * progress * progress;
        transform.position.z += fragment.velocity.z * travel;
        transform.rotation.set(fragment.spin.x * travel, fragment.spin.y * travel, fragment.spin.z * travel);
        const size = progress > 0 ? fragment.size * (1 - progress ** 2) : 0;
        transform.scale.set(size, size * 0.68, size * 0.42);
        transform.updateMatrix();
        chips.setMatrixAt(index, transform.matrix);
      });
      chips.instanceMatrix.needsUpdate = true;
    }

    renderer.render(scene, camera);
  };

  const handleContextLost = (event: Event) => {
    event.preventDefault();
    onContextLost();
  };

  layout(viewport);
  renderer.compile(scene, camera);
  canvas.addEventListener('webglcontextlost', handleContextLost);

  return {
    renderFrame,
    dispose() {
      if (disposed) return;
      disposed = true;
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      letters.forEach(letter => letter.mesh.geometry.dispose());
      metalMaterial.dispose();
      fragmentGeometry.dispose();
      chips.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
