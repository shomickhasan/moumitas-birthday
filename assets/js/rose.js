import * as THREE from "../vendor/three.module.min.js";

const clamp = THREE.MathUtils.clamp;
const mix = THREE.MathUtils.lerp;
const goldenAngle = Math.PI * (3 - Math.sqrt(5));

function surface(across, along, sample) {
  const geometry = new THREE.BufferGeometry();
  const positions = [];
  const colors = [];
  const indices = [];
  for (let row = 0; row <= along; row++) {
    for (let col = 0; col <= across; col++) {
      const [x, y, z, color] = sample(col / across * 2 - 1, row / along);
      positions.push(x, y, z);
      colors.push(color.r, color.g, color.b);
      if (row && col) {
        const last = row * (across + 1) + col;
        indices.push(last - across - 2, last - across - 1, last, last - across - 2, last, last - 1);
      }
    }
  }
  geometry.setIndex(indices);
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function petal(index) {
  const ring = Math.floor(index / 8);
  const size = 1 - ring * .138;
  const shade = new THREE.Color().setHSL(.115, .17 + ring * .02, .51 + (index % 7) * .021);
  const edge = new THREE.Color("#fdf9ec");
  const geometry = surface(14, 18, (u, t) => {
    const breadth = .32 * size * Math.pow(Math.sin(Math.PI * t * .9), .66);
    const edgeCurl = Math.abs(u) ** 2 * t * (.12 + size * .16);
    const ripple = Math.sin(t * 7 + u * 12 + index) * .013 * t * Math.abs(u);
    const radial = size * (.075 + .95 * t - .13 * t ** 6) - edgeCurl + ripple;
    const y = size * (.61 * t - .52 * t ** 2 + .12 * t ** 5) + edgeCurl * .53 + ripple;
    const fibre = Math.sin(u * 28 + t * 11) * .023 + Math.sin(u * 67 + t * 49) * .015;
    const tint = shade.clone().lerp(edge, clamp(.2 + t * .66 + Math.abs(u) * .13 + fibre, 0, 1));
    return [u * breadth, y, radial, tint];
  });
  const closed = geometry.attributes.position.clone();
  for (let i = 0; i < closed.count; i++) {
    const x = closed.getX(i);
    const y = closed.getY(i);
    const z = closed.getZ(i);
    const t = Math.floor(i / 15) / 18;
    closed.setXYZ(i, x * .53, y * .35 + .78 * t * size, z * .31 - .17 * t ** 3 * size);
  }
  geometry.morphAttributes.position = [closed];
  const mesh = new THREE.Mesh(geometry, petalMaterial);
  mesh.position.y = ring * .065;
  mesh.rotation.y = index * goldenAngle;
  mesh.morphTargetInfluences[0] = 1;
  return mesh;
}

const petalMaterial = new THREE.MeshPhysicalMaterial({
  vertexColors: true, side: THREE.DoubleSide, roughness: .68,
  sheen: .65, sheenColor: new THREE.Color("#fff0d4"), sheenRoughness: .75,
  // A small diffuse contribution keeps the thin edges luminous in backlight.
  emissive: new THREE.Color("#6e552d"), emissiveIntensity: .095
});
const leafMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .47 });
const stemMaterial = new THREE.MeshStandardMaterial({ color: "#385440", roughness: .65 });
const dewMaterial = new THREE.MeshPhysicalMaterial({
  color: "#b9cac7", roughness: .06, metalness: .48, clearcoat: 1, transparent: true, opacity: .82
});

function leaf() {
  const green = new THREE.Color("#385440");
  const light = new THREE.Color("#6d8050");
  const geometry = surface(14, 28, (u, t) => {
    const serration = 1 + Math.abs(u) ** 6 * Math.sin(t * 109) * .14;
    const width = .205 * Math.sin(Math.PI * t) ** .81 * serration;
    const vein = Math.exp(-Math.abs(u) * 34) * .54
      + Math.exp(-Math.abs(Math.sin((t - Math.abs(u) * .12) * 34)) * 14) * .23;
    return [width * u, t * .32 - Math.abs(u) ** 1.7 * width * .44, t * .71, green.clone().lerp(light, vein)];
  });
  return new THREE.Mesh(geometry, leafMaterial);
}

export function animateRose(canvas, duration) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!context) return undefined;
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true });
  renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.17;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 50);
  camera.position.set(0, 1.02, 5.6);
  camera.lookAt(.12, -.56, 0);

  scene.add(new THREE.HemisphereLight("#e4eaf0", "#142317", 1.65));
  const key = new THREE.DirectionalLight("#fff5da", 3.4);
  key.position.set(-3, 4, 2);
  scene.add(key);
  const rim = new THREE.DirectionalLight("#c3e2df", 1.7);
  rim.position.set(1, 1, -3);
  scene.add(rim);

  const plant = new THREE.Group();
  scene.add(plant);
  plant.position.set(-.18, .24, 0);
  const stem = new THREE.CatmullRomCurve3([
    new THREE.Vector3(.48, -2.3, -.07), new THREE.Vector3(.31, -1.2, .03),
    new THREE.Vector3(.07, -.6, .12), new THREE.Vector3(0, .08, 0)
  ]);
  plant.add(new THREE.Mesh(new THREE.TubeGeometry(stem, 32, .026, 8), stemMaterial));
  const leaves = Array.from({ length: 5 }, (_, index) => {
    const mesh = leaf();
    const t = .24 + index * .135;
    mesh.position.copy(stem.getPoint(t));
    const scale = 1 - index * .10;
    mesh.scale.setScalar(scale);
    mesh.rotation.y = index % 2 ? -1.22 : 1.34;
    plant.add(mesh);
    return mesh;
  });

  const head = new THREE.Group();
  head.rotation.x = .51;
  plant.add(head);
  const petals = Array.from({ length: 37 }, (_, index) => {
    const mesh = petal(index);
    head.add(mesh);
    return mesh;
  });
  const dropGeometry = new THREE.SphereGeometry(1, 8, 6);
  for (let index = 0; index < 22; index++) {
    const mesh = petals[(index * 7) % petals.length];
    const point = new THREE.Vector3().fromBufferAttribute(mesh.geometry.attributes.position, 180 + (index * 9) % 80);
    const droplet = new THREE.Mesh(dropGeometry, dewMaterial);
    droplet.position.copy(point);
    droplet.position.y += .012;
    droplet.scale.set(.014, .012, .019).multiplyScalar(.4 + (index % 6) * .18);
    droplet.visible = false;
    mesh.add(droplet);
  }

  const started = performance.now();
  let frame;
  let lastWidth = 0;
  let lastHeight = 0;
  function draw(now) {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width && height && (lastWidth !== width || lastHeight !== height)) {
      lastWidth = width;
      lastHeight = height;
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.25, 520 / Math.max(width, height)));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
    const elapsed = now - started;
    const progress = clamp(elapsed / duration, 0, 1);
    plant.rotation.z = .05 + Math.sin(elapsed * .002) * .045;
    plant.rotation.y = Math.sin(elapsed * .0016) * .11;
    for (const [index, mesh] of leaves.entries()) {
      mesh.rotation.x = Math.sin(elapsed * .003 + index) * .12;
    }
    for (const [index, mesh] of petals.entries()) {
      const delay = index / petals.length * .30;
      const opening = clamp((progress - delay) / (.72 - delay * .25), 0, 1);
      mesh.morphTargetInfluences[0] = (1 - opening) ** 2;
      mesh.rotation.x = Math.sin(elapsed * .0023 + index) * .035 * opening;
      for (const droplet of mesh.children) droplet.visible = opening > .96;
    }
    renderer.render(scene, camera);
    if (elapsed < duration + 600) frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);
  return () => {
    cancelAnimationFrame(frame);
    scene.traverse(object => {
      if (object.isMesh) object.geometry.dispose();
    });
    renderer.dispose();
    renderer.clear();
  };
}
