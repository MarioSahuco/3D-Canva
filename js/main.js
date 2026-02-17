import * as THREE from "https://esm.sh/three@0.161.0";
import { GLTFLoader } from "https://esm.sh/three@0.161.0/examples/jsm/loaders/GLTFLoader.js";
import { FBXLoader } from "https://esm.sh/three@0.161.0/examples/jsm/loaders/FBXLoader.js";
import { OrbitControls } from "https://esm.sh/three@0.161.0/examples/jsm/controls/OrbitControls.js";

const canvas = document.querySelector("#three-canvas");
const statusText = document.querySelector("#status-text");
const modeButtons = Array.from(document.querySelectorAll(".mode-btn"));
const camFrontBtn = document.querySelector("#camFront");
const camWideBtn = document.querySelector("#camWide");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x120d0b);
scene.fog = new THREE.Fog(0x120d0b, 11, 44);

const camera = new THREE.PerspectiveCamera(47, window.innerWidth / window.innerHeight, 0.1, 240);
camera.position.set(0.2, 2.9, 9.8);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 1.55, 0);
controls.minDistance = 4.5;
controls.maxDistance = 15;
controls.maxPolarAngle = Math.PI * 0.48;

const hemi = new THREE.HemisphereLight(0xffdfbf, 0x1b130f, 0.9);
scene.add(hemi);

const key = new THREE.DirectionalLight(0xfff1df, 1.2);
key.position.set(5, 9, 4);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
scene.add(key);

const fill = new THREE.PointLight(0xffa454, 1.0, 28);
fill.position.set(-4, 4, -4);
scene.add(fill);

const back = new THREE.PointLight(0x7f5cff, 0.55, 34);
back.position.set(4, 3.4, -8);
scene.add(back);

const skyShell = new THREE.Mesh(
  new THREE.SphereGeometry(68, 40, 28),
  new THREE.MeshBasicMaterial({ color: 0x2a1710, side: THREE.BackSide })
);
scene.add(skyShell);

const ground = new THREE.Mesh(
  new THREE.CircleGeometry(22, 100),
  new THREE.MeshStandardMaterial({ color: 0x1a100d, roughness: 0.96, metalness: 0.05 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const stageBase = new THREE.Mesh(
  new THREE.CylinderGeometry(6.2, 7.3, 0.7, 80),
  new THREE.MeshStandardMaterial({ color: 0x2a1912, roughness: 0.74, metalness: 0.22 })
);
stageBase.position.y = -0.34;
stageBase.receiveShadow = true;
scene.add(stageBase);

const stageTop = new THREE.Mesh(
  new THREE.CylinderGeometry(5.2, 5.8, 0.16, 80),
  new THREE.MeshStandardMaterial({ color: 0x2f1b13, roughness: 0.45, metalness: 0.18 })
);
stageTop.position.y = 0.08;
stageTop.receiveShadow = true;
scene.add(stageTop);

const ring = new THREE.Mesh(
  new THREE.TorusGeometry(4.9, 0.07, 18, 180),
  new THREE.MeshBasicMaterial({ color: 0xffcd90 })
);
ring.rotation.x = Math.PI / 2;
ring.position.y = 0.03;
scene.add(ring);

const ringOuter = new THREE.Mesh(
  new THREE.TorusGeometry(6.55, 0.04, 12, 180),
  new THREE.MeshBasicMaterial({ color: 0xffb977 })
);
ringOuter.rotation.x = Math.PI / 2;
ringOuter.position.y = 0.02;
scene.add(ringOuter);

const beamGroup = new THREE.Group();
scene.add(beamGroup);
for (let i = 0; i < 6; i += 1) {
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.24, 7.6, 14, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xffcf98, transparent: true, opacity: 0.12, side: THREE.DoubleSide })
  );
  const angle = (i / 6) * Math.PI * 2;
  beam.position.set(Math.cos(angle) * 6.1, 3.1, Math.sin(angle) * 6.1);
  beam.rotation.z = 0.1;
  beamGroup.add(beam);
}

const archGroup = new THREE.Group();
scene.add(archGroup);
for (let i = 0; i < 3; i += 1) {
  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(8.2 + i * 1.3, 0.035, 8, 120),
    new THREE.MeshBasicMaterial({ color: 0xffcf98, transparent: true, opacity: 0.55 - i * 0.12 })
  );
  arch.rotation.y = i * 0.9;
  arch.rotation.x = Math.PI / 2 - 0.55;
  arch.position.y = 1.9 + i * 0.38;
  archGroup.add(arch);
}

const sparkleGroup = new THREE.Group();
scene.add(sparkleGroup);
for (let i = 0; i < 64; i += 1) {
  const p = new THREE.Mesh(
    new THREE.SphereGeometry(0.02 + Math.random() * 0.045, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xffd8aa })
  );
  const a = Math.random() * Math.PI * 2;
  const r = 4 + Math.random() * 5;
  p.position.set(Math.cos(a) * r, 0.5 + Math.random() * 4, Math.sin(a) * r);
  p.userData.phase = Math.random() * Math.PI * 2;
  sparkleGroup.add(p);
}

const gltfLoader = new GLTFLoader();
const fbxLoader = new FBXLoader();
const actionLabels = {
  run_roll: "Run To Rolling",
  golf_drive: "Golf Drive",
  soccer_trip: "Soccer Trip"
};

const actions = {};
let mixer = null;
let currentAction = null;
let avatar = null;
const clock = new THREE.Clock();

(async function init() {
  await loadMainCharacter();
  await loadExtraAnimation("run_roll", ["./assets/models/Freestyle.fbx", "./assets/models/Freestyle.glb"]);
  await loadExtraAnimation("golf_drive", ["./assets/models/Greeting.fbx", "./assets/models/Greeting.glb"]);
  await loadExtraAnimation("soccer_trip", ["./assets/models/PowerMove.fbx", "./assets/models/PowerMove.glb"]);

  if (!actions.run_roll && currentAction) {
    actions.run_roll = currentAction;
  }

  updateButtons();
  setInitialAction();
  animate();
})();

function hasVisibleMesh(root) {
  let found = false;
  root.traverse((n) => {
    if (n.isMesh) found = true;
  });
  return found;
}

function fitAvatarToStage(root) {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  box.getSize(size);

  if (Number.isFinite(size.y) && size.y > 0.0001) {
    const targetHeight = 2.9;
    const scale = THREE.MathUtils.clamp(targetHeight / size.y, 0.002, 5);
    root.scale.multiplyScalar(scale);
  }

  root.updateMatrixWorld(true);
  const fittedBox = new THREE.Box3().setFromObject(root);
  const fittedCenter = new THREE.Vector3();
  const fittedSize = new THREE.Vector3();
  fittedBox.getCenter(fittedCenter);
  fittedBox.getSize(fittedSize);

  root.position.x -= fittedCenter.x;
  root.position.z -= fittedCenter.z;
  root.position.y -= fittedBox.min.y;

  const camDistance = THREE.MathUtils.clamp(fittedSize.y * 2.6, 5.5, 14);
  camera.position.set(0.4, Math.max(2.1, fittedSize.y * 0.85), camDistance);
  controls.target.set(0, Math.max(1.1, fittedSize.y * 0.45), 0);
}

function createFallbackAvatar() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xffc38f, roughness: 0.6 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 1.2, 6, 14), mat);
  body.position.y = 1.2;
  body.castShadow = true;
  g.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 20), mat);
  head.position.y = 2.2;
  head.castShadow = true;
  g.add(head);
  return g;
}

async function loadMainCharacter() {
  const characterAttempts = [
    { type: "fbx", path: "./assets/models/avatar.fbx" },
    { type: "gltf", path: "./assets/models/hero.glb" },
    { type: "fbx", path: "./assets/models/hero.fbx" }
  ];

  for (const attempt of characterAttempts) {
    try {
      const raw = attempt.type === "gltf"
        ? await gltfLoader.loadAsync(attempt.path)
        : await fbxLoader.loadAsync(attempt.path);

      const candidate = attempt.type === "gltf" ? raw.scene : raw;
      if (!hasVisibleMesh(candidate)) continue;

      avatar = candidate;

      avatar.traverse((n) => {
        if (n.isMesh) {
          n.castShadow = true;
          n.receiveShadow = true;
        }
      });

      fitAvatarToStage(avatar);
      scene.add(avatar);
      mixer = new THREE.AnimationMixer(avatar);

      const clips = raw.animations || [];
      if (clips.length > 0) {
        currentAction = mixer.clipAction(clips[0], avatar);
        currentAction.play();
        actions.run_roll = currentAction;
      }

      statusText.textContent = `Personaje cargado: ${attempt.path.split('/').pop()}`;
      return;
    } catch (error) {
      // Try next candidate.
    }
  }

  avatar = createFallbackAvatar();
  fitAvatarToStage(avatar);
  scene.add(avatar);
  mixer = new THREE.AnimationMixer(avatar);
  statusText.textContent = "No se encontro hero/avatar, se muestra personaje fallback";
}

async function loadExtraAnimation(keyName, paths) {
  if (!mixer || !avatar) return;

  for (const path of paths) {
    try {
      const raw = path.endsWith(".fbx")
        ? await fbxLoader.loadAsync(path)
        : await gltfLoader.loadAsync(path);

      const clips = raw.animations || [];
      if (!clips.length) continue;

      actions[keyName] = mixer.clipAction(clips[0], avatar);
      return;
    } catch (error) {
      // Try next file format.
    }
  }
}

window.changeAnimation = function changeAnimation(name) {
  const next = actions[name];
  if (!next || next === currentAction) return;

  if (currentAction) currentAction.fadeOut(0.22);
  next.reset().fadeIn(0.22).play();
  currentAction = next;
  setActive(name);
  statusText.textContent = `Movimiento activo: ${actionLabels[name] || name}`;
};

function setActive(name) {
  modeButtons.forEach((b) => b.classList.toggle("is-active", b.dataset.action === name));
}

function updateButtons() {
  modeButtons.forEach((b) => {
    b.disabled = !actions[b.dataset.action];
  });
}

function setInitialAction() {
  const firstAvailable = modeButtons.find((b) => actions[b.dataset.action]);
  if (!firstAvailable) return;
  const key = firstAvailable.dataset.action;
  setActive(key);
  if (actions[key] && actions[key] !== currentAction) {
    if (currentAction) currentAction.stop();
    actions[key].reset().play();
    currentAction = actions[key];
  }
  statusText.textContent = `Movimiento activo: ${actionLabels[key] || key}`;
}

camFrontBtn.addEventListener("click", () => {
  camera.position.set(0, 2.35, 6.1);
  controls.target.set(0, 1.4, 0);
});

camWideBtn.addEventListener("click", () => {
  camera.position.set(2.8, 3.6, 11.2);
  controls.target.set(0, 1.55, 0);
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  requestAnimationFrame(animate);

  const dt = clock.getDelta();
  const t = clock.elapsedTime;
  if (mixer) mixer.update(dt);

  ring.material.color.setHSL(0.09 + Math.sin(t * 0.8) * 0.03, 0.75, 0.73);
  ringOuter.material.color.setHSL(0.06 + Math.sin(t * 0.5) * 0.02, 0.8, 0.67);
  sparkleGroup.rotation.y -= 0.0012;
  sparkleGroup.children.forEach((p, i) => {
    p.position.y += Math.sin(t * 1.4 + p.userData.phase + i * 0.05) * 0.0017;
  });
  beamGroup.rotation.y += 0.0023;
  archGroup.rotation.y -= 0.0016;
  fill.intensity = 0.9 + Math.sin(t * 2.5) * 0.2;
  back.intensity = 0.45 + Math.sin(t * 1.7) * 0.12;
  skyShell.material.color.setHSL(0.055 + Math.sin(t * 0.14) * 0.01, 0.58, 0.13);

  controls.update();
  renderer.render(scene, camera);
}
