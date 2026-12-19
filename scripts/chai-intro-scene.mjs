// Offline render of the brass kettle, branded glass and flowing chai.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const clamp = value => Math.min(1, Math.max(0, value));
const smooth = (from, to, value) => {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};
const vector = (x, y, z = 0) => new THREE.Vector3(x, y, z);

function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
  const object = new THREE.Mesh(geometry, material);
  object.position.set(x, y, z);
  object.castShadow = true;
  object.receiveShadow = true;
  parent.add(object);
  return object;
}

function lathe(parent, profile, material) {
  return mesh(parent, new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 96), material);
}

function ring(parent, radius, thickness, material, x, y, z = 0) {
  const object = mesh(parent, new THREE.TorusGeometry(radius, thickness, 12, 80), material, x, y, z);
  object.rotation.x = Math.PI / 2;
  return object;
}

function taperedTube(curve, radiusAt, segments = 40, sides = 18) {
  const frames = curve.computeFrenetFrames(segments, false);
  const positions = [];
  const indices = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const point = curve.getPointAt(t);
    const radius = radiusAt(t);
    for (let j = 0; j <= sides; j++) {
      const angle = j / sides * Math.PI * 2;
      const vertex = point.clone()
        .addScaledVector(frames.normals[i], Math.cos(angle) * radius)
        .addScaledVector(frames.binormals[i], Math.sin(angle) * radius);
      positions.push(vertex.x, vertex.y, vertex.z);
      if (i < segments && j < sides) {
        const a = i * (sides + 1) + j;
        const b = a + sides + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createSteam() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { elapsed: { value: 0 }, strength: { value: 0 } },
    vertexShader: `varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      varying vec2 vUv;
      uniform float elapsed;
      uniform float strength;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
      }
      float fbm(vec2 p) {
        return .57*noise(p)+.28*noise(p*2.08)+.15*noise(p*4.2);
      }
      void main() {
        float y = vUv.y;
        float shift = .11*sin(y*9.0-elapsed*2.4)*y + .05*sin(y*17.0+elapsed*1.8)*y;
        float width = .043 + y*.18;
        float ribbon = exp(-2.2*pow((vUv.x-.50-shift)/width,2.0));
        float curls = fbm(vec2(vUv.x*8.5, y*5.8-elapsed*2.5));
        float wisps = smoothstep(.25,.78,curls);
        float fade = smoothstep(0.,.09,y) * (1.0-smoothstep(.60,1.,y));
        float alpha = ribbon*wisps*fade*strength*.72;
        gl_FragColor=vec4(.98,.88,.73,alpha);
      }`,
  });
}

export async function createChaiIntroScene(size, logoUrl) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(size, size, false);
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0c0806');
  scene.fog = new THREE.Fog('#0c0806', 9, 18);
  const environment = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envMap = pmrem.fromScene(environment, .04);
  scene.environment = envMap.texture;
  scene.environmentIntensity = .72;
  environment.dispose();
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(35, 1, .1, 30);
  const key = new THREE.DirectionalLight('#ffe2ac', 2.4);
  key.position.set(-3.6, 5, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 4, bottom: -3, near: .1, far: 12 });
  key.shadow.normalBias = .025;
  key.shadow.bias = -.0003;
  scene.add(key, new THREE.HemisphereLight('#f4ddbb', '#382014', 1.0));
  const rim = new THREE.DirectionalLight('#ffb45c', 2.0);
  rim.position.set(3, 3.8, -3);
  const fill = new THREE.DirectionalLight('#fff4df', 1.15);
  fill.position.set(3, 2.4, 4);
  scene.add(rim, fill);

  const brass = new THREE.MeshStandardMaterial({ color: '#ba843b', metalness: .95, roughness: .29, envMapIntensity: 1.1 });
  const polished = new THREE.MeshStandardMaterial({ color: '#e5b975', metalness: .94, roughness: .21 });
  const darkGold = new THREE.MeshStandardMaterial({ color: '#986128', metalness: .84, roughness: .31 });
  const wood = new THREE.MeshStandardMaterial({ color: '#382014', roughness: .38, metalness: .12 });
  const tea = new THREE.MeshStandardMaterial({ color: '#85451e', roughness: .31, metalness: .02 });
  const teaSurface = new THREE.MeshStandardMaterial({ color: '#b97d49', roughness: .35 });
  const foam = new THREE.MeshStandardMaterial({ color: '#d9ac78', roughness: .45, transparent: true, opacity: .78 });
  const glass = new THREE.MeshPhysicalMaterial({ color: '#fff3db', transparent: true, opacity: .12, metalness: .08, roughness: .08, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.3 });
  const edge = new THREE.MeshPhysicalMaterial({ color: '#fff0d5', transparent: true, opacity: .37, roughness: .11, metalness: .16, depthWrite: false });
  const logo = await new THREE.TextureLoader().loadAsync(logoUrl);
  logo.colorSpace = THREE.SRGBColorSpace;
  const crest = new THREE.MeshBasicMaterial({ map: logo, toneMapped: false });

  // A soft pool of light holds the glass on the tabletop without a hard
  // horizon. The dark surround blends naturally into the website's intro.
  const poolCanvas = document.createElement('canvas');
  poolCanvas.width = poolCanvas.height = 256;
  const poolContext = poolCanvas.getContext('2d');
  const poolGradient = poolContext.createRadialGradient(128,128,10,128,128,128);
  poolGradient.addColorStop(0,'rgba(149,91,41,.34)');
  poolGradient.addColorStop(.45,'rgba(100,58,26,.20)');
  poolGradient.addColorStop(1,'rgba(34,17,7,0)');
  poolContext.fillStyle = poolGradient;
  poolContext.fillRect(0,0,256,256);
  const poolTexture = new THREE.CanvasTexture(poolCanvas);
  poolTexture.colorSpace = THREE.SRGBColorSpace;
  const pool = mesh(scene, new THREE.PlaneGeometry(5.4,5.4), new THREE.MeshBasicMaterial({ map: poolTexture, transparent: true, depthWrite: false, toneMapped: false }), .45, -.012, 0);
  pool.rotation.x = -Math.PI / 2;
  pool.castShadow = false;
  const ground = mesh(scene, new THREE.PlaneGeometry(12,12), new THREE.ShadowMaterial({ opacity: .27, depthWrite: false }), 0, -.005, 0);
  ground.rotation.x = -Math.PI / 2;
  ground.castShadow = false;

  const kettle = new THREE.Group();
  const kettleBody = new THREE.Group();
  kettleBody.position.y = -.65;
  kettle.add(kettleBody);
  scene.add(kettle);
  lathe(kettleBody, [[0,.02],[.42,.02],[.55,.05],[.63,.11],[.72,.24],[.79,.43],[.80,.60],[.75,.78],[.67,.93],[.55,1.04],[.45,1.10],[.43,1.15],[0,1.15]], brass);
  ring(kettleBody, .624, .022, darkGold, 0, .12);
  ring(kettleBody, .437, .026, polished, 0, 1.12);
  lathe(kettleBody, [[0,1.14],[.44,1.14],[.46,1.16],[.43,1.22],[.32,1.28],[.17,1.31],[0,1.32]], brass);
  mesh(kettleBody, new THREE.SphereGeometry(.115, 32, 20), polished, 0, 1.39).scale.y = .65;
  const handleCurve = new THREE.CatmullRomCurve3([
    vector(-.55,.96),vector(-.76,1.30),vector(-.55,1.73),vector(0,1.96),vector(.55,1.73),vector(.76,1.30),vector(.55,.96),
  ]);
  mesh(kettleBody, new THREE.TubeGeometry(handleCurve, 72, .082, 16, false), brass);
  const gripCurve = new THREE.CatmullRomCurve3([vector(-.36,1.85),vector(0,1.96),vector(.36,1.85)]);
  mesh(kettleBody, new THREE.TubeGeometry(gripCurve, 32, .106, 16, false), wood);
  const spoutCurve = new THREE.CatmullRomCurve3([vector(.58,.62),vector(.85,.70),vector(1.05,.91),vector(1.18,1.13),vector(1.43,1.16)]);
  mesh(kettleBody, taperedTube(spoutCurve, t => .19*(1-t)+.066*t), brass);
  const outlet = spoutCurve.getPointAt(1);
  const outletNormal = spoutCurve.getTangentAt(1).normalize();
  const mouth = mesh(kettleBody, new THREE.CircleGeometry(.057, 32), new THREE.MeshStandardMaterial({ color: '#170d06', roughness: .72 }), outlet.x, outlet.y, outlet.z);
  mouth.quaternion.setFromUnitVectors(vector(0,0,1),outletNormal);
  const mouthRim = mesh(kettleBody, new THREE.TorusGeometry(.066,.013,12,40), polished, outlet.x, outlet.y, outlet.z);
  mouthRim.quaternion.copy(mouth.quaternion);
  mesh(kettleBody, new THREE.CircleGeometry(.248, 72), crest, 0, .57, .801);
  mesh(kettleBody, new THREE.TorusGeometry(.251,.009,10,64), polished, 0, .57, .807);

  const cupX = .83;
  const cup = new THREE.Group();
  cup.position.x = cupX;
  scene.add(cup);
  const cupWall = lathe(cup, [[0,.035],[.29,.035],[.35,.07],[.36,.13],[.41,.72],[.49,1.25],[.49,1.29],[.46,1.30],[.44,1.26],[.39,.72],[.32,.14],[.27,.10],[0,.10]], glass);
  cupWall.castShadow = false;
  cupWall.renderOrder = 5;
  ring(cup, .477, .022, edge, 0, 1.285).renderOrder = 6;
  ring(cup, .326, .021, edge, 0, .075).renderOrder = 6;
  for (let index = 0; index < 10; index++) {
    const angle = index * Math.PI * 2 / 10;
    const corner = new THREE.CatmullRomCurve3([vector(.348*Math.cos(angle),.13,.348*Math.sin(angle)),vector(.409*Math.cos(angle),.73,.409*Math.sin(angle)),vector(.476*Math.cos(angle),1.25,.476*Math.sin(angle))]);
    const rib = mesh(cup, new THREE.TubeGeometry(corner, 18, .009, 8, false), edge);
    rib.renderOrder = 6;
    rib.castShadow = false;
  }
  const cupCrest = mesh(cup, new THREE.CircleGeometry(.235, 64), crest, 0, .63, .418);
  cupCrest.renderOrder = 7;
  mesh(cup, new THREE.TorusGeometry(.239,.009,8,64), polished, 0, .63, .423).renderOrder = 7;

  const liquid = mesh(cup, new THREE.CylinderGeometry(.34,.31,.1,80), tea);
  const surface = mesh(cup, new THREE.CircleGeometry(1, 80), teaSurface);
  surface.rotation.x = -Math.PI / 2;
  const ripple = ring(cup, 1, .019, foam, 0,.2);
  const stream = mesh(scene, new THREE.BufferGeometry(), tea);
  stream.castShadow = false;
  const steamMaterial = createSteam();
  const steam = mesh(scene, new THREE.PlaneGeometry(1.5,1.55), steamMaterial, cupX, 2.0, .06);
  steam.castShadow = false;
  steam.renderOrder = 8;

  function renderFrame(time) {
    const lean = smooth(.12,.54,time) * (1-smooth(1.30,1.75,time));
    kettle.position.set(-1.05-.12*smooth(1.30,1.9,time),2.32+.07*Math.sin(time*2.4),0);
    kettle.rotation.z = -.04 - .57*lean;
    kettle.updateMatrixWorld(true);

    const level = .11 + .91*smooth(.42,1.38,time);
    const fillRadius = .318 + .108*((level-.11)/1.10);
    liquid.geometry.dispose();
    liquid.geometry = new THREE.CylinderGeometry(fillRadius,.31,Math.max(.01,level-.10),80);
    liquid.position.y = (level+.10)/2;
    surface.position.y = level+.004;
    surface.scale.setScalar(fillRadius);
    const rippleScale = .14+.16*((time*2.3)%1);
    ripple.scale.setScalar(rippleScale);
    ripple.position.y = level+.01;
    foam.opacity = .7*smooth(.39,.65,time)*(1-smooth(1.36,1.75,time));

    const flow = smooth(.39,.51,time)*(1-smooth(1.30,1.47,time));
    stream.visible = flow > .005;
    if (stream.visible) {
      const start = kettleBody.localToWorld(outlet.clone());
      const end = vector(cupX,level+.02,0);
      const curve = new THREE.QuadraticBezierCurve3(start,vector(start.x+.31,start.y-.37,0),end);
      stream.geometry.dispose();
      stream.geometry = taperedTube(curve, t => (.045-.017*t)*(.30+.70*flow), 40, 16);
      stream.scale.setScalar(1);
    }

    steamMaterial.uniforms.elapsed.value = time;
    steamMaterial.uniforms.strength.value = smooth(.52,1.38,time);
    camera.position.set(.10,2.55,7.2-.22*smooth(0,2.3,time));
    camera.lookAt(.02,1.86,0);
    steam.quaternion.copy(camera.quaternion);
    renderer.render(scene, camera);
    return renderer.domElement.toDataURL('image/png').split(',')[1];
  }

  return { renderFrame };
}
