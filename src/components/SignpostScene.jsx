import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { modules } from "../data/modules.js";

gsap.registerPlugin(ScrollTrigger);

function makeSignTexture(module) {
  const canvas = document.createElement("canvas");
  canvas.width = 1400;
  canvas.height = 280;
  const ctx = canvas.getContext("2d");

  const accent = module.accent;
  const fill = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  fill.addColorStop(0, "#10191b");
  fill.addColorStop(0.55, "#0a1215");
  fill.addColorStop(1, "#080d10");
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const sheen = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  sheen.addColorStop(0, "rgba(255,255,255,0.10)");
  sheen.addColorStop(0.35, "rgba(255,255,255,0.015)");
  sheen.addColorStop(1, "rgba(0,0,0,0.16)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.7;
  ctx.lineWidth = 4;
  ctx.strokeRect(13, 13, canvas.width - 26, canvas.height - 26);
  ctx.globalAlpha = 1;

  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.12;
  ctx.fillRect(30, 30, 125, canvas.height - 60);
  ctx.globalAlpha = 1;

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = accent;
  ctx.font = "600 112px Arial, sans-serif";
  ctx.fillText(module.icon, 92, 143);

  ctx.textAlign = "left";
  ctx.fillStyle = "#f4f2eb";
  ctx.font = "700 66px Arial, sans-serif";
  ctx.fillText(module.title.toUpperCase(), 190, 116, 1110);

  ctx.fillStyle = "rgba(232,238,232,0.82)";
  ctx.font = "400 29px Arial, sans-serif";
  ctx.fillText(module.short, 194, 190, 1100);

  ctx.textAlign = "right";
  ctx.fillStyle = accent;
  ctx.font = "500 25px monospace";
  ctx.fillText(module.number, canvas.width - 42, 49);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

function makeArrowShape(width, height, direction) {
  const shape = new THREE.Shape();
  const halfW = width / 2;
  const halfH = height / 2;
  const tip = Math.min(0.42, width * 0.15);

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

function makeRod(start, end, material, radius = 0.035) {
  const delta = new THREE.Vector3().subVectors(end, start);
  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, delta.length(), 10),
    material
  );
  rod.position.copy(start).add(end).multiplyScalar(0.5);
  rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
  return rod;
}

function createBoard(scene, module, options, postX, boards) {
  const { y, direction, width, height, rotation = 0, z = 0 } = options;
  const group = new THREE.Group();

  // Keep a visible gap between the signboard's inner edge and the central mast.
  const offset = width / 2 + 0.34;
  const x = postX + direction * offset;
  group.position.set(x, y, z);
  group.rotation.z = rotation;
  group.rotation.y = direction > 0 ? -0.035 : 0.035;

  const accent = new THREE.Color(module.accent);
  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0x10191b,
    metalness: 0.72,
    roughness: 0.3,
    emissive: accent,
    emissiveIntensity: 0.07,
  });
  const bevelMaterial = new THREE.MeshStandardMaterial({
    color: 0x747b76,
    metalness: 0.88,
    roughness: 0.22,
    emissive: accent,
    emissiveIntensity: 0.18,
  });

  const geometry = new THREE.ExtrudeGeometry(makeArrowShape(width, height, direction), {
    depth: 0.16,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.055,
    bevelThickness: 0.04,
    curveSegments: 8,
  });
  geometry.computeVertexNormals();
  group.add(new THREE.Mesh(geometry, [bodyMaterial, bevelMaterial]));

  // ExtrudeGeometry's front bevel extends beyond z=0.16; place the label plane
  // in front of that bevel so the canvas texture is not hidden by depth testing.
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 0.84, height * 0.73),
    new THREE.MeshBasicMaterial({
      map: makeSignTexture(module),
      side: THREE.DoubleSide,
      toneMapped: false,
    })
  );
  face.position.set(0, 0, 0.245);
  face.renderOrder = 3;
  group.add(face);

  const edgeLines = new THREE.LineSegments(
    new THREE.EdgesGeometry(geometry, 24),
    new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.72 })
  );
  edgeLines.position.z = 0.205;
  group.add(edgeLines);

  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 1.12, height * 1.65),
    new THREE.MeshBasicMaterial({
      color: accent,
      transparent: true,
      opacity: 0.045,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  glow.position.z = -0.07;
  group.add(glow);

  const armMaterial = new THREE.MeshStandardMaterial({
    color: 0x737b76,
    metalness: 0.9,
    roughness: 0.24,
    emissive: accent,
    emissiveIntensity: 0.11,
  });
  const armStart = new THREE.Vector3(postX, y, z - 0.02);
  const armEnd = new THREE.Vector3(
    x - direction * (width / 2 + 0.06),
    y,
    z - 0.02
  );
  scene.add(makeRod(armStart, armEnd, armMaterial, 0.035));

  const bracket = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, height * 0.52, 0.16),
    armMaterial
  );
  bracket.position.set(
    postX + direction * 0.13,
    y,
    z - 0.035
  );
  scene.add(bracket);

  const rivetMaterial = new THREE.MeshStandardMaterial({
    color: 0xe1c184,
    metalness: 0.92,
    roughness: 0.18,
    emissive: 0x76552c,
    emissiveIntensity: 0.2,
  });
  [-1, 1].forEach((side) => {
    const rivet = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 12, 12),
      rivetMaterial
    );
    rivet.position.set(side * (width * 0.39), -height * 0.31, 0.255);
    group.add(rivet);
  });

  group.userData.moduleId = module.id;
  group.userData.baseZ = z;
  group.userData.baseRotationY = group.rotation.y;
  group.userData.direction = direction;
  group.userData.glow = glow;
  group.userData.edgeMaterial = edgeLines.material;
  group.userData.bodyMaterial = bodyMaterial;
  group.userData.module = module;
  boards.push(group);
  scene.add(group);
}

function addArchitecture(scene, postX) {
  const metal = new THREE.MeshStandardMaterial({
    color: 0x172126,
    metalness: 0.88,
    roughness: 0.3,
  });
  const trim = new THREE.MeshStandardMaterial({
    color: 0x94734d,
    metalness: 0.9,
    roughness: 0.23,
    emissive: 0x8b4e26,
    emissiveIntensity: 0.12,
  });

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.14, 9.35, 20),
    metal
  );
  pole.position.set(postX, 0.12, 0.1);
  scene.add(pole);

  const poleHighlight = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 9.1, 8),
    new THREE.MeshBasicMaterial({ color: 0x72cdb8 })
  );
  poleHighlight.position.set(postX + 0.09, 0.12, 0.205);
  scene.add(poleHighlight);

  for (let i = 0; i < 9; i += 1) {
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.12, 0.018, 8, 32),
      trim
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.set(postX, -4.25 + i * 1.05, 0.1);
    scene.add(collar);
  }

  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.145, 20, 20),
    new THREE.MeshStandardMaterial({
      color: 0xf4d39a,
      emissive: 0xffaa55,
      emissiveIntensity: 1.1,
      metalness: 0.3,
      roughness: 0.15,
    })
  );
  beacon.position.set(postX, 4.86, 0.1);
  scene.add(beacon);
  const beaconLight = new THREE.PointLight(0xffaa66, 5, 5, 2);
  beaconLight.position.copy(beacon.position);
  scene.add(beaconLight);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.58, 0.82, 0.28, 48),
    metal
  );
  base.position.set(postX, -4.62, 0.1);
  scene.add(base);

  [0.64, 0.82, 1].forEach((radius, index) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(radius, 0.022, 8, 90),
      new THREE.MeshStandardMaterial({
        color: index === 1 ? 0xb28754 : 0x267e76,
        emissive: index === 1 ? 0xe69b4a : 0x137f75,
        emissiveIntensity: 0.65,
        metalness: 0.8,
        roughness: 0.2,
      })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(postX, -4.46 + index * 0.018, 0.1);
    scene.add(ring);
  });

  const archMaterial = new THREE.MeshStandardMaterial({
    color: 0x172329,
    metalness: 0.82,
    roughness: 0.38,
    emissive: 0x102e2d,
    emissiveIntensity: 0.16,
  });
  [postX - 5.1, postX + 5.1].forEach((x, index) => {
    const column = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.23, 8.6, 16),
      archMaterial
    );
    column.position.set(x, -0.15, -3);
    scene.add(column);

    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(1.85, 0.065, 10, 72, Math.PI),
      trim
    );
    arch.position.set(x, 2.55, -3);
    arch.rotation.z = index === 0 ? Math.PI : 0;
    scene.add(arch);

    const lamp = new THREE.SpotLight(0xffc17d, 24, 15, Math.PI / 5, 0.5, 1.4);
    lamp.position.set(x + (index === 0 ? 1.15 : -1.15), 4.1, 2.1);
    lamp.target.position.set(x, 0, -1.8);
    scene.add(lamp, lamp.target);
  });

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(5.05, 0.014, 6, 140),
    new THREE.MeshBasicMaterial({
      color: 0x9a4858,
      transparent: true,
      opacity: 0.42,
    })
  );
  halo.position.set(postX, 0.1, -2.25);
  scene.add(halo);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 70),
    new THREE.MeshStandardMaterial({
      color: 0x080d10,
      metalness: 0.62,
      roughness: 0.27,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(postX, -4.83, 0);
  scene.add(floor);

  const grid = new THREE.GridHelper(60, 70, 0x503d36, 0x173b3b);
  grid.position.set(postX, -4.81, 0);
  grid.material.transparent = true;
  grid.material.opacity = 0.13;
  scene.add(grid);

  const floorLight = new THREE.PointLight(0x168d80, 9, 18, 2);
  floorLight.position.set(postX + 0.2, -3.7, 2);
  scene.add(floorLight);
}

function addParticles(scene) {
  const count = 260;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 22;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 12;
    positions[i * 3 + 2] = -5 + Math.random() * 8;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({
    color: 0xa8c7be,
    size: 0.017,
    transparent: true,
    opacity: 0.38,
    sizeAttenuation: true,
  });
  const particles = new THREE.Points(geometry, material);
  scene.add(particles);
  return particles;
}

export default function SignpostScene({ onSelect, onStageChange, descriptions = {}, onSaveDescription }) {
  const canvasRef = useRef(null);
  const wrapperRef = useRef(null);
  const [hoveredModuleId, setHoveredModuleId] = useState(null);
  const [clientDraft, setClientDraft] = useState("");
  const [descriptionSaved, setDescriptionSaved] = useState(false);
  const activeModule = modules.find((module) => module.id === hoveredModuleId) || null;
  const onSelectRef = useRef(onSelect);
  const onStageRef = useRef(onStageChange);

  useEffect(() => { onSelectRef.current = onSelect; }, [onSelect]);
  useEffect(() => { onStageRef.current = onStageChange; }, [onStageChange]);

  useEffect(() => {
    setClientDraft(hoveredModuleId ? descriptions[hoveredModuleId] || "" : "");
    setDescriptionSaved(Boolean(hoveredModuleId && descriptions[hoveredModuleId]));
  }, [hoveredModuleId, descriptions]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07090d);
    scene.fog = new THREE.FogExp2(0x07090d, 0.018);

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 90);
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.34;

    scene.add(new THREE.HemisphereLight(0xc4d9d6, 0x101419, 1.45));
    const key = new THREE.DirectionalLight(0xe7eee7, 2.25);
    key.position.set(4, 8, 10);
    scene.add(key);

    const tealLight = new THREE.PointLight(0x1c9d91, 20, 24, 2);
    tealLight.position.set(5.2, -0.5, 4);
    scene.add(tealLight);

    const goldLight = new THREE.PointLight(0xffb76c, 9, 18, 2);
    goldLight.position.set(3.8, 3.2, 3);
    scene.add(goldLight);

    // Rotate the full installation around its central mast.
    const world = new THREE.Group();
    scene.add(world);

    const postX = 3.8;
    const desktopFocusX = 1.55;
    let focusX = desktopFocusX;
    world.position.x = postX;

    const installation = new THREE.Group();
    installation.position.x = -postX;
    world.add(installation);

    addArchitecture(installation, postX);
    const particleField = addParticles(installation);

    const boards = [];
    const specs = [
      ["ai-analysis",   { y: 3.78, direction:  1, width: 3.25, height: 0.76, rotation: -0.018, z: 0.40 }],
      ["confirmed",     { y: 2.82, direction: -1, width: 3.35, height: 0.78, rotation:  0.018, z: 0.34 }],
      ["unclear",       { y: 1.86, direction:  1, width: 3.25, height: 0.76, rotation: -0.016, z: 0.44 }],
      ["missing",       { y: 0.90, direction: -1, width: 3.35, height: 0.78, rotation:  0.018, z: 0.34 }],
      ["how-it-works",  { y: -0.08, direction: 1, width: 3.50, height: 0.84, rotation: -0.012, z: 0.46 }],
      ["contradiction", { y: -1.08, direction:-1, width: 3.50, height: 0.80, rotation:  0.016, z: 0.36 }],
      ["dependency",    { y: -2.06, direction: 1, width: 3.45, height: 0.78, rotation: -0.016, z: 0.46 }],
      ["risk",          { y: -3.04, direction:-1, width: 3.30, height: 0.76, rotation:  0.018, z: 0.34 }],
      ["project-brief", { y: -4.00, direction: 1, width: 3.25, height: 0.76, rotation: -0.014, z: 0.46 }],
    ];

    specs.forEach(([id, options]) => {
      const module = modules.find((item) => item.id === id);
      if (module) createBoard(installation, module, options, postX, boards);
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(10, 10);
    let hovered = null;
    let disposed = false;
    let frameId = 0;
    let isMobile = false;
    let scrollProgress = 0;
    let userOrbit = 0;
    let dragging = false;
    let dragMoved = false;
    let lastPointerX = 0;
    const clock = new THREE.Clock();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      isMobile = width < 720;

      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.fov = isMobile ? 45 : 38;
      focusX = isMobile ? postX * 0.78 : desktopFocusX;
      camera.position.set(focusX, isMobile ? 0.05 : 0.05, isMobile ? 21.5 : 18.4);
      camera.lookAt(focusX, 0, 0);
      camera.updateProjectionMatrix();
      world.scale.setScalar(isMobile ? 0.78 : 1);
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
      const nextBoard = intersections.length ? findBoard(intersections[0].object) : null;
      if (nextBoard !== hovered) hovered = nextBoard;
      const nextModuleId = nextBoard?.userData.moduleId || null;
      setHoveredModuleId((current) => current === nextModuleId ? current : nextModuleId);
      renderer.domElement.style.cursor = hovered ? "pointer" : "grab";
    };

    const onPointerDown = (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      dragging = true;
      dragMoved = false;
      lastPointerX = event.clientX;
      renderer.domElement.style.cursor = "grabbing";
      renderer.domElement.setPointerCapture?.(event.pointerId);
    };

    const onPointerMove = (event) => {
      if (dragging) {
        const deltaX = event.clientX - lastPointerX;
        if (Math.abs(deltaX) > 1) dragMoved = true;
        userOrbit += deltaX * 0.009;
        lastPointerX = event.clientX;
        hovered = null;
        setHoveredModuleId(null);
        pointer.set(10, 10);
        return;
      }
      updatePointer(event);
    };

    const onPointerUp = () => {
      dragging = false;
      renderer.domElement.style.cursor = hovered ? "pointer" : "grab";
    };

    const onScenePointerLeave = () => {
      if (!dragging) {
        hovered = null;
        setHoveredModuleId(null);
        pointer.set(10, 10);
        renderer.domElement.style.cursor = "grab";
      }
    };

    const onClick = (event) => {
      if (dragMoved) {
        dragMoved = false;
        return;
      }
      updatePointer(event);
      if (hovered?.userData.moduleId) {
        onSelectRef.current?.(hovered.userData.moduleId);
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    renderer.domElement.addEventListener("click", onClick);
    wrapperRef.current?.addEventListener("pointerleave", onScenePointerLeave);

    const experience = canvas.closest(".experience");
    let stageTrigger = null;

    if (!reducedMotion && experience) {
      stageTrigger = ScrollTrigger.create({
        trigger: experience,
        start: "top top",
        end: "bottom bottom",
        scrub: 1,
        onUpdate: (self) => {
          scrollProgress = self.progress;
          world.rotation.z = -scrollProgress * 0.008;
          onStageRef.current?.(Math.min(4, Math.floor(scrollProgress * 5)));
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
        world.position.y = Math.sin(elapsed * 0.32) * 0.025;
        particleField.rotation.y = elapsed * 0.0025;
      }

      boards.forEach((board) => {
        const isHot = board === hovered;
        const scaleTarget = isHot ? 1.3 : 1;
        const zTarget = board.userData.baseZ + (isHot ? 0.9 : 0);
        const direction = board.userData.direction || 1;
        const rotationTarget = board.userData.baseRotationY + (isHot ? -direction * 0.055 : 0);

        board.scale.lerp(
          new THREE.Vector3(scaleTarget, scaleTarget, scaleTarget),
          0.17
        );
        board.position.z = THREE.MathUtils.lerp(board.position.z, zTarget, 0.17);
        board.rotation.y = THREE.MathUtils.lerp(board.rotation.y, rotationTarget, 0.16);
        board.userData.glow.material.opacity = THREE.MathUtils.lerp(
          board.userData.glow.material.opacity,
          isHot ? 0.25 : 0.045,
          0.16
        );
        board.userData.edgeMaterial.opacity = THREE.MathUtils.lerp(
          board.userData.edgeMaterial.opacity,
          isHot ? 1 : 0.72,
          0.16
        );
        board.userData.bodyMaterial.emissiveIntensity = THREE.MathUtils.lerp(
          board.userData.bodyMaterial.emissiveIntensity,
          isHot ? 0.28 : 0.07,
          0.16
        );
      });

      // Drag to orbit the installation; subtle idle sway adds depth without spinning constantly.
      // Rotate the signpost itself around the centre of its mast.
      const scrollRotation = -0.025 + scrollProgress * 0.11;
      const idleRotation = reducedMotion ? 0 : elapsed * 0.065;
      world.rotation.y = scrollRotation + userOrbit + idleRotation;
      camera.position.set(focusX, 0.05 + scrollProgress * 0.18, isMobile ? 21.5 : 18.4);
      camera.lookAt(focusX, 0, 0);
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      observer.disconnect();
      stageTrigger?.kill();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      renderer.domElement.removeEventListener("click", onClick);
      wrapperRef.current?.removeEventListener("pointerleave", onScenePointerLeave);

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

  const saveHoveredDescription = () => {
    if (!activeModule) return;
    onSaveDescription?.(activeModule.id, clientDraft.trim());
    setDescriptionSaved(true);
  };

  return (
    <div className="signpost-scene-wrap" ref={wrapperRef}>
      <canvas
        ref={canvasRef}
        className="signpost-canvas"
        aria-label="Interactive 3D Clarivo signpost. Drag to rotate. Hover to enlarge and add a client description. Click to explore a module."
      />
      {activeModule && (
        <aside className="hover-editor" onPointerDown={(event) => event.stopPropagation()}>
          <div className="hover-editor-topline">
            <span><i /> MODULE {activeModule.number} / CLIENT INPUT</span>
            <button type="button" onClick={() => setHoveredModuleId(null)} aria-label="Close client description editor">×</button>
          </div>
          <div className="hover-editor-title-row">
            <span className="hover-editor-icon" style={{ color: activeModule.accent }}>{activeModule.icon}</span>
            <div>
              <h3>{activeModule.title}</h3>
              <p>{activeModule.eyebrow}</p>
            </div>
          </div>
          <label htmlFor="client-module-description">CLIENT DESCRIPTION</label>
          <textarea
            id="client-module-description"
            value={clientDraft}
            onChange={(event) => {
              setClientDraft(event.target.value);
              setDescriptionSaved(false);
            }}
            placeholder="Type the client's explanation, expectations or additional details..."
            rows={3}
            maxLength={1200}
          />
          <div className="hover-editor-actions">
            <span>{descriptionSaved ? "Saved in this browser" : "Up to 1,200 characters"}</span>
            <button type="button" onClick={saveHoveredDescription} disabled={!clientDraft.trim()}>
              {descriptionSaved ? "Saved ✓" : "Save description"}
            </button>
          </div>
        </aside>
      )}
    </div>
  );
}
