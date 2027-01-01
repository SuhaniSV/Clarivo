import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { modules } from "../data/modules.js";

gsap.registerPlugin(ScrollTrigger);

function makeSignTexture(module, width = 1024, height = 256) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  const accent = module.accent;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "rgba(5, 12, 17, 0.84)";
  ctx.fillRect(0, 0, width, height);

  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "rgba(255,255,255,0.045)");
  gradient.addColorStop(0.52, "rgba(10,20,27,0.08)");
  gradient.addColorStop(1, "rgba(0,0,0,0.18)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.16;
  ctx.fillRect(28, 28, 112, height - 56);
  ctx.globalAlpha = 1;

  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.58;
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, width - 36, height - 36);
  ctx.globalAlpha = 1;

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "500 94px 'DM Mono', monospace";
  ctx.fillStyle = accent;
  ctx.fillText(module.icon, 84, height / 2 + 1);

  ctx.textAlign = "left";
  ctx.fillStyle = "#f4f0e7";
  ctx.font = "700 53px 'Space Grotesk', sans-serif";
  const title = module.title.toUpperCase();
  ctx.fillText(title, 170, height / 2 - 13, width - 220);

  ctx.fillStyle = "rgba(230, 235, 231, 0.78)";
  ctx.font = "400 24px 'Manrope', sans-serif";
  ctx.fillText(module.short, 174, height / 2 + 52, width - 230);

  ctx.textAlign = "right";
  ctx.fillStyle = accent;
  ctx.font = "500 23px 'DM Mono', monospace";
  ctx.fillText(module.number, width - 44, 48);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function makeArrowShape(width, height, direction) {
  const shape = new THREE.Shape();
  const halfW = width / 2;
  const halfH = height / 2;
  const tip = Math.min(0.42, width * 0.16);
  if (direction > 0) {
    shape.moveTo(-halfW, -halfH);
    shape.lineTo(halfW - tip, -halfH);
    shape.lineTo(halfW, 0);
    shape.lineTo(halfW - tip, halfH);
    shape.lineTo(-halfW, halfH);
  } else {
    shape.moveTo(-halfW + tip, -halfH);
    shape.lineTo(halfW, -halfH);
    shape.lineTo(halfW, halfH);
    shape.lineTo(-halfW + tip, halfH);
    shape.lineTo(-halfW, 0);
  }
  shape.closePath();
  return shape;
}

function makeLineBetween(start, end, material, radius = 0.035) {
  const vector = new THREE.Vector3().subVectors(end, start);
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, vector.length(), 10),
    material
  );
  mesh.position.copy(start).add(end).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vector.normalize());
  return mesh;
}

function createBoard(scene, module, options, postX, interactiveBoards) {
  const { y, direction, width, height, rotation = 0, z = 0 } = options;
  const group = new THREE.Group();
  const x = postX + direction * (width * 0.43 + 0.13);
  group.position.set(x, y, z);
  group.rotation.z = rotation;
  group.rotation.y = direction > 0 ? -0.055 : 0.055;

  const accent = new THREE.Color(module.accent);
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0x0b1519,
    metalness: 0.78,
    roughness: 0.3,
    emissive: accent,
    emissiveIntensity: 0.045,
  });
  const edgeMaterial = new THREE.MeshStandardMaterial({
    color: 0x8c9291,
    metalness: 0.9,
    roughness: 0.22,
    emissive: accent,
    emissiveIntensity: 0.22,
  });

  const boardGeometry = new THREE.ExtrudeGeometry(makeArrowShape(width, height, direction), {
    depth: 0.16,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.055,
    bevelThickness: 0.04,
    curveSegments: 8,
  });
  boardGeometry.computeVertexNormals();
  const plate = new THREE.Mesh(boardGeometry, [bodyMaterial, edgeMaterial]);
  group.add(plate);

  const faceTexture = makeSignTexture(module);
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 0.82, height * 0.77),
    new THREE.MeshBasicMaterial({ map: faceTexture, transparent: false, toneMapped: false })
  );
  face.position.set(direction * -0.025, 0, 0.185);
  group.add(face);

  const edgeLines = new THREE.LineSegments(
    new THREE.EdgesGeometry(boardGeometry, 24),
    new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.7 })
  );
  edgeLines.position.z = 0.008;
  group.add(edgeLines);

  const glowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 1.12, height * 1.55),
    new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.055, depthWrite: false })
  );
  glowPlane.position.z = -0.045;
  group.add(glowPlane);

  const armStart = new THREE.Vector3(postX, y, z - 0.01);
  const armEnd = new THREE.Vector3(x - direction * width * 0.43, y, z - 0.01);
  const arm = makeLineBetween(armStart, armEnd, edgeMaterial, 0.035);
  scene.add(arm);

  const rivetMaterial = new THREE.MeshStandardMaterial({ color: 0xd4b46e, metalness: 0.9, roughness: 0.22 });
  const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), rivetMaterial);
  rivet.position.set(-direction * (width * 0.43) + direction * 0.12, -height * 0.34, 0.205);
  group.add(rivet);

  group.userData.moduleId = module.id;
  group.userData.baseZ = z;
  group.userData.glow = glowPlane;
  group.userData.edgeMaterial = edgeLines.material;
  group.userData.bodyMaterial = bodyMaterial;
  group.userData.targetScale = 1;
  group.userData.targetZ = z;
  group.userData.module = module;
  interactiveBoards.push(group);
  scene.add(group);
  return group;
}

function addArchitecture(scene, postX) {
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x101b20, metalness: 0.88, roughness: 0.34 });
  const trim = new THREE.MeshStandardMaterial({ color: 0x9c8359, metalness: 0.88, roughness: 0.26, emissive: 0x9a5a24, emissiveIntensity: 0.16 });
  const redLight = new THREE.PointLight(0xff465b, 7, 14, 2);
  redLight.position.set(postX - 1.8, 4.2, 3);
  scene.add(redLight);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.12, 9.2, 18), darkMetal);
  pole.position.set(postX, 0.15, 0.15);
  scene.add(pole);

  const poleCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 8.9, 8),
    new THREE.MeshBasicMaterial({ color: 0x71d7c0 })
  );
  poleCore.position.set(postX + 0.02, 0.16, 0.25);
  scene.add(poleCore);

  for (let i = 0; i < 7; i += 1) {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.11 + (i % 2) * 0.015, 0.018, 8, 36), trim);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(postX, -3.8 + i * 1.28, 0.14);
    scene.add(collar);
  }

  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 18), new THREE.MeshStandardMaterial({ color: 0x252f34, metalness: 0.9, roughness: 0.2, emissive: 0xff304b, emissiveIntensity: 0.7 }));
  cap.position.set(postX, 4.82, 0.14);
  scene.add(cap);

  const beacon = new THREE.PointLight(0xff3e55, 5, 4, 2);
  beacon.position.set(postX, 4.75, 0.5);
  scene.add(beacon);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.94, 0.32, 48), darkMetal);
  base.position.set(postX, -4.62, 0.12);
  scene.add(base);
  for (let i = 0; i < 3; i += 1) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7 + i * 0.19, 0.026, 8, 100), new THREE.MeshStandardMaterial({ color: i === 1 ? 0x9a6a3c : 0x2a7978, emissive: i === 1 ? 0xff7b2d : 0x1cb5a0, emissiveIntensity: 0.65, metalness: 0.75, roughness: 0.25 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(postX, -4.43 + i * 0.025, 0.12);
    scene.add(ring);
  }

  const archMaterial = new THREE.MeshStandardMaterial({ color: 0x172329, metalness: 0.8, roughness: 0.38, emissive: 0x1b3436, emissiveIntensity: 0.18 });
  [-5.4, 9.5].forEach((x, index) => {
    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 8.8, 16), archMaterial);
    column.position.set(x, -0.1, -2.8);
    scene.add(column);
    const arch = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.075, 10, 80, Math.PI), trim);
    arch.position.set(x, 2.8, -2.8);
    arch.rotation.z = index === 0 ? Math.PI : 0;
    scene.add(arch);
    const lamp = new THREE.SpotLight(0xffb16b, 30, 15, Math.PI / 5, 0.45, 1.4);
    lamp.position.set(x + (index === 0 ? 1.3 : -1.3), 4.4, 2.4);
    lamp.target.position.set(x, 0, -1.5);
    scene.add(lamp, lamp.target);
  });

  const frameRing = new THREE.Mesh(
    new THREE.TorusGeometry(5.35, 0.018, 6, 150),
    new THREE.MeshBasicMaterial({ color: 0x9e3d4b, transparent: true, opacity: 0.45 })
  );
  frameRing.position.set(postX, 0.05, -2.1);
  scene.add(frameRing);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 70),
    new THREE.MeshStandardMaterial({ color: 0x070c10, metalness: 0.58, roughness: 0.32 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(postX, -4.82, 0);
  scene.add(floor);

  const grid = new THREE.GridHelper(60, 70, 0x4b2831, 0x183239);
  grid.position.set(postX, -4.805, 0);
  grid.material.transparent = true;
  grid.material.opacity = 0.16;
  scene.add(grid);

  const floorLight = new THREE.PointLight(0x1b8f8a, 9, 16, 2);
  floorLight.position.set(postX + 1.8, -3.8, 2);
  scene.add(floorLight);
}

function addParticles(scene) {
  const count = 440;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 26;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 13;
    positions[i * 3 + 2] = -5 + Math.random() * 8;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({ color: 0x9abfbb, size: 0.018, transparent: true, opacity: 0.48, sizeAttenuation: true });
  const particles = new THREE.Points(geometry, material);
  scene.add(particles);
  return particles;
}

export default function SignpostScene({ onSelect, onStageChange }) {
  const canvasRef = useRef(null);
  const onSelectRef = useRef(onSelect);
  const onStageRef = useRef(onStageChange);
  useEffect(() => { onSelectRef.current = onSelect; }, [onSelect]);
  useEffect(() => { onStageRef.current = onStageChange; }, [onStageChange]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07090d);
    scene.fog = new THREE.FogExp2(0x07090d, 0.022);

    const camera = new THREE.PerspectiveCamera(37, 1, 0.1, 90);
    camera.position.set(2.8, 0.1, 18.4);
    camera.lookAt(2.8, 0, 0);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;

    scene.add(new THREE.HemisphereLight(0xb9d2d4, 0x101419, 1.5));
    const key = new THREE.DirectionalLight(0xe3ebdf, 2.1);
    key.position.set(5, 8, 10);
    scene.add(key);
    const teal = new THREE.PointLight(0x1c9d91, 24, 24, 2);
    teal.position.set(5, -0.6, 4);
    scene.add(teal);
    const red = new THREE.PointLight(0xff3150, 17, 18, 2);
    red.position.set(5, 2.5, -1);
    scene.add(red);

    const world = new THREE.Group();
    scene.add(world);
    const postX = 2.8;
    addArchitecture(world, postX);
    const particleField = addParticles(world);

    const boards = [];
    const specs = [
      ["ai-analysis", { y: 3.55, direction: 1, width: 3.42, height: 0.82, rotation: -0.025, z: 0.42 }],
      ["unclear", { y: 2.58, direction: -1, width: 3.36, height: 0.84, rotation: 0.045, z: 0.25 }],
      ["confirmed", { y: 1.54, direction: 1, width: 3.76, height: 0.92, rotation: -0.018, z: 0.46 }],
      ["missing", { y: 0.52, direction: -1, width: 3.52, height: 0.86, rotation: 0.025, z: 0.32 }],
      ["how-it-works", { y: -0.42, direction: 1, width: 3.64, height: 1.05, rotation: -0.018, z: 0.5 }],
      ["project-brief", { y: -1.58, direction: -1, width: 3.6, height: 0.98, rotation: 0.02, z: 0.38 }],
      ["contradiction", { y: -1.72, direction: 1, width: 3.58, height: 0.88, rotation: -0.025, z: 0.58 }],
      ["risk", { y: -2.82, direction: -1, width: 3.26, height: 0.82, rotation: 0.025, z: 0.34 }],
      ["dependency", { y: -2.83, direction: 1, width: 3.5, height: 0.86, rotation: -0.03, z: 0.42 }],
    ];

    specs.forEach(([id, options]) => {
      const module = modules.find((item) => item.id === id);
      if (module) createBoard(world, module, options, postX, boards);
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(10, 10);
    let hovered = null;
    let active = null;
    let disposed = false;
    let frameId = 0;
    const clock = new THREE.Clock();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      const isMobile = width < 720;
      camera.fov = isMobile ? 43 : 37;
      camera.position.x = isMobile ? 2.8 : camera.position.x;
      camera.updateProjectionMatrix();
      if (isMobile) world.scale.setScalar(0.78);
      else world.scale.setScalar(1);
    };

    const findBoard = (object) => {
      let current = object;
      while (current && !current.userData.moduleId) current = current.parent;
      return current || null;
    };

    const updatePointer = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const intersections = raycaster.intersectObjects(boards, true);
      const board = intersections.length ? findBoard(intersections[0].object) : null;
      if (board !== hovered) {
        hovered = board;
        renderer.domElement.style.cursor = board ? "pointer" : "grab";
      }
    };

    const onPointerMove = (event) => updatePointer(event);
    const onPointerLeave = () => {
      hovered = null;
      renderer.domElement.style.cursor = "grab";
      pointer.set(10, 10);
    };
    const onClick = (event) => {
      updatePointer(event);
      if (hovered?.userData.moduleId) onSelectRef.current?.(hovered.userData.moduleId);
    };

    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerleave", onPointerLeave);
    renderer.domElement.addEventListener("click", onClick);

    const experience = document.querySelector(".experience");
    let stageTrigger;
    if (!reducedMotion && experience) {
      stageTrigger = ScrollTrigger.create({
        trigger: experience,
        start: "top top",
        end: "bottom bottom",
        scrub: 1.1,
        onUpdate: (self) => {
          const p = self.progress;
          camera.position.x = 2.8 + Math.sin(p * Math.PI * 0.75) * 0.52;
          camera.position.y = 0.1 + p * 0.36;
          camera.position.z = 18.4 - p * 3.4;
          world.rotation.y = -0.08 + p * 0.2;
          world.rotation.z = p * -0.018;
          const stage = Math.min(4, Math.floor(p * 5));
          onStageRef.current?.(stage);
        },
      });
    }

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const animate = () => {
      if (disposed) return;
      frameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      if (!reducedMotion) {
        world.position.y = Math.sin(elapsed * 0.34) * 0.035;
        world.rotation.y += 0.00022;
        particleField.rotation.y = elapsed * 0.003;
        boards.forEach((board) => {
          const isHot = board === hovered || board === active;
          const targetScale = isHot ? 1.15 : 1;
          const targetZ = isHot ? board.userData.baseZ + 0.48 : board.userData.baseZ;
          board.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.13);
          board.position.z = THREE.MathUtils.lerp(board.position.z, targetZ, 0.12);
          board.userData.glow.material.opacity = THREE.MathUtils.lerp(board.userData.glow.material.opacity, isHot ? 0.18 : 0.055, 0.14);
          board.userData.edgeMaterial.opacity = THREE.MathUtils.lerp(board.userData.edgeMaterial.opacity, isHot ? 1 : 0.7, 0.14);
          board.userData.bodyMaterial.emissiveIntensity = THREE.MathUtils.lerp(board.userData.bodyMaterial.emissiveIntensity, isHot ? 0.18 : 0.045, 0.12);
        });
      }
      camera.lookAt(2.8, 0, 0);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      observer.disconnect();
      stageTrigger?.kill();
      ScrollTrigger.getAll().forEach((trigger) => {
        if (trigger.vars?.trigger === experience) trigger.kill();
      });
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
      renderer.domElement.removeEventListener("click", onClick);
      renderer.dispose();
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => {
            if (material.map) material.map.dispose();
            material.dispose();
          });
        }
      });
    };
  }, []);

  return <canvas ref={canvasRef} className="signpost-canvas" aria-label="Interactive 3D Clarivo signpost. Hover over a sign and click to explore a module." />;
}