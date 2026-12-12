// Three.js atom field and GSAP scroll reveals for the ChemVerse landing page.
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function createMoleculeTemplates() {
  const benzeneAtoms = [];
  const benzeneBonds = [];
  for (let index = 0; index < 6; index++) {
    const angle = (index / 6) * Math.PI * 2;
    const carbon = benzeneAtoms.length;
    benzeneAtoms.push(["C", Math.cos(angle), Math.sin(angle), 0]);
    const hydrogen = benzeneAtoms.length;
    benzeneAtoms.push(["H", Math.cos(angle) * 1.65, Math.sin(angle) * 1.65, 0]);
    benzeneBonds.push([carbon, hydrogen]);
    benzeneBonds.push([carbon, (carbon + 2) % 12]);
  }
  return [
    { atoms: [["O", 0, 0, 0], ["H", -.72, .46, 0], ["H", .72, .46, 0]], bonds: [[0, 1], [0, 2]] },
    { atoms: [["C", -.68, 0, 0], ["O", 0, 0, 0], ["O", .68, 0, 0]], bonds: [[0, 1], [1, 2]] },
    { atoms: [["N", 0, 0, 0], ["H", -.58, .48, .2], ["H", .58, .48, .2], ["H", 0, -.7, -.2]], bonds: [[0, 1], [0, 2], [0, 3]] },
    { atoms: [["C", 0, 0, 0], ["H", -.65, .55, .4], ["H", .65, .55, -.4], ["H", -.65, -.55, -.4], ["H", .65, -.55, .4]], bonds: [[0, 1], [0, 2], [0, 3], [0, 4]] },
    { atoms: benzeneAtoms, bonds: benzeneBonds }
  ];
}

function initializeAtomField() {
  const canvas = document.getElementById("hero-canvas");
  const hero = document.getElementById("home");
  if (!canvas || !hero || reducedMotion.matches) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" });
  } catch (error) {
    console.warn("ChemVerse's animated background could not initialize WebGL.", error);
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, .1, 80);
  camera.position.z = 17;
  scene.add(new THREE.AmbientLight(0xffffff, 1.45));
  const keyLight = new THREE.PointLight(0x9c9bff, 32, 34);
  keyLight.position.set(-5, 5, 8);
  scene.add(keyLight);
  const cyanLight = new THREE.PointLight(0x53d8ed, 17, 26);
  cyanLight.position.set(6, -3, 5);
  scene.add(cyanLight);

  const smallScreen = window.matchMedia("(max-width: 700px)").matches;
  const rendererPixelRatio = Math.min(window.devicePixelRatio || 1, smallScreen ? 1 : 1.35);
  renderer.setPixelRatio(rendererPixelRatio);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const atomColors = {
    H: 0xb9c9ff,
    C: 0x66d8e6,
    N: 0xb495ff,
    O: 0xff8eb4
  };
  const atomRadii = { H: .105, C: .17, N: .18, O: .19 };
  const atomGeometry = new THREE.SphereGeometry(1, 12, 10);
  const atomMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x171632,
    roughness: .36,
    metalness: .12
  });
  const bondGeometry = new THREE.CylinderGeometry(.026, .026, 1, 6, 1, true);
  const bondMaterial = new THREE.MeshBasicMaterial({
    color: 0xb3c4ff,
    transparent: true,
    opacity: .43
  });

  const atomInstances = [];
  const bondInstances = [];
  const moleculeGroups = [];
  const templates = createMoleculeTemplates();
  const groupCount = smallScreen ? 7 : 12;

  for (let groupIndex = 0; groupIndex < groupCount; groupIndex++) {
    const template = templates[groupIndex % templates.length];
    const group = {
      x: (Math.random() - .5) * 19,
      y: (Math.random() - .5) * 10,
      z: (Math.random() - .5) * 8,
      velocityX: (Math.random() - .5) * .12,
      velocityY: (Math.random() - .5) * .10,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - .5) * .16,
      scale: .36 + Math.random() * .32,
      atoms: []
    };
    const offset = atomInstances.length;

    template.atoms.forEach(([element, x, y, z]) => {
      const atom = {
        element,
        localX: x * group.scale,
        localY: y * group.scale,
        localZ: z * group.scale,
        radius: atomRadii[element] || .15,
        x: 0,
        y: 0,
        z: 0
      };
      group.atoms.push(atom);
      atomInstances.push(atom);
    });
    template.bonds.forEach(([from, to]) => bondInstances.push({
      from: offset + from,
      to: offset + to
    }));
    moleculeGroups.push(group);
  }

  const atomsMesh = new THREE.InstancedMesh(atomGeometry, atomMaterial, atomInstances.length);
  atomsMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  atomInstances.forEach((atom, index) => {
    atomsMesh.setColorAt(index, new THREE.Color(atomColors[atom.element] || 0xaab5d2));
  });
  scene.add(atomsMesh);

  const bondsMesh = new THREE.InstancedMesh(bondGeometry, bondMaterial, bondInstances.length);
  bondsMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(bondsMesh);

  const helper = new THREE.Object3D();
  const direction = new THREE.Vector3();
  const yAxis = new THREE.Vector3(0, 1, 0);
  const pointer = { x: 0, y: 0 };
  const targetPointer = { x: 0, y: 0 };
  const bounds = { x: 10, y: 5.5 };
  let animationFrame = 0;
  let inView = false;
  let previousTime = 0;
  let elapsedTime = 0;
  let pointerMotion = 0;
  let lastPointerEventTime = 0;
  let lastPointerEventX = 0;
  let lastPointerEventY = 0;

  function resize() {
    const rect = hero.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    bounds.x = Math.max(7, (camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect) * .9);
    bounds.y = Math.max(4.5, (camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) * .82);
    renderer.setSize(width, height, false);
  }

  function updateInstances(deltaTime) {
    elapsedTime += deltaTime;
    const motionBoost = 1 + pointerMotion * 3;
    moleculeGroups.forEach(group => {
      group.x += group.velocityX * deltaTime * motionBoost;
      group.y += group.velocityY * deltaTime * motionBoost;
      group.rotation += group.rotationSpeed * deltaTime * motionBoost;
      if (group.x > bounds.x + 2) group.x = -bounds.x - 2;
      if (group.x < -bounds.x - 2) group.x = bounds.x + 2;
      if (group.y > bounds.y + 2) group.y = -bounds.y - 2;
      if (group.y < -bounds.y - 2) group.y = bounds.y + 2;

      const cos = Math.cos(group.rotation);
      const sin = Math.sin(group.rotation);
      group.atoms.forEach(atom => {
        atom.x = group.x + atom.localX * cos - atom.localY * sin;
        atom.y = group.y + atom.localX * sin + atom.localY * cos;
        atom.z = group.z + atom.localZ;
      });
    });

    atomInstances.forEach((atom, index) => {
      const shimmer = 1 + Math.sin(elapsedTime * .8 + index) * .035;
      helper.position.set(atom.x, atom.y, atom.z);
      helper.scale.setScalar(atom.radius * shimmer);
      helper.updateMatrix();
      atomsMesh.setMatrixAt(index, helper.matrix);
    });
    atomsMesh.instanceMatrix.needsUpdate = true;

    bondInstances.forEach((bond, index) => {
      const from = atomInstances[bond.from];
      const to = atomInstances[bond.to];
      direction.set(to.x - from.x, to.y - from.y, to.z - from.z);
      const length = direction.length();
      helper.position.set((from.x + to.x) / 2, (from.y + to.y) / 2, (from.z + to.z) / 2);
      helper.quaternion.setFromUnitVectors(yAxis, direction.normalize());
      helper.scale.set(1, length, 1);
      helper.updateMatrix();
      bondsMesh.setMatrixAt(index, helper.matrix);
    });
    bondsMesh.instanceMatrix.needsUpdate = true;
  }

  function animate(time) {
    animationFrame = 0;
    if (!inView || document.hidden || reducedMotion.matches) return;
    const deltaTime = Math.min((time - (previousTime || time)) / 1000, .04);
    previousTime = time;
    const pointerEase = 1 - Math.exp(-deltaTime * 12);
    pointer.x += (targetPointer.x - pointer.x) * pointerEase;
    pointer.y += (targetPointer.y - pointer.y) * pointerEase;
    scene.rotation.y = pointer.x * .055;
    scene.rotation.x = -pointer.y * .035;
    const cameraEase = 1 - Math.exp(-deltaTime * 9);
    camera.position.x += (pointer.x * .72 - camera.position.x) * cameraEase;
    camera.position.y += (-pointer.y * .48 - camera.position.y) * cameraEase;
    pointerMotion *= Math.exp(-deltaTime * 2.8);
    camera.lookAt(0, 0, 0);
    updateInstances(deltaTime);
    renderer.render(scene, camera);
    animationFrame = window.requestAnimationFrame(animate);
  }

  function startAnimation() {
    if (!animationFrame && inView && !document.hidden && !reducedMotion.matches) {
      animationFrame = window.requestAnimationFrame(animate);
    }
  }

  function stopAnimation() {
    if (animationFrame) window.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    previousTime = 0;
  }

  function handleVisibilityChange() {
    if (document.hidden) stopAnimation();
    else startAnimation();
  }

  function handlePointerMove(event) {
    const rect = hero.getBoundingClientRect();
    const nextX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const nextY = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    const eventTime = performance.now();
    if (lastPointerEventTime) {
      const eventDelta = Math.max((eventTime - lastPointerEventTime) / 1000, .008);
      const movementRate = Math.hypot(nextX - lastPointerEventX, nextY - lastPointerEventY) / eventDelta;
      pointerMotion = Math.max(pointerMotion, Math.min(movementRate / .85, 1));
    }
    targetPointer.x = nextX;
    targetPointer.y = nextY;
    lastPointerEventX = nextX;
    lastPointerEventY = nextY;
    lastPointerEventTime = eventTime;
  }

  resize();
  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", handleVisibilityChange);
  if (window.matchMedia("(pointer: fine)").matches) {
    hero.addEventListener("pointermove", handlePointerMove, { passive: true });
    hero.addEventListener("pointerleave", () => {
      targetPointer.x = 0;
      targetPointer.y = 0;
    }, { passive: true });
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting;
      if (inView) startAnimation();
      else stopAnimation();
    }, { threshold: 0 });
    observer.observe(hero);
  } else {
    inView = true;
    startAnimation();
  }

  reducedMotion.addEventListener?.("change", () => {
    if (reducedMotion.matches) stopAnimation();
    else startAnimation();
  });
}

function initializeScrollReveals() {
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger || reducedMotion.matches) return;

  gsap.registerPlugin(ScrollTrigger);
  gsap.utils.toArray(".reveal-on-scroll").forEach(element => {
    gsap.fromTo(element,
      { autoAlpha: 0, y: 24 },
      {
        autoAlpha: 1,
        y: 0,
        duration: .68,
        ease: "power2.out",
        scrollTrigger: {
          trigger: element,
          start: "top 88%",
          once: true
        }
      }
    );
  });
}

function initializeLandingEffects() {
  initializeAtomField();
  initializeScrollReveals();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeLandingEffects, { once: true });
} else {
  initializeLandingEffects();
}
