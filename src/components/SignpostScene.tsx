import React, { useEffect, useRef, useState } from 'react';
import * as THREEJS from 'three';
import { CLARIVO_MODULES, BOARD_PALETTES } from '../data/clarivoModules.ts';
import HoverTooltip from './HoverTooltip.tsx';

/* -------------------------------------------------------------------------- */
/* 3D SIGNPOST SCENE COMPONENT (Three.js r128)                                */
/* -------------------------------------------------------------------------- */
export default function SignpostScene({ activeWorkspace, onOpenWorkspace, onHoverWorkspace, projectName, themeBg = '#030812', isLightTheme = false, moduleStatuses = {} }) {
  const containerRef = useRef(null);
  const activeWsRef = useRef(activeWorkspace);
  const themeBgRef = useRef(themeBg);
  const sceneRefs = useRef(null);
  const [threeReady] = useState(true);
  const [hoverInfo, setHoverInfo] = useState(null);
  const hoverPillRef = useRef(null);
  const moduleStatusesRef = useRef(moduleStatuses);
  const onOpenWorkspaceRef = useRef(onOpenWorkspace);
  const onHoverWorkspaceRef = useRef(onHoverWorkspace);
  const lastHoverIdRef = useRef(null);

  useEffect(() => {
    onOpenWorkspaceRef.current = onOpenWorkspace;
    onHoverWorkspaceRef.current = onHoverWorkspace;
  }, [onOpenWorkspace, onHoverWorkspace]);

  useEffect(() => {
    moduleStatusesRef.current = moduleStatuses;
    sceneRefs.current?.refreshModuleTextures?.(moduleStatuses);
  }, [moduleStatuses]);

  useEffect(() => {
    activeWsRef.current = activeWorkspace;
  }, [activeWorkspace]);

  useEffect(() => {
    themeBgRef.current = themeBg;
    if (sceneRefs.current) {
      const { scene, THREE } = sceneRefs.current;
      scene.background = null;
      if (scene.fog) scene.fog.color.set(themeBg);
    }
  }, [themeBg]);



  useEffect(() => {
    if (!threeReady || !containerRef.current) return;
    const THREE = THREEJS;
    const el = containerRef.current;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, premultipliedAlpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.15 : 1.5));
    renderer.setSize(el.clientWidth || window.innerWidth, el.clientHeight || window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = null;
    scene.fog = new THREE.FogExp2('#080708', 0.022);
    sceneRefs.current = { scene, THREE, refreshModuleTextures: null };

    // Cinematic, closer overview framing across desktop, tablet and phone.
    const getSceneScale = () => (
      window.innerWidth >= 1024 ? 1.12 :
      window.innerWidth >= 640 ? 1.04 : 0.84
    );
    const getCameraFov = () => (
      window.innerWidth >= 1024 ? 39.5 :
      window.innerWidth >= 640 ? 40 : 42
    );
    // Keep the overview camera close so the signpost starts visibly enlarged at 1.5x.
    const getOverviewDistance = () => (
      window.innerWidth >= 1024 ? 20 :
      window.innerWidth >= 640 ? 21.2 : 24.5
    );

    const MIN_CAMERA_ZOOM = 1.0;
    const OVERVIEW_CAMERA_ZOOM = 1.0;
    const SELECTED_CAMERA_ZOOM = 1.12;

    const camera = new THREE.PerspectiveCamera(getCameraFov(), (el.clientWidth || window.innerWidth) / (el.clientHeight || window.innerHeight), 0.1, 100);
    // Open at a comfortable 1x overview so every signboard and navigation control stays accessible.
    camera.zoom = OVERVIEW_CAMERA_ZOOM;
    camera.updateProjectionMatrix();
    camera.position.set(0.15, 1.35, getOverviewDistance());

    // Cinematic street-photography lighting: warm key, soft neutral fill and cool edge separation.
    scene.add(new THREE.AmbientLight('#e9e0d7', 0.52));
    const keyLight = new THREE.DirectionalLight('#ffe4c1', 2.65);
    keyLight.position.set(7, 10, 9);
    scene.add(keyLight);
    const coolRim = new THREE.DirectionalLight('#9aa8c4', 1.05);
    coolRim.position.set(-9, 5, -7);
    scene.add(coolRim);

    const warmSpot = new THREE.SpotLight('#ffd09a', 24, 38, Math.PI / 5, 0.72, 1.25);
    warmSpot.position.set(5.5, 8.5, 8);
    warmSpot.target.position.set(0, 0, 0);
    scene.add(warmSpot, warmSpot.target);

    const edgeSpot = new THREE.SpotLight('#aab8d4', 11, 34, Math.PI / 4.5, 0.78, 1.35);
    edgeSpot.position.set(-8, 5.5, -4.5);
    edgeSpot.target.position.set(0, 0.5, 0);
    scene.add(edgeSpot, edgeSpot.target);

    const amberBounce = new THREE.PointLight('#ffb875', 1.25, 20, 2);
    amberBounce.position.set(-5, 1.8, 4);
    scene.add(amberBounce);

    const rootGroup = new THREE.Group();
    rootGroup.scale.setScalar(getSceneScale());
    scene.add(rootGroup);

    // Clean machined central pole: satin gunmetal with restrained champagne trim.
    const poleMat = new THREE.MeshStandardMaterial({
      color: '#0b1114',
      metalness: 0.92,
      roughness: 0.24,
    });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.265, 0.285, 15, 64), poleMat);
    pole.position.y = 0.2;
    rootGroup.add(pole);

    const collarMat = new THREE.MeshStandardMaterial({
      color: '#9eabb5',
      metalness: 0.94,
      roughness: 0.2,
    });
    const collarEdgeMat = new THREE.MeshStandardMaterial({
      color: '#d8e0e7',
      metalness: 0.96,
      roughness: 0.16,
    });

    // Only a few precise collars keep the pole visually structured, not busy.
    [-6.95, -3.55, 0.2, 3.95, 7.35].forEach((y, index) => {
      const collar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.292, 0.292, index === 2 ? 0.075 : 0.09, 64),
        collarMat
      );
      collar.position.y = y;
      rootGroup.add(collar);

      const edge = new THREE.Mesh(
        new THREE.TorusGeometry(0.296, 0.012, 12, 64),
        collarEdgeMat
      );
      edge.rotation.x = Math.PI / 2;
      edge.position.y = y + 0.035;
      rootGroup.add(edge);
    });

    // Blue-red festive jhalar wrapped neatly around the pole.
    const jhalarBlue = new THREE.MeshStandardMaterial({
      color: '#168cff',
      emissive: '#087bff',
      emissiveIntensity: 1.05,
      metalness: 0.35,
      roughness: 0.24,
    });
    const jhalarRed = new THREE.MeshStandardMaterial({
      color: '#ff304f',
      emissive: '#ff173d',
      emissiveIntensity: 1.0,
      metalness: 0.3,
      roughness: 0.24,
    });
    const jhalarPoints = { blue: [], red: [] };
    const jhalarSegments = 720;
    for (let i = 0; i <= jhalarSegments; i++) {
      const progress = i / jhalarSegments;
      const angle = progress * Math.PI * 2 * 9;
      const y = -7.15 + progress * 14.3;
      jhalarPoints.blue.push(new THREE.Vector3(
        Math.cos(angle) * 0.255, y, Math.sin(angle) * 0.255
      ));
      jhalarPoints.red.push(new THREE.Vector3(
        Math.cos(angle + Math.PI) * 0.255, y, Math.sin(angle + Math.PI) * 0.255
      ));
    }
    const blueJhalar = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(jhalarPoints.blue), jhalarSegments, 0.022, 8, false),
      jhalarBlue
    );
    const redJhalar = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(jhalarPoints.red), jhalarSegments, 0.022, 8, false),
      jhalarRed
    );
    rootGroup.add(blueJhalar, redJhalar);

    // Tiny alternating LEDs make the wrap read as a festive light garland.
    const ledGeometry = new THREE.SphereGeometry(0.034, 12, 10);
    for (let i = 0; i < 48; i++) {
      const progress = i / 47;
      const angle = progress * Math.PI * 2 * 9;
      const y = -7.1 + progress * 14.2;
      const led = new THREE.Mesh(ledGeometry, i % 2 === 0 ? jhalarBlue : jhalarRed);
      led.position.set(Math.cos(angle) * 0.285, y, Math.sin(angle) * 0.285);
      rootGroup.add(led);
    }

    // Polished finial caps the upper end of the post.
    const finialStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.105, 0.16, 0.22, 24),
      collarMat
    );
    finialStem.position.y = 7.72;
    rootGroup.add(finialStem);
    const finial = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 24, 18),
      collarEdgeMat
    );
    finial.position.y = 7.88;
    rootGroup.add(finial);

    // Concentric base rings
    const baseGold = new THREE.Mesh(
      new THREE.RingGeometry(2.1, 2.22, 64),
      new THREE.MeshBasicMaterial({ color: '#e2b857', side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
    );
    baseGold.rotation.x = -Math.PI / 2;
    baseGold.position.y = -4.2;
    rootGroup.add(baseGold);

    const baseCyan = new THREE.Mesh(
      new THREE.RingGeometry(3.2, 3.29, 64),
      new THREE.MeshBasicMaterial({ color: '#22d3ee', side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
    );
    baseCyan.rotation.x = -Math.PI / 2;
    baseCyan.position.y = -4.22;
    rootGroup.add(baseCyan);

    // Pointed arrow board geometry
    const makeArrowGeometry = (dir = 1) => {
      const w = 1.65;
      const tip = 0.52;
      const h = 0.38;
      const shape = new THREE.Shape();
      if (dir >= 0) {
        shape.moveTo(-w, -h);
        shape.lineTo(w, -h);
        shape.lineTo(w + tip, 0);
        shape.lineTo(w, h);
        shape.lineTo(-w, h);
      } else {
        shape.moveTo(w, -h);
        shape.lineTo(-w, -h);
        shape.lineTo(-w - tip, 0);
        shape.lineTo(-w, h);
        shape.lineTo(w, h);
      }
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 });
      geo.center();
      return geo;
    };

    const makeBoardTex = (ws, status) => {
      const palette = BOARD_PALETTES[ws.id] || BOARD_PALETTES.ai;
      const c = document.createElement('canvas');
      c.width = 1280;
      c.height = 280;
      const ctx = c.getContext('2d');

      // Coloured enamel face with a controlled highlight and deeper lower edge.
      const bg = ctx.createLinearGradient(0, 0, c.width, c.height);
      bg.addColorStop(0, palette.top);
      bg.addColorStop(0.52, palette.top);
      bg.addColorStop(1, palette.bottom);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, c.width, c.height);

      // Slightly deepen the enamel so the signboards feel richer and less washed out.
      ctx.fillStyle = 'rgba(5, 9, 8, 0.38)';
      ctx.fillRect(0, 0, c.width, c.height);

      // Keep the sign face optically clear: no milky white wash over the printed enamel.

      // Two clean pinstripes frame the sign without competing with its words.
      ctx.strokeStyle = palette.edge;
      ctx.lineWidth = 8;
      ctx.strokeRect(16, 16, c.width - 32, c.height - 32);
      ctx.strokeStyle = 'rgba(255,255,255,0.72)';
      ctx.lineWidth = 2;
      ctx.strokeRect(29, 29, c.width - 58, c.height - 58);

      // Subtle corner hardware and a dark inset rail give each board a finished sign-shop look.
      ctx.strokeStyle = 'rgba(10, 15, 12, 0.62)';
      ctx.lineWidth = 5;
      ctx.strokeRect(38, 38, c.width - 76, c.height - 76);
      [[38, 38], [c.width - 38, 38], [38, c.height - 38], [c.width - 38, c.height - 38]].forEach(([x, y]) => {
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(16, 22, 17, 0.92)';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fillStyle = palette.glow;
        ctx.fill();
      });

      // Dark enamel number plate.
      ctx.fillStyle = palette.badge;
      ctx.fillRect(48, 48, 174, c.height - 96);
      ctx.strokeStyle = palette.edge;
      ctx.lineWidth = 3;
      ctx.strokeRect(48, 48, 174, c.height - 96);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFDF5';
      ctx.font = '800 86px "JetBrains Mono", monospace';
      ctx.fillText(ws.num, 135, 140);

      // Vertical signature stripe separates the number from the information.
      ctx.fillStyle = palette.edge;
      ctx.fillRect(245, 54, 6, 172);

      // Typographic hierarchy with deep ink and clean, sharp edges.
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = palette.edge;
      ctx.font = '800 17px "JetBrains Mono", monospace';
      // Keep a single clean header line; remove the overlapping dark-looking duplicate label.

      ctx.fillStyle = palette.edge;
      ctx.font = '900 18px "JetBrains Mono", monospace';
      ctx.fillText('CLARIVO  /  WORKSPACE', 280, 64);

      ctx.fillStyle = palette.ink;
      let titleSize = 92;
      ctx.font = `900 ${titleSize}px "Space Grotesk", "Inter", sans-serif`;
      while (ctx.measureText(ws.title).width > 865 && titleSize > 64) {
        titleSize -= 2;
        ctx.font = `900 ${titleSize}px "Space Grotesk", "Inter", sans-serif`;
      }
      ctx.lineJoin = 'round';
      ctx.miterLimit = 2;
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.5;
      ctx.strokeText(ws.title, 278, 153);
      ctx.fillText(ws.title, 278, 153);

      ctx.fillStyle = palette.muted;
      const boardDescription = ws.boardDescription || ws.desc;
      let descSize = 32;
      ctx.font = `800 ${descSize}px "Inter", sans-serif`;
      while (ctx.measureText(boardDescription).width > 860 && descSize > 24) {
        descSize -= 1;
        ctx.font = `800 ${descSize}px "Inter", sans-serif`;
      }
      ctx.fillText(boardDescription, 281, 210);

      // Compact footer label anchors the composition.
      ctx.fillStyle = palette.edge;
      ctx.fillRect(281, 228, 112, 5);
      ctx.textAlign = 'right';
      ctx.fillStyle = palette.badge;
      ctx.font = '800 16px "JetBrains Mono", monospace';
      ctx.fillText('EXPLORE  ↗', 1210, 237);

      const paintBoardMeta = (targetCtx, targetStatus) => {
        const live = targetStatus || { itemCount: 0, pendingCount: 0, statusLabel: 'IN SYNC' };
        targetCtx.fillStyle = 'rgba(255,255,255,0.38)';
        targetCtx.fillRect(274, 244, 850, 27);
        targetCtx.textAlign = 'left';
        targetCtx.textBaseline = 'middle';
        targetCtx.fillStyle = palette.ink;
        targetCtx.font = '800 14px "JetBrains Mono", monospace';
        targetCtx.fillText(
          ws.owner + '  •  ' + live.itemCount + ' ITEMS  •  ' + live.pendingCount + ' PENDING  •  ' + live.statusLabel + '  •  ' + live.lastUpdated,
          286,
          258
        );
        targetCtx.textBaseline = 'alphabetic';
      };
      paintBoardMeta(ctx, status);

      const tex = new THREE.CanvasTexture(c);
      tex.userData.clarivoCanvas = c;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      return tex;
    };

    // A narrow translucent glint sweeps across the board only while hovered.
    const shineCanvas = document.createElement('canvas');
    shineCanvas.width = 256;
    shineCanvas.height = 256;
    const shineCtx = shineCanvas.getContext('2d');
    const shineGradient = shineCtx.createLinearGradient(0, 0, 256, 0);
    shineGradient.addColorStop(0, 'rgba(255,255,255,0)');
    shineGradient.addColorStop(0.3, 'rgba(255,255,255,0.06)');
    shineGradient.addColorStop(0.5, 'rgba(255,255,255,0.82)');
    shineGradient.addColorStop(0.7, 'rgba(255,255,255,0.06)');
    shineGradient.addColorStop(1, 'rgba(255,255,255,0)');
    shineCtx.fillStyle = shineGradient;
    shineCtx.fillRect(0, 0, 256, 256);
    const shineTexture = new THREE.CanvasTexture(shineCanvas);
    shineTexture.colorSpace = THREE.SRGBColorSpace;

    const boards = [];
    CLARIVO_MODULES.forEach((ws, idx) => {
      const yPos = 3.2 - idx * 0.96;
      const angle = idx * 0.78 - 0.35;
      const offset = idx % 2 === 0 ? 2.55 : -2.55;

      const boardGroup = new THREE.Group();
      boardGroup.position.set(0, yPos, 0);
      boardGroup.rotation.y = angle;

      const visualGroup = new THREE.Group();
      visualGroup.position.x = offset;
      boardGroup.add(visualGroup);

      const tex = makeBoardTex(ws, moduleStatusesRef.current[ws.id]);
      const boardPalette = BOARD_PALETTES[ws.id] || BOARD_PALETTES.ai;
      const faceMat = new THREE.MeshPhysicalMaterial({
        map: tex,
        roughness: 0.035,
        metalness: 0.02,
        clearcoat: 1,
        clearcoatRoughness: 0.015,
        envMapIntensity: 1,
      });
      const sideMat = new THREE.MeshPhysicalMaterial({
        color: boardPalette.badge,
        emissive: boardPalette.edge,
        emissiveIntensity: 0.24,
        metalness: 0.72,
        roughness: 0.22,
        clearcoat: 0.42,
        clearcoatRoughness: 0.18,
      });

      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(4.35, 1.02, 0.2),
        [sideMat, sideMat, sideMat, sideMat, faceMat, faceMat]
      );
      mesh.position.x = 0;
      mesh.userData = { workspace: ws, baseY: yPos, baseRotY: angle, phase: idx * 0.85, boardTexture: tex };
      visualGroup.add(mesh);

      // Fine glowing outline, independent from the printed face.
      const neonFrame = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(4.52, 1.18, 0.16)),
        new THREE.LineBasicMaterial({ color: boardPalette.glow, transparent: true, opacity: 0.82 })
      );
      neonFrame.position.set(0, 0, -0.075);
      visualGroup.add(neonFrame);

      // Holographic orbit system: twin elliptical energy rings around the sign.
      const haloGroup = new THREE.Group();
      haloGroup.position.set(0, 0, -0.16);
      visualGroup.add(haloGroup);

      const haloOuter = new THREE.Mesh(
        new THREE.TorusGeometry(1.55, 0.012, 8, 112),
        new THREE.MeshBasicMaterial({ color: boardPalette.glow, transparent: true, opacity: 0.12, depthWrite: false })
      );
      haloOuter.scale.set(1.43, 0.56, 1);
      haloGroup.add(haloOuter);

      const haloInner = new THREE.Mesh(
        new THREE.TorusGeometry(1.38, 0.007, 8, 112),
        new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.08, depthWrite: false })
      );
      haloInner.scale.set(1.43, 0.56, 1);
      haloInner.rotation.z = Math.PI / 2.8;
      haloGroup.add(haloInner);

      // Orbiting holo-nodes light up in sequence on hover.
      const orbitDots = [];
      for (let dotIndex = 0; dotIndex < 4; dotIndex++) {
        const dotMaterial = new THREE.MeshBasicMaterial({
          color: dotIndex % 2 === 0 ? boardPalette.glow : '#FFFFFF',
          transparent: true,
          opacity: 0.08,
        });
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), dotMaterial);
        haloGroup.add(dot);
        orbitDots.push(dot);
      }

      // Expanding activation ripples pulse behind the board.
      const rippleRings = [0, 1].map((ringIndex) => {
        const ripple = new THREE.Mesh(
          new THREE.RingGeometry(0.92, 1, 72),
          new THREE.MeshBasicMaterial({
            color: boardPalette.glow,
            transparent: true,
            opacity: 0,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        ripple.position.z = -0.015 - ringIndex * 0.008;
        haloGroup.add(ripple);
        return ripple;
      });

      // Local coloured key light makes every enamel sign visibly glow in the 3D scene.
      const boardLight = new THREE.PointLight(boardPalette.glow, 4.6, 10.5, 1.65);
      boardLight.position.set(0, 0.05, 0.9);
      const boardBackLight = new THREE.PointLight(boardPalette.glow, 2.8, 8.5, 1.8);
      boardBackLight.position.set(0, 0.05, -0.9);
      visualGroup.add(boardLight, boardBackLight);

      // Two tiny luminous markers make the top edge read like an illuminated sign.
      const markerMaterial = new THREE.MeshBasicMaterial({ color: boardPalette.glow });
      const markerGeometry = new THREE.SphereGeometry(0.026, 10, 10);
      [-1.98, 1.98].forEach((x) => {
        const marker = new THREE.Mesh(markerGeometry, markerMaterial);
        marker.position.set(x, 0.48, 0.09);
        visualGroup.add(marker);
      });

      // Boards are cleanly mounted at the pole with no projecting horizontal support bars.
      const mountClamp = new THREE.Mesh(
        new THREE.CylinderGeometry(0.335, 0.335, 0.24, 48),
        new THREE.MeshStandardMaterial({ color: '#9aa9b4', metalness: 0.94, roughness: 0.2 })
      );
      boardGroup.add(mountClamp);
      const clampRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.338, 0.018, 10, 48),
        collarEdgeMat
      );
      clampRim.rotation.x = Math.PI / 2;
      clampRim.position.y = 0.105;
      boardGroup.add(clampRim);

      rootGroup.add(boardGroup);
      boards.push(mesh);

      // Fine animated perimeter tracing and a travelling spark.
      const bw = 2.15;
      const bh = 0.48;
      const segs = 20;
      const basePts = [];
      for (let i = 0; i <= segs; i++) {
        basePts.push(new THREE.Vector3(-bw + (2 * bw * i) / segs, bh, 0.078));
      }
      for (let i = 1; i <= segs; i++) {
        basePts.push(new THREE.Vector3(bw, bh - (2 * bh * i) / segs, 0.078));
      }
      for (let i = 1; i <= segs; i++) {
        basePts.push(new THREE.Vector3(bw - (2 * bw * i) / segs, -bh, 0.078));
      }
      for (let i = 1; i <= segs; i++) {
        basePts.push(new THREE.Vector3(-bw, -bh + (2 * bh * i) / segs, 0.078));
      }
      const pulseGeo = new THREE.BufferGeometry().setFromPoints(basePts.map((p) => p.clone()));
      const pulseMat = new THREE.LineBasicMaterial({
        color: boardPalette.glow,
        transparent: true,
        opacity: 0.68,
      });
      const pulseLine = new THREE.Line(pulseGeo, pulseMat);
      pulseLine.position.x = 0;
      visualGroup.add(pulseLine);

      // Add a brighter vertical light strip along both short sides of each board.
      const sideLightMaterial = new THREE.MeshBasicMaterial({
        color: boardPalette.glow,
        transparent: true,
        opacity: 0.92,
        toneMapped: false,
      });
      [-bw, bw].forEach((sideX) => {
        [1, -1].forEach((faceSide) => {
          const sideStrip = new THREE.Mesh(
            new THREE.BoxGeometry(0.055, bh * 1.92, 0.045),
            sideLightMaterial.clone()
          );
          sideStrip.position.set(sideX, 0, faceSide * 0.205);
          sideStrip.renderOrder = 6;
          visualGroup.add(sideStrip);
          const sideHalo = new THREE.Mesh(
            new THREE.BoxGeometry(0.13, bh * 1.96, 0.025),
            new THREE.MeshBasicMaterial({
              color: boardPalette.glow,
              transparent: true,
              opacity: 0.34,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
              toneMapped: false,
            })
          );
          sideHalo.position.set(sideX, 0, faceSide * 0.18);
          sideHalo.renderOrder = 5;
          visualGroup.add(sideHalo);
        });
      });

      // Warm fairy lights use equal physical spacing around the full sign perimeter.
      // Keep the existing brightness while making each bulb smaller and more refined.
      const fairyBulbs = [];
      const bulbCount = 144;
      const bulbGeometry = new THREE.SphereGeometry(0.015, 14, 12);
      const glowGeometry = new THREE.SphereGeometry(0.034, 12, 10);
      const perimeterWidth = bw * 2;
      const perimeterHeight = bh * 2;
      const perimeterLength = 2 * (perimeterWidth + perimeterHeight);
      for (let bulbIndex = 0; bulbIndex < bulbCount; bulbIndex++) {
        let distance = (bulbIndex / bulbCount) * perimeterLength;
        let x = 0;
        let y = 0;
        if (distance < perimeterWidth) {
          x = -bw + distance;
          y = bh;
        } else if ((distance -= perimeterWidth) < perimeterHeight) {
          x = bw;
          y = bh - distance;
        } else if ((distance -= perimeterHeight) < perimeterWidth) {
          x = bw - distance;
          y = -bh;
        } else {
          distance -= perimeterWidth;
          x = -bw;
          y = -bh + distance;
        }
        const warmWhite = bulbIndex % 3 === 0;
        const bulbColor = warmWhite ? '#fff2c7' : '#ffbd55';
        const bulbMaterial = new THREE.MeshBasicMaterial({
          color: bulbColor,
          transparent: true,
          opacity: 0.9,
          toneMapped: false,
        });
        const bulb = new THREE.Mesh(bulbGeometry, bulbMaterial);
        bulb.position.set(x, y, 0.19);
        bulb.renderOrder = 5;
        visualGroup.add(bulb);

        const glowMaterial = new THREE.MeshBasicMaterial({
          color: bulbColor,
          transparent: true,
          opacity: 0.34,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          toneMapped: false,
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        glow.position.copy(bulb.position);
        glow.position.z -= 0.012;
        glow.renderOrder = 4;
        visualGroup.add(glow);
        fairyBulbs.push({ bulb, glow, phase: bulbIndex * 0.72 });
      }

      const shineMat = new THREE.MeshBasicMaterial({
        map: shineTexture,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      });
      const shine = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.02), shineMat);
      shine.position.set(-2.45, 0, 0.086);
      shine.visible = false;
      shine.renderOrder = 4;
      visualGroup.add(shine);

      // Traveling electric spark node along the perimeter
      const sparkGeo = new THREE.SphereGeometry(0.055, 12, 12);
      const sparkMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
      const sparkMesh = new THREE.Mesh(sparkGeo, sparkMat);
      sparkMesh.position.copy(basePts[0]);
      visualGroup.add(sparkMesh);

      mesh.userData.pulse = { visualGroup, line: pulseLine, basePts, neonFrame, shine, spark: sparkMesh, fairyBulbs, boardLight, boardBackLight, haloGroup, haloOuter, haloInner, orbitDots, rippleRings, sideMaterial: sideMat, sideColor: new THREE.Color(boardPalette.badge), palette: boardPalette, offset: 0, pointerX: 0, pointerY: 0 };
    });

    sceneRefs.current.refreshModuleTextures = (statuses) => {
      boards.forEach((board) => {
        const texture = board.userData?.boardTexture;
        const canvas = texture?.userData?.clarivoCanvas;
        const ctx = canvas?.getContext?.('2d');
        const ws = board.userData?.workspace;
        if (!ctx || !ws) return;
        const palette = BOARD_PALETTES[ws.id] || BOARD_PALETTES.ai;
        const live = statuses?.[ws.id] || { itemCount: 0, pendingCount: 0, statusLabel: 'IN SYNC' };
        ctx.clearRect(274, 244, 850, 27);
        ctx.fillStyle = 'rgba(255,255,255,0.38)';
        ctx.fillRect(274, 244, 850, 27);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = palette.ink;
        ctx.font = '800 14px "JetBrains Mono", monospace';
        ctx.fillText(
          ws.owner + '  •  ' + live.itemCount + ' ITEMS  •  ' + live.pendingCount + ' PENDING  •  ' + live.statusLabel + '  •  ' + live.lastUpdated,
          286,
          258
        );
        ctx.textBaseline = 'alphabetic';
        texture.needsUpdate = true;
      });
    };
    sceneRefs.current.refreshModuleTextures(moduleStatusesRef.current);

    // Ambient dust particles
    const pCount = 260;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 24;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 14;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 24;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const dust = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: '#d7b98f', size: 0.04, transparent: true, opacity: 0.26 }));
    scene.add(dust);

    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = 0;
    let targetCamY = 1.35;
    let targetLookY = 0.2;
    let targetDist = getOverviewDistance();
    let lastFocusedId = null;
    let focusStartedAt = 0;
    let hoveredMesh = null;
    let ignitionBoard = null;
    let boardLightsOn = false;
    let ignitionStartedAt = -Infinity;
    let pendingWorkspaceId = null;
    let pendingWorkspaceAt = Infinity;
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const scaleVec = new THREE.Vector3();
    const focusWhite = new THREE.Color('#ffffff');
    const focusDim = new THREE.Color('#66737a');
    const sideFocusDim = new THREE.Color('#344148');
    let rotationAudioContext = null;
    let rotationAudioGain = null;
    let rotationNoiseSource = null;
    let rotationOscillator = null;
    const startRotationSound = () => {
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        if (!rotationAudioContext) {
          const context = new AudioContextClass();
          rotationAudioContext = context;
          const master = context.createGain();
          master.gain.value = 0.0001;
          master.connect(context.destination);
          rotationAudioGain = master;

          // A continuous rotating bearing / gear whirr, not a short whoosh.
          const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
          const samples = buffer.getChannelData(0);
          for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * 0.45;
          const noise = context.createBufferSource();
          noise.buffer = buffer;
          noise.loop = true;
          const band = context.createBiquadFilter();
          band.type = 'bandpass';
          band.frequency.value = 680;
          band.Q.value = 0.8;
          const noiseLevel = context.createGain();
          noiseLevel.gain.value = 0.55;
          noise.connect(band);
          band.connect(noiseLevel);
          noiseLevel.connect(master);
          noise.start();
          rotationNoiseSource = noise;

          const motor = context.createOscillator();
          motor.type = 'triangle';
          motor.frequency.value = 118;
          const motorLevel = context.createGain();
          motorLevel.gain.value = 0.22;
          motor.connect(motorLevel);
          motorLevel.connect(master);
          motor.start();
          rotationOscillator = motor;
        }
        const context = rotationAudioContext;
        context.resume().then(() => {
          rotationAudioGain.gain.cancelScheduledValues(context.currentTime);
          rotationAudioGain.gain.setTargetAtTime(0.20, context.currentTime, 0.035);
        }).catch(() => {});
      } catch {}
    };
    const stopRotationSound = () => {
      const context = rotationAudioContext;
      if (!context) return;
      try {
        rotationAudioGain.gain.cancelScheduledValues(context.currentTime);
        rotationAudioGain.gain.setTargetAtTime(0.0001, context.currentTime, 0.16);
      } catch {}
      window.setTimeout(() => {
        if (rotationAudioContext !== context) return;
        try { rotationNoiseSource?.stop(); rotationOscillator?.stop(); } catch {}
        context.close().catch(() => {});
        rotationAudioContext = null;
        rotationAudioGain = null;
        rotationNoiseSource = null;
        rotationOscillator = null;
      }, 900);
    };

    const onPointerDown = (e) => {
      if (e.target !== renderer.domElement) return;
      isDragging = true;
      startRotationSound();
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (hoverPillRef.current) {
        const tooltipWidth = Math.min(340, window.innerWidth - 28);
        const halfTooltip = tooltipWidth / 2;
        const clampedX = Math.max(halfTooltip + 14, Math.min(window.innerWidth - halfTooltip - 14, e.clientX));
        hoverPillRef.current.style.left = `${clampedX}px`;
        if (e.clientY < 190) {
          hoverPillRef.current.style.top = `${e.clientY + 18}px`;
          hoverPillRef.current.style.transform = 'translateX(-50%) translateY(0)';
        } else {
          hoverPillRef.current.style.top = `${e.clientY - 10}px`;
          hoverPillRef.current.style.transform = 'translateX(-50%) translateY(-112%)';
        }
      }

      if (isDragging) {
        const rotationDelta = Math.abs(e.clientX - prevX);
        if (rotationDelta > 0.5) startRotationSound();
        targetRotY += (e.clientX - prevX) * 0.008;
        targetCamY = Math.max(-2.6, Math.min(4.6, targetCamY + (e.clientY - prevY) * 0.012));
        prevX = e.clientX;
        prevY = e.clientY;
        return;
      }

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(boards, false);
      if (hits.length > 0) {
        hoveredMesh = hits[0].object;
        const activePulse = hoveredMesh.userData?.pulse;
        const localHit = hoveredMesh.worldToLocal(hits[0].point.clone());
        if (activePulse) {
          activePulse.pointerX = Math.max(-1, Math.min(1, localHit.x / 2.125));
          activePulse.pointerY = Math.max(-1, Math.min(1, localHit.y / 0.46));
        }
        setHoverInfo(hoveredMesh.userData.workspace);
        if (lastHoverIdRef.current !== hoveredMesh.userData.workspace.id) {
          lastHoverIdRef.current = hoveredMesh.userData.workspace.id;
          onHoverWorkspaceRef.current?.(hoveredMesh.userData.workspace);
        }
        renderer.domElement.style.cursor = 'pointer';
      } else {
        if (hoveredMesh?.userData?.pulse) {
          hoveredMesh.userData.pulse.pointerX = 0;
          hoveredMesh.userData.pulse.pointerY = 0;
        }
        hoveredMesh = null;
        setHoverInfo(null);
        if (lastHoverIdRef.current !== null) {
          lastHoverIdRef.current = null;
          onHoverWorkspaceRef.current?.(null);
        }
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const onPointerUp = () => { isDragging = false; stopRotationSound(); };
    const onResetView = (e) => {
      if (e.target !== renderer.domElement || activeWsRef.current) return;
      targetRotY = 0;
      targetCamY = 1.35;
      targetDist = getOverviewDistance();
      setHoverInfo(null);
      hoveredMesh = null;
      lastHoverIdRef.current = null;
      onHoverWorkspaceRef.current?.(null);
      renderer.domElement.style.cursor = 'grab';
    };
    const onClick = (e) => {
      if (e.target !== renderer.domElement || pendingWorkspaceId) return;
      if (hoveredMesh && hoveredMesh.userData?.workspace) {
        // The selected board keeps its lights on after the ignition sweep.
        // Clicking the same board again from the overview smoothly switches it off.
        if (hoveredMesh === ignitionBoard && boardLightsOn) {
          boardLightsOn = false;
          ignitionStartedAt = clock.getElapsedTime();
          return;
        }
        ignitionBoard = hoveredMesh;
        boardLightsOn = true;
        ignitionStartedAt = clock.getElapsedTime();
        pendingWorkspaceId = hoveredMesh.userData.workspace.id;
        pendingWorkspaceAt = ignitionStartedAt + 0.82;
      }
    };
    // Scroll gestures also trigger a spring-like, staggered pop across the signboards.
    let scrollPopStartedAt = -Infinity;
    let scrollPopDirection = 1;
    let scrollPopStrength = 0;

    const onWheel = (e) => {
      if (e.target !== renderer.domElement) return;
      // Camera distance is bounded to the same 1.5x overview zoom range on every viewport.
      const overviewDistance = getOverviewDistance();
      const minDistance = overviewDistance * 0.62;
      const maxDistance = overviewDistance * (OVERVIEW_CAMERA_ZOOM / MIN_CAMERA_ZOOM);
      targetDist = Math.max(minDistance, Math.min(maxDistance, targetDist + e.deltaY * 0.008));
      targetRotY += e.deltaY * 0.0012;

      scrollPopStartedAt = performance.now() / 1000;
      scrollPopDirection = e.deltaY >= 0 ? 1 : -1;
      scrollPopStrength = Math.max(0.38, Math.min(1, Math.abs(e.deltaY) / 360));
    };
    const onResize = () => {
      rootGroup.scale.setScalar(getSceneScale());
      const w = el.clientWidth || window.innerWidth;
      const h = el.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.fov = getCameraFov();
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('click', onClick);
    renderer.domElement.addEventListener('dblclick', onResetView);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const currentActiveId = activeWsRef.current;
      const isDesktop = window.innerWidth >= 1024;

      if (pendingWorkspaceId && t >= pendingWorkspaceAt) {
        const workspaceToOpen = pendingWorkspaceId;
        pendingWorkspaceId = null;
        pendingWorkspaceAt = Infinity;
        onOpenWorkspaceRef.current(workspaceToOpen);
      }

      const ignitionAge = t - ignitionStartedAt;
      const ignitionActive = ignitionBoard && ignitionAge >= 0 && ignitionAge < 1.8;
      const ignitionStrength = ignitionActive
        ? ignitionAge < 0.14
          ? ignitionAge / 0.14
          : ignitionAge < 1.05
            ? 1
            : Math.max(0, (1.8 - ignitionAge) / 0.75)
        : 0;

      // Both board clicks and the 01–08 dock use the same camera focus path.
      if (currentActiveId !== lastFocusedId) {
        focusStartedAt = t;
        if (currentActiveId) {
          const focusedBoard = boards.find((board) => board.userData?.workspace?.id === currentActiveId);
          if (focusedBoard) {
            targetRotY = -focusedBoard.userData.baseRotY;
            targetLookY = focusedBoard.userData.baseY;
            targetCamY = targetLookY + 1.35;
          }
        } else {
          targetLookY = 0.2;
          targetCamY = 1.35;
        }
        lastFocusedId = currentActiveId;
      }

      const cinematicIdle = !isDragging && !hoveredMesh && !currentActiveId;
      if (!isDragging && !hoveredMesh) {
        targetRotY += currentActiveId ? 0.00035 : 0.00072;
      }

      const desiredGroupX = currentActiveId
        ? (window.innerWidth >= 1024 ? -4.2 : window.innerWidth >= 640 ? -1.25 : 0)
        : 0;
      rootGroup.position.x += (desiredGroupX - rootGroup.position.x) * 0.06;
      // Cursor-parallax makes the complete signpost rod lean and glide in every direction.
      // Keep the drag rotation as the base, then layer a soft pointer-driven tilt over it.
      const cursorYaw = pointer.x * (currentActiveId ? 0.075 : 0.16);
      const cursorPitch = -pointer.y * (currentActiveId ? 0.055 : 0.12);
      const cursorLift = pointer.y * (currentActiveId ? 0.035 : 0.085);
      const desiredRootYaw = targetRotY + cursorYaw;
      rootGroup.rotation.y += (desiredRootYaw - rootGroup.rotation.y) * 0.045;
      const gentleSway = cinematicIdle ? Math.sin(t * 0.21) * 0.009 : 0;
      rootGroup.rotation.x += (gentleSway + cursorPitch - rootGroup.rotation.x) * 0.035;
      rootGroup.position.y += (cursorLift - rootGroup.position.y) * 0.035;

      // A slow, almost imperceptible camera orbit and dolly give the signpost a filmed-in-3D feel.
      const orbitX = cinematicIdle ? Math.sin(t * 0.16) * 0.22 : 0;
      const cameraDriftY = cinematicIdle ? Math.sin(t * 0.13) * 0.16 : 0;
      const cameraDolly = cinematicIdle ? Math.sin(t * 0.11 + 0.7) * 0.14 : 0;
      camera.position.x += (orbitX - camera.position.x) * 0.025;
      camera.position.y += (targetCamY + cameraDriftY - camera.position.y) * 0.035;
      // A strong dolly-in makes the selected sign feel like it travels toward the viewer.
      const desiredDist = currentActiveId
        ? (window.innerWidth >= 1024 ? 10.8 : window.innerWidth >= 640 ? 12.6 : 15.2)
        : hoveredMesh
          ? targetDist * 0.72 + cameraDolly
          : targetDist + cameraDolly;
      camera.position.z += (desiredDist - camera.position.z) * (currentActiveId ? 0.055 : hoveredMesh ? 0.065 : 0.035);

      // Open at 1.5x; selected boards may zoom in slightly further.
      const desiredZoom = currentActiveId
        ? SELECTED_CAMERA_ZOOM
        : hoveredMesh
          ? 2.35
          : Math.max(MIN_CAMERA_ZOOM, OVERVIEW_CAMERA_ZOOM);
      camera.zoom += (desiredZoom - camera.zoom) * (currentActiveId ? 0.045 : 0.035);
      camera.updateProjectionMatrix();

      const lookX = currentActiveId && isDesktop ? -1.4 : cinematicIdle ? Math.sin(t * 0.15) * 0.12 : 0;
      const lookY = currentActiveId
        ? targetLookY
        : 0.2 + (cinematicIdle ? Math.sin(t * 0.12) * 0.09 : 0);
      camera.lookAt(lookX, lookY, 0);

      dust.rotation.y = t * 0.015;
      baseGold.rotation.z = t * 0.15;
      baseCyan.rotation.z = -t * 0.12;

      const scrollAge = performance.now() / 1000 - scrollPopStartedAt;
      const scrollPopActive = scrollAge >= 0 && scrollAge < 1.15 && !currentActiveId;

      boards.forEach((b, idx) => {
        const isActive = b.userData?.workspace?.id === currentActiveId;
        const isHovered = b === hoveredMesh;
        const isIgniting = b === ignitionBoard && ignitionActive;
        const isLit = b === ignitionBoard && boardLightsOn;
        const localIgnition = isIgniting ? ignitionStrength : 0;
        const pulse = b.userData.pulse;
        const visual = pulse?.visualGroup;

        // Each board pops in sequence as the user scrolls, with direction-aware staggering.
        const staggerIndex = scrollPopDirection > 0 ? idx : boards.length - 1 - idx;
        const popPhase = (scrollAge - staggerIndex * 0.065) / 0.52;
        const scrollPop = scrollPopActive && popPhase >= 0 && popPhase <= 1
          ? Math.sin(popPhase * Math.PI) * scrollPopStrength
          : 0;

        // Premium magnetic hover and scroll-pop spring, with cursor-following 3D tilt.
        const pointerX = pulse?.pointerX || 0;
        const pointerY = pulse?.pointerY || 0;
        const targetScale = isActive
          ? 1.34 + Math.sin(t * 5.2 + idx) * 0.012
          : isIgniting ? 1.04 + Math.sin(Math.min(1, ignitionAge / 0.82) * Math.PI) * 0.16
          : isHovered ? 1.19 + Math.sin(t * 8.5 + idx) * 0.018
          : isLit ? 1.055 : 1 + Math.sin(t * 1.7 + idx * 0.9) * 0.012 + scrollPop * 0.24;
        scaleVec.set(targetScale, targetScale, targetScale);
        if (visual) {
          visual.scale.lerp(scaleVec, isActive ? 0.15 : isHovered ? 0.22 : 0.1);
          const targetPopZ = isActive
            ? 0.92 + Math.sin(t * 3.4 + idx) * 0.025
            : isIgniting ? 0.78 * localIgnition
            : isHovered ? 0.28 + Math.sin(t * 8 + idx) * 0.035 : scrollPop * 0.62;
          visual.position.z += (targetPopZ - visual.position.z) * (isActive ? 0.16 : isIgniting ? 0.26 : isHovered ? 0.18 : scrollPop > 0 ? 0.24 : 0.11);
          const focusAge = Math.max(0, t - focusStartedAt);
          const focusRoll = isActive ? Math.sin(Math.min(1, focusAge) * Math.PI) * 0.075 : 0;
          const scrollTilt = scrollPop * (scrollPopDirection > 0 ? -0.055 : 0.055);
          const ignitionTilt = isIgniting ? -0.07 * localIgnition : 0;
          visual.rotation.z += ((isHovered ? -pointerX * 0.045 : isActive ? focusRoll : isIgniting ? ignitionTilt : scrollTilt) - visual.rotation.z) * (isIgniting ? 0.22 : isActive ? 0.11 : 0.14);
          visual.rotation.x += ((isHovered ? pointerY * 0.13 : isActive ? 0.035 : 0) - visual.rotation.x) * 0.14;
          visual.rotation.y += ((isHovered ? -pointerX * 0.19 : 0) - visual.rotation.y) * 0.14;
        }

        // Continuous bubbly motion: each sign gently bobs, sways and rocks at its own rhythm.
        const boardRoot = visual?.parent;
        if (boardRoot && b.userData?.baseY !== undefined) {
          const phase = b.userData.phase || idx;
          const motionBoost = isHovered || isActive ? 1.35 : 1;
          const floatOffset = (
            Math.sin(t * 2.05 + phase) * 0.075 +
            Math.sin(t * 3.15 + phase * 1.7) * 0.025
          ) * motionBoost;
          const sideDrift = Math.sin(t * 1.55 + phase * 1.3) * 0.045 * motionBoost;
          const bubblyRock = Math.sin(t * 1.85 + phase) * 0.022 * motionBoost;
          const bubblyTilt = Math.cos(t * 2.35 + phase * 1.4) * 0.014 * motionBoost;
          boardRoot.position.y += (b.userData.baseY + floatOffset - boardRoot.position.y) * 0.085;
          boardRoot.position.x += (sideDrift - boardRoot.position.x) * 0.075;
          boardRoot.rotation.z += (bubblyRock - boardRoot.rotation.z) * 0.065;
          boardRoot.rotation.x += (bubblyTilt - boardRoot.rotation.x) * 0.065;
        }

        const hasHoverFocus = Boolean(hoveredMesh);
        const dimmed = hasHoverFocus ? (!isHovered && !isIgniting && !isLit) : Boolean(currentActiveId && !isActive && !isIgniting && !isLit);
        const face = b.material[4] || b.material[0];
        if (face) {
          face.color.lerp(dimmed ? focusDim : focusWhite, 0.16);
          face.emissive.set((isIgniting || isLit) ? (pulse?.palette?.glow || '#ffffff') : '#ffffff');
          face.emissiveIntensity = dimmed ? 0.002 : isIgniting ? 0.28 + localIgnition * 0.82 : isLit ? 0.34 + Math.sin(t * 2.8 + idx) * 0.035 : isHovered ? 0.2 : isActive ? 0.2 : 0.075;
        }
        if (pulse?.sideMaterial) {
          pulse.sideMaterial.color.lerp(dimmed ? sideFocusDim : pulse.sideColor, 0.14);
          pulse.sideMaterial.emissiveIntensity = dimmed ? 0.025 : isIgniting ? 0.75 + localIgnition * 0.9 : isLit ? 0.62 : isHovered ? 0.3 : isActive ? 0.55 : 0.22;
        }

        if (pulse?.boardLight) {
          pulse.boardLight.intensity = dimmed ? 0.12 : isIgniting
            ? 7.4 + Math.sin(t * 28 + idx) * 1.35 * localIgnition
            : isLit ? 3.8 + Math.sin(t * 2.4 + idx) * 0.22
            : isHovered
              ? 6.2 + Math.sin(t * 10 + idx) * 0.42
              : isActive ? 4.8 : 3.1 + scrollPop * 1.8;
          pulse.boardLight.distance = isIgniting ? 14 : isLit ? 12 : isHovered ? 11 : 10.5;
          pulse.boardLight.position.x += (((isHovered ? pointerX * 1.45 : 0)) - pulse.boardLight.position.x) * 0.2;
          pulse.boardLight.position.y += (((isHovered ? pointerY * 0.34 : 0.05)) - pulse.boardLight.position.y) * 0.2;
          if (pulse.boardBackLight) {
            pulse.boardBackLight.intensity = pulse.boardLight.intensity * 0.92;
            pulse.boardBackLight.distance = pulse.boardLight.distance;
            pulse.boardBackLight.position.x = pulse.boardLight.position.x;
            pulse.boardBackLight.position.y = pulse.boardLight.position.y;
          }
        }

        if (pulse?.neonFrame?.material) {
          pulse.neonFrame.material.opacity = dimmed ? 0.08 : isIgniting
            ? 0.72 + localIgnition * 0.55 + Math.sin(t * 30 + idx) * 0.12 * localIgnition
            : isLit ? 0.92 + Math.sin(t * 3.2 + idx) * 0.045
            : isHovered ? 1 + Math.sin(t * 9 + idx) * 0.05
            : isActive ? 1 : 0.88;
        }

        // Gentle asynchronous twinkle keeps the festive bulbs lively without flashing harshly.
        pulse?.fairyBulbs?.forEach(({ bulb, glow, phase }, bulbIndex) => {
          const twinkle = 0.72 + (Math.sin(t * 2.15 + phase) + 1) * 0.14;
          const activationBoost = isIgniting ? 0.22 : isHovered || isLit || isActive ? 0.12 : 0;
          const brightness = Math.min(1, twinkle + activationBoost);
          bulb.material.opacity = dimmed ? 0.22 : brightness;
          glow.material.opacity = dimmed ? 0.12 : 0.28 + brightness * (isIgniting ? 0.48 : 0.34);
          const size = 0.92 + brightness * 0.22;
          bulb.scale.setScalar(size);
          glow.scale.setScalar(0.95 + brightness * 0.55);
        });

        // Hover activation sequence: orbital halo, travelling nodes and expanding ripples.
        if (pulse?.haloGroup) {
          const targetHaloScale = isIgniting ? 1.22 : isHovered ? 1.08 : 0.94;
          const currentHaloScale = pulse.haloGroup.scale.x;
          pulse.haloGroup.scale.setScalar(currentHaloScale + (targetHaloScale - currentHaloScale) * (isIgniting ? 0.2 : 0.12));
          pulse.haloGroup.rotation.z = isIgniting
            ? Math.sin(t * 2.4 + idx) * 0.16
            : isHovered ? Math.sin(t * 1.2 + idx) * 0.11
            : Math.sin(t * 0.2 + idx) * 0.018;

          if (pulse.haloOuter?.material) {
            pulse.haloOuter.material.opacity = dimmed ? 0.025 : isIgniting
              ? 0.72 + localIgnition * 0.25
              : isHovered ? 0.82 + Math.sin(t * 6 + idx) * 0.12 : 0.12;
            pulse.haloOuter.rotation.z = t * (isIgniting ? 0.72 : isHovered ? 0.38 : 0.045);
          }
          if (pulse.haloInner?.material) {
            pulse.haloInner.material.opacity = dimmed ? 0.02 : isIgniting ? 0.5 + localIgnition * 0.28 : isHovered ? 0.48 : 0.08;
            pulse.haloInner.rotation.z = Math.PI / 2.8 - t * (isIgniting ? 0.92 : isHovered ? 0.62 : 0.025);
          }

          pulse.orbitDots?.forEach((dot, dotIndex) => {
            const angle = t * (isIgniting ? 2.6 : isHovered ? 1.8 : 0.32) + (dotIndex / 4) * Math.PI * 2 + idx * 0.4;
            dot.position.set(Math.cos(angle) * 2.45, Math.sin(angle) * 0.68, -0.02);
            const dotScale = isIgniting
              ? 1.25 + localIgnition * 1.1 + Math.sin(t * 18 + dotIndex) * 0.12
              : isHovered ? 1.5 + Math.sin(t * 8 + dotIndex) * 0.35 : 0.7;
            dot.scale.setScalar(dotScale);
            dot.material.opacity = dimmed ? 0.015 : isIgniting ? 0.9 + localIgnition * 0.1 : isHovered ? 0.95 : 0.08;
          });

          pulse.rippleRings?.forEach((ripple, rippleIndex) => {
            const phase = (t * (isIgniting ? 1.15 : 0.72) + rippleIndex * 0.5 + idx * 0.07) % 1;
            const expansion = isIgniting ? 1 + phase * 0.72 : isHovered ? 1 + phase * 0.42 : 0.88;
            ripple.scale.set(2.32 * expansion, 0.68 * expansion, 1);
            ripple.material.opacity = dimmed ? 0 : isIgniting
              ? (1 - phase) * (0.55 + localIgnition * 0.28)
              : isHovered ? (1 - phase) * 0.58 : 0;
          });
        }

        if (pulse?.line?.geometry) {
          const posAttr = pulse.line.geometry.attributes.position;
          const amp = isIgniting ? 0.09 : isHovered ? 0.065 : isActive ? 0.022 : 0.008;
          const speed = isIgniting ? 32 : isHovered ? 23 : isActive ? 10 : 5;
          for (let i = 0; i < posAttr.count; i++) {
            const bp = pulse.basePts[i];
            const jitter = Math.sin(t * speed + i * 1.55 + idx) * amp;
            posAttr.setXYZ(i, bp.x + jitter * 0.25, bp.y + jitter, bp.z);
          }
          posAttr.needsUpdate = true;
          pulse.line.material.opacity = dimmed ? 0.12 : isHovered ? 1 : isActive ? 0.84 : 0.58;
        }

        // A soft white glint travels across the enamel face while the pointer is over it.
        if (pulse?.shine) {
          pulse.shine.visible = isHovered || isActive || isIgniting;
          if (isIgniting) {
            const sweep = Math.min(1, ignitionAge / 0.72);
            pulse.shine.position.x = -2.7 + sweep * 5.4;
            pulse.shine.material.opacity = (ignitionAge < 0.72 ? 1 : Math.max(0, 1 - (ignitionAge - 0.72) * 1.8)) * 0.98;
          } else if (isHovered || isActive) {
            const sweep = (t * (isActive ? 0.72 : 1.05) + idx * 0.13) % 1;
            pulse.shine.position.x = -2.7 + sweep * 5.4;
            pulse.shine.material.opacity = isActive ? 0.92 : 0.92;
          } else {
            pulse.shine.material.opacity = 0;
            pulse.shine.position.x = -2.45;
          }
        }

        if (pulse?.spark && pulse?.basePts?.length) {
          const totalPts = pulse.basePts.length;
          const travel = ((t * (isHovered ? 22 : isActive ? 14 : 7) + idx * 9) % totalPts);
          const i0 = Math.floor(travel) % totalPts;
          const i1 = (i0 + 1) % totalPts;
          const frac = travel - Math.floor(travel);
          const p0 = pulse.basePts[i0];
          const p1 = pulse.basePts[i1];
          pulse.spark.position.set(
            p0.x + (p1.x - p0.x) * frac,
            p0.y + (p1.y - p0.y) * frac,
            p0.z + 0.015
          );
          const sparkScale = isIgniting
            ? 2.8 + Math.sin(t * 24) * 0.65
            : isHovered ? 2.45 + Math.sin(t * 13) * 0.22
            : isActive ? 1.3 : 0.9;
          pulse.spark.scale.setScalar(dimmed ? 0.38 : sparkScale);
          if (isIgniting && pulse.spark.material?.color) {
            pulse.spark.material.color.set('#ffffff');
          } else if (pulse.spark.material?.color && pulse?.palette?.glow) {
            pulse.spark.material.color.set(pulse.palette.glow);
          }
        }
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      stopRotationSound();
      renderer.domElement.removeEventListener('click', onClick);
      renderer.domElement.removeEventListener('dblclick', onResetView);
      renderer.domElement.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, [threeReady]);

  return (
    <div className="relative h-full w-full overflow-hidden">
      {!activeWorkspace && (
        <div aria-hidden="true" className="clarivo-hero-watermark pointer-events-none absolute inset-0 z-0">
          <div className="clarivo-hero-watermark-inner">
            <div className="clarivo-hero-watermark-kicker clarivo-mono">
              {projectName} · 8 INTERACTIVE WORKSPACES
            </div>
            <div className="clarivo-hero-watermark-title clarivo-display uppercase">
              <span>Read the</span>
              <span className="clarivo-hero-watermark-accent">Signs</span>
            </div>
          </div>
          <div className="clarivo-hero-watermark-orbit clarivo-hero-watermark-orbit-one" />
          <div className="clarivo-hero-watermark-orbit clarivo-hero-watermark-orbit-two" />
        </div>
      )}

      <div ref={containerRef} className="relative z-[1] h-full w-full" />

      {!activeWorkspace && hoverInfo && (
        <HoverTooltip ref={hoverPillRef} module={hoverInfo} status={moduleStatuses[hoverInfo.id]} />
      )}
    </div>
  );
}

