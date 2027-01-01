import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { modules } from "../data/modules.js";

gsap.registerPlugin(ScrollTrigger);

function makeStreetTexture(module, options = {}) {
  const {
    background = module.boardBackground || "#101719",
    trim = module.accent,
    subtitle = module.short,
    lightText = module.lightText || false,
    style = module.boardStyle || "metal"
  } = options;
  const canvas = document.createElement("canvas");
  canvas.width = 1500;
  canvas.height = 340;
  const ctx = canvas.getContext("2d");
  const textColor = lightText ? "#201a16" : "#f8f3e9";
  const mutedColor = lightText ? "rgba(40,29,21,.76)" : "rgba(247,242,232,.78)";
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, background);
  gradient.addColorStop(1, lightText ? "#c99e70" : "#071016");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (style === "grid") {
    ctx.strokeStyle = "rgba(105,232,224,.12)";
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 42) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 42) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    }
  }
  if (style === "paper") {
    ctx.fillStyle = "rgba(255,248,225,.18)";
    for (let i = 0; i < 90; i += 1) {
      const x = (i * 137) % canvas.width;
      const y = (i * 71) % canvas.height;
      ctx.fillRect(x, y, 3, 2);
    }
  }
  if (style === "vine") {
    ctx.strokeStyle = "rgba(181,206,115,.62)";
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(16, 25); ctx.bezierCurveTo(170, -20, 170, 360, 355, 305); ctx.stroke();
    for (let i = 0; i < 12; i += 1) {
      const x = 24 + i * 28;
      const y = 27 + Math.sin(i * 0.75) * 34;
      ctx.fillStyle = i % 2 ? "#a3bd54" : "#779c42";
      ctx.beginPath(); ctx.ellipse(x, y, 22, 10, -0.55, 0, Math.PI * 2); ctx.fill();
    }
  }

  ctx.strokeStyle = lightText ? "rgba(99,62,39,.75)" : "rgba(255,255,255,.48)";
  ctx.lineWidth = 4;
  ctx.strokeRect(15, 14, canvas.width - 30, canvas.height - 28);
  ctx.strokeStyle = trim;
  ctx.lineWidth = 8;
  ctx.globalAlpha = 0.9;
  ctx.strokeRect(26, 25, canvas.width - 52, canvas.height - 50);
  ctx.globalAlpha = 1;

  ctx.fillStyle = lightText ? "rgba(70,43,28,.10)" : "rgba(0,0,0,.28)";
  ctx.beginPath(); ctx.arc(165, 170, 106, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = trim; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(165, 170, 92, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = trim;
  ctx.font = "700 122px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(module.icon || "✦", 165, 166);

  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = trim;
  ctx.font = "700 38px monospace";
  ctx.fillText(module.number, 315, 75);

  ctx.fillStyle = textColor;
  let titleSize = 102;
  ctx.font = "800 " + titleSize + "px Arial, sans-serif";
  while (ctx.measureText(module.title.toUpperCase()).width > 1085 && titleSize > 58) {
    titleSize -= 4;
    ctx.font = "800 " + titleSize + "px Arial, sans-serif";
  }
  ctx.fillText(module.title.toUpperCase(), 315, 165, 1080);
  ctx.fillStyle = mutedColor;
  ctx.font = "500 34px Arial, sans-serif";
  ctx.fillText(subtitle, 320, 267, 1060);

  if (style === "seal") {
    ctx.strokeStyle = trim; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(1370, 170, 92, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = trim; ctx.font = "700 74px Georgia"; ctx.textAlign = "center";
    ctx.fillText("✓", 1370, 170);
  }
  if (style === "neon") {
    ctx.strokeStyle = trim; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(1370, 170, 68, 0.3, Math.PI * 1.8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1370, 82); ctx.lineTo(1405, 112); ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function lerpAngle(current, target, alpha) {
  const delta = THREE.MathUtils.euclideanModulo(target - current + Math.PI, Math.PI * 2) - Math.PI;
  return current + delta * alpha;
}

function makeDirectionalShape(width, height, direction, shapeType = "arrow") {
  const shape = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const tip = Math.min(0.58, width * 0.14);

  if (shapeType === "cut") {
    shape.moveTo(-hw + 0.22, -hh);
    shape.lineTo(hw - 0.22, -hh);
    shape.lineTo(hw, -hh + 0.22);
    shape.lineTo(hw, hh - 0.22);
    shape.lineTo(hw - 0.22, hh);
    shape.lineTo(-hw + 0.22, hh);
    shape.lineTo(-hw, hh - 0.22);
    shape.lineTo(-hw, -hh + 0.22);
  } else if (shapeType === "parchment") {
    shape.moveTo(-hw + 0.18, -hh);
    shape.quadraticCurveTo(-hw - 0.10, -hh * 0.72, -hw + 0.10, 0);
    shape.quadraticCurveTo(-hw - 0.10, hh * 0.72, -hw + 0.18, hh);
    shape.lineTo(hw - 0.18, hh);
    shape.quadraticCurveTo(hw + 0.10, hh * 0.72, hw - 0.10, 0);
    shape.quadraticCurveTo(hw + 0.10, -hh * 0.72, hw - 0.18, -hh);
  } else if (shapeType === "notch") {
    shape.moveTo(-hw, -hh);
    shape.lineTo(hw - 0.34, -hh);
    shape.lineTo(hw, 0);
    shape.lineTo(hw - 0.34, hh);
    shape.lineTo(-hw, hh);
    shape.lineTo(-hw + 0.20, 0);
  } else if (shapeType === "bar") {
    shape.moveTo(-hw, -hh);
    shape.lineTo(hw, -hh);
    shape.lineTo(hw, hh);
    shape.lineTo(-hw, hh);
  } else if (direction > 0) {
    shape.moveTo(-hw, -hh);
    shape.lineTo(hw - tip, -hh);
    shape.lineTo(hw, 0);
    shape.lineTo(hw - tip, hh);
    shape.lineTo(-hw, hh);
  } else {
    shape.moveTo(-hw + tip, -hh);
    shape.lineTo(hw, -hh);
    shape.lineTo(hw, hh);
    shape.lineTo(-hw + tip, hh);
    shape.lineTo(-hw, 0);
  }
  shape.closePath();
  return shape;
}

function rodBetween(parent, start, end, material, radius = 0.035) {
  const delta = new THREE.Vector3().subVectors(end, start);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, delta.length(), 10), material);
  rod.position.copy(start).add(end).multiplyScalar(0.5);
  rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
  parent.add(rod);
  return rod;
}

function makeFrameMaterial(color = 0x9b7448) {
  return new THREE.MeshStandardMaterial({
    color,
    metalness: 0.92,
    roughness: 0.22,
    emissive: color,
    emissiveIntensity: 0.12
  });
}

function createStreetSign(parent, module, config, interactiveBoards) {
  const {
    y, direction, width, height, rotation = 0, z = 0.28,
    background = "#101719", trim = module.accent, shape = "arrow"
  } = config;

  const group = new THREE.Group();
  const x = direction * (width / 2 + 0.18);
  group.position.set(x, y, z);
  group.rotation.z = rotation;
  group.rotation.y = direction > 0 ? -0.055 : 0.055;

  const accent = new THREE.Color(trim);
  const casing = new THREE.MeshStandardMaterial({
    color: 0x11191a,
    metalness: 0.78,
    roughness: 0.34,
    emissive: accent,
    emissiveIntensity: 0.07,
    side: THREE.DoubleSide
  });
  const rim = makeFrameMaterial(0x867456);
  rim.side = THREE.DoubleSide;

  const geometry = new THREE.ExtrudeGeometry(makeDirectionalShape(width, height, direction, shape), {
    depth: 0.2,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.07,
    bevelThickness: 0.055,
    curveSegments: 8
  });
  geometry.computeVertexNormals();
  const plate = new THREE.Mesh(geometry, [casing, rim]);
  group.add(plate);

  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 0.88, height * 0.76),
    new THREE.MeshBasicMaterial({
      map: makeStreetTexture(module, { background, trim, lightText: config.lightText, style: config.textureStyle }),
      side: THREE.DoubleSide,
      toneMapped: false
    })
  );
  face.position.set(0, 0, 0.29);
  face.renderOrder = 4;
  group.add(face);

  const edge = new THREE.LineSegments(
    new THREE.EdgesGeometry(geometry, 22),
    new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.82 })
  );
  edge.position.z = 0.22;
  group.add(edge);

  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 1.2, height * 1.8),
    new THREE.MeshBasicMaterial({
      color: accent,
      transparent: true,
      opacity: 0.035,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );
  glow.position.z = -0.08;
  group.add(glow);

  const armMaterial = new THREE.MeshStandardMaterial({
    color: 0x6e7776,
    metalness: 0.92,
    roughness: 0.25,
    emissive: accent,
    emissiveIntensity: 0.08
  });
  const start = new THREE.Vector3(0, y, z - 0.04);
  const end = new THREE.Vector3(direction * (Math.max(0.08, width / 2 - 0.11)), y, z - 0.04);
  rodBetween(parent, start, end, armMaterial, 0.042);

  const bracket = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, height * 0.48, 0.18),
    armMaterial
  );
  bracket.position.set(direction * 0.13, y, z - 0.08);
  parent.add(bracket);

  const swivelMaterial = new THREE.MeshStandardMaterial({
    color: 0x87918a,
    metalness: 0.96,
    roughness: 0.2,
    emissive: accent,
    emissiveIntensity: 0.12
  });
  const swivel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.12, 24),
    swivelMaterial
  );
  swivel.position.set(-direction * (width * 0.43), 0, -0.12);
  group.add(swivel);
  [-1, 1].forEach((side) => {
    const bolt = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xe4c18a, metalness: 0.94, roughness: 0.18 })
    );
    bolt.position.set(-direction * (width * 0.43), side * height * 0.28, 0.31);
    group.add(bolt);
  });

  const screw = new THREE.Mesh(
    new THREE.SphereGeometry(0.052, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0xe4c18a, metalness: 0.9, roughness: 0.19 })
  );
  screw.position.set(-direction * (width * 0.39), -height * 0.31, 0.31);
  group.add(screw);

  group.userData.moduleId = module.id;
  group.userData.baseZ = z;
  group.userData.baseRotationY = group.rotation.y;
  group.userData.direction = direction;
  group.userData.glow = glow;
  group.userData.edgeMaterial = edge.material;
  group.userData.bodyMaterial = casing;
  group.userData.module = module;
  interactiveBoards.push(group);
  parent.add(group);
  return group;
}

function makeBriefArtworkTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1500;
  canvas.height = 920;
  const ctx = canvas.getContext("2d");

  const bg = ctx.createLinearGradient(0, 0, 1500, 920);
  bg.addColorStop(0, "#17201f");
  bg.addColorStop(1, "#080d10");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1500, 920);

  ctx.fillStyle = "#e2bf7d";
  ctx.font = "600 29px monospace";
  ctx.fillText("CLARIVO  /  INTELLIGENCE SERIES", 92, 92);
  ctx.fillStyle = "rgba(235,230,217,.76)";
  ctx.font = "400 25px monospace";
  ctx.textAlign = "right";
  ctx.fillText("PROJECT 001  —  VERIFIED SCOPE", 1400, 92);

  ctx.textAlign = "left";
  ctx.fillStyle = "#f4f0e7";
  ctx.font = "700 92px Arial, sans-serif";
  ctx.fillText("THE PROJECT", 92, 230);
  ctx.fillText("BRIEF.", 92, 330);

  ctx.fillStyle = "#d9b975";
  ctx.font = "400 30px Arial, sans-serif";
  ctx.fillText("A clearer direction, before the first line of code.", 98, 395);

  const cards = [
    { x: 95, label: "CONFIRMED", value: "12", color: "#78d4b7" },
    { x: 540, label: "TO CLARIFY", value: "04", color: "#e5bb76" },
    { x: 985, label: "NOT SPECIFIED", value: "03", color: "#dc7779" }
  ];
  cards.forEach((card) => {
    ctx.fillStyle = "rgba(255,255,255,.055)";
    ctx.fillRect(card.x, 485, 390, 185);
    ctx.strokeStyle = card.color;
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 3;
    ctx.strokeRect(card.x, 485, 390, 185);
    ctx.globalAlpha = 1;
    ctx.fillStyle = card.color;
    ctx.font = "600 25px monospace";
    ctx.fillText(card.label, card.x + 28, 535);
    ctx.fillStyle = "#f4f0e7";
    ctx.font = "700 82px Arial, sans-serif";
    ctx.fillText(card.value, card.x + 28, 635);
  });

  ctx.fillStyle = "rgba(235,230,217,.62)";
  ctx.font = "400 24px Arial, sans-serif";
  ctx.fillText("EVIDENCE-BASED REQUIREMENTS     /     CLIENT-VERIFIED DECISIONS", 96, 770);
  ctx.strokeStyle = "rgba(226,191,125,.7)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(92, 820);
  ctx.lineTo(1405, 820);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function createFramedBrief(parent, module, interactiveBoards) {
  const group = new THREE.Group();
  group.position.set(4.55, 2.65, -1.05);
  group.rotation.set(-0.055, -0.16, -0.13);

  const width = 5.05;
  const height = 3.08;
  const depth = 0.32;
  const darkBacking = new THREE.MeshStandardMaterial({
    color: 0x0a0e10,
    metalness: 0.82,
    roughness: 0.28
  });
  const backing = new THREE.Mesh(new THREE.BoxGeometry(width + 0.2, height + 0.2, depth), darkBacking);
  group.add(backing);

  const gold = makeFrameMaterial(0xb28a51);
  const goldHighlight = makeFrameMaterial(0xe2c18b);
  const rail = 0.105;
  const railZ = depth / 2 + 0.045;
  [
    [0, height / 2, width + 0.18, rail],
    [0, -height / 2, width + 0.18, rail],
    [-width / 2, 0, rail, height],
    [width / 2, 0, rail, height]
  ].forEach(([x, y, w, h], index) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.17), index % 2 ? gold : goldHighlight);
    bar.position.set(x, y, railZ);
    group.add(bar);
  });

  const innerLine = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(width - 0.16, height - 0.16, 0.02)),
    new THREE.LineBasicMaterial({ color: 0xe7c88f, transparent: true, opacity: 0.85 })
  );
  innerLine.position.z = railZ + 0.075;
  group.add(innerLine);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.34, height - 0.34),
    new THREE.MeshBasicMaterial({
      map: makeBriefArtworkTexture(),
      toneMapped: false,
      side: THREE.DoubleSide
    })
  );
  screen.position.z = railZ + 0.025;
  screen.renderOrder = 5;
  group.add(screen);

  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(width - 0.34, height - 0.34),
    new THREE.MeshBasicMaterial({
      color: 0xc0d6c9,
      transparent: true,
      opacity: 0.035,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );
  glass.position.z = railZ + 0.035;
  group.add(glass);

  // Two suspension arms make the artwork feel mounted, rather than floating.
  const mount = new THREE.MeshStandardMaterial({ color: 0x65706d, metalness: 0.92, roughness: 0.25 });
  rodBetween(parent, new THREE.Vector3(0, 3.75, -0.22), new THREE.Vector3(2.0, 3.55, -0.22), mount, 0.045);
  rodBetween(parent, new THREE.Vector3(0, 2.25, -0.22), new THREE.Vector3(1.55, 2.15, -0.22), mount, 0.045);

  group.userData.moduleId = module.id;
  group.userData.baseZ = group.position.z;
  group.userData.baseRotationY = group.rotation.y;
  group.userData.direction = 1;
  group.userData.glow = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 1.15, height * 1.2),
    new THREE.MeshBasicMaterial({ color: 0xe3bd78, transparent: true, opacity: 0.035, depthWrite: false })
  );
  group.userData.glow.position.z = -0.25;
  group.add(group.userData.glow);
  group.userData.edgeMaterial = new THREE.LineBasicMaterial({ color: 0xe3bd78, transparent: true, opacity: 0.75 });
  group.userData.bodyMaterial = darkBacking;
  group.userData.module = module;
  interactiveBoards.push(group);
  parent.add(group);
  return group;
}

function createTrafficSignal(parent) {
  const group = new THREE.Group();
  group.position.set(-3.2, 1.65, 0.1);
  group.rotation.z = -0.045;

  const housingMat = new THREE.MeshStandardMaterial({ color: 0x171c1d, metalness: 0.72, roughness: 0.38 });
  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.92, 2.95, 0.7), housingMat);
  group.add(housing);

  const visorMat = new THREE.MeshStandardMaterial({ color: 0x0a0c0d, metalness: 0.35, roughness: 0.7 });
  const lenses = [
    { y: 0.88, color: 0xff455b, emissive: 0xc41d31 },
    { y: 0, color: 0xf1b95f, emissive: 0xb06b18 },
    { y: -0.88, color: 0x70d6b8, emissive: 0x197d66 }
  ];
  lenses.forEach((lens) => {
    const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.18, 32), visorMat);
    hood.rotation.x = Math.PI / 2;
    hood.position.set(0, lens.y, 0.42);
    group.add(hood);

    const glass = new THREE.Mesh(
      new THREE.SphereGeometry(0.275, 28, 20),
      new THREE.MeshStandardMaterial({
        color: lens.color,
        emissive: lens.emissive,
        emissiveIntensity: 1.5,
        metalness: 0.15,
        roughness: 0.16
      })
    );
    glass.position.set(0, lens.y, 0.57);
    group.add(glass);
    const light = new THREE.PointLight(lens.color, 1.7, 2.7, 2);
    light.position.set(0, lens.y, 0.9);
    group.add(light);
  });

  const border = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.02, 3.05, 0.76)),
    new THREE.LineBasicMaterial({ color: 0x8a8d83, transparent: true, opacity: 0.75 })
  );
  group.add(border);
  parent.add(group);

  const bracketMat = makeFrameMaterial(0x6d7772);
  rodBetween(parent, new THREE.Vector3(-0.02, 2.7, 0), new THREE.Vector3(-2.75, 2.2, 0), bracketMat, 0.05);
}

function createPoleStickers(parent) {
  const stickers = [
    { text: "CLARIVO", color: "#e4c68a", y: 3.85, angle: -0.22 },
    { text: "NO GUESSES", color: "#76d4ba", y: 1.95, angle: 0.19 },
    { text: "VERIFY", color: "#ee6e76", y: 0.05, angle: -0.28 },
    { text: "SCOPE / 04", color: "#d7b570", y: -1.82, angle: 0.17 },
    { text: "PIXEL PAIR", color: "#8fc5ca", y: -3.15, angle: -0.12 }
  ];
  stickers.forEach((item, index) => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 120;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = index % 2 ? "#111b1d" : "#211b19";
    ctx.fillRect(0, 0, 512, 120);
    ctx.strokeStyle = item.color;
    ctx.lineWidth = 7;
    ctx.strokeRect(5, 5, 502, 110);
    ctx.fillStyle = item.color;
    ctx.font = "700 43px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(item.text, 256, 62);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const sticker = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 0.16),
      new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide, toneMapped: false })
    );
    sticker.position.set(0.11, item.y, 0.19 + (index % 2) * 0.02);
    sticker.rotation.z = item.angle;
    parent.add(sticker);
  });
}

function createRoundBadge(parent, module, interactiveBoards) {
  const group = new THREE.Group();
  group.position.set(-2.15, -2.6, 0.3);
  group.rotation.z = 0.11;

  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 0.9, 0.18, 64),
    makeFrameMaterial(0xb08955)
  );
  rim.rotation.x = Math.PI / 2;
  group.add(rim);

  const faceCanvas = document.createElement("canvas");
  faceCanvas.width = 512;
  faceCanvas.height = 512;
  const ctx = faceCanvas.getContext("2d");
  ctx.fillStyle = "#101719";
  ctx.beginPath();
  ctx.arc(256, 256, 242, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#e2bd7e";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(256, 256, 226, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#e2bd7e";
  ctx.textAlign = "center";
  ctx.font = "700 39px Arial";
  ctx.fillText("CLARIVO", 256, 190);
  ctx.fillStyle = "#f4f0e7";
  ctx.font = "700 66px Arial";
  ctx.fillText("NO", 256, 276);
  ctx.fillText("ASSUMPTIONS", 256, 344);

  const texture = new THREE.CanvasTexture(faceCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(
    new THREE.CircleGeometry(0.82, 64),
    new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide, toneMapped: false })
  );
  face.position.z = 0.12;
  group.add(face);

  group.userData.moduleId = module.id;
  group.userData.baseZ = group.position.z;
  group.userData.baseRotationY = group.rotation.y;
  group.userData.direction = 1;
  group.userData.glow = new THREE.Mesh(
    new THREE.CircleGeometry(1.05, 64),
    new THREE.MeshBasicMaterial({ color: 0xe2bd7e, transparent: true, opacity: 0.04, depthWrite: false })
  );
  group.userData.glow.position.z = -0.06;
  group.add(group.userData.glow);
  group.userData.edgeMaterial = new THREE.LineBasicMaterial({ color: 0xe2bd7e, transparent: true, opacity: 0.8 });
  group.userData.bodyMaterial = rim.material;
  group.userData.module = module;
  interactiveBoards.push(group);
  parent.add(group);
}

function addEnvironment(parent) {
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(90, 90),
    new THREE.MeshStandardMaterial({ color: 0x101c26, metalness: 0.84, roughness: 0.2 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -4.85;
  parent.add(floor);

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(5.8, 0.013, 6, 170),
    new THREE.MeshBasicMaterial({ color: 0xffa45c, transparent: true, opacity: 0.54 })
  );
  halo.position.set(0.1, 0.2, -3.2);
  parent.add(halo);

  const grid = new THREE.GridHelper(80, 100, 0x523e35, 0x183435);
  grid.position.y = -4.82;
  grid.material.transparent = true;
  grid.material.opacity = 0.055;
  parent.add(grid);
}

function addScenicBackdrop(scene) {
  const canvas = document.createElement("canvas");
  canvas.width = 1800;
  canvas.height = 1200;
  const ctx = canvas.getContext("2d");
  const sky = ctx.createLinearGradient(0, 0, 0, 1200);
  sky.addColorStop(0, "#071522");
  sky.addColorStop(0.46, "#182b3d");
  sky.addColorStop(0.76, "#8d5864");
  sky.addColorStop(1, "#f2a06d");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1800, 1200);

  const sunGlow = ctx.createRadialGradient(1320, 850, 15, 1320, 850, 520);
  sunGlow.addColorStop(0, "rgba(255,196,130,.62)");
  sunGlow.addColorStop(0.35, "rgba(225,126,115,.24)");
  sunGlow.addColorStop(1, "rgba(225,126,115,0)");
  ctx.fillStyle = sunGlow;
  ctx.fillRect(700, 260, 1100, 940);

  const ridges = [
    { color: "#253749", points: [[0,920],[190,790],[330,860],[520,735],[720,895],[920,780],[1120,900],[1330,755],[1540,850],[1800,740]] },
    { color: "#1a2b3a", points: [[0,1020],[180,900],[350,960],[560,850],[780,1030],[990,890],[1190,990],[1420,850],[1600,950],[1800,885]] },
    { color: "#101c28", points: [[0,1120],[220,980],[420,1080],[640,950],[820,1100],[1030,970],[1270,1080],[1480,950],[1660,1060],[1800,995]] }
  ];
  ridges.forEach((ridge) => {
    ctx.beginPath();
    ctx.moveTo(0, 1200);
    ridge.points.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.lineTo(1800, 1200);
    ctx.closePath();
    ctx.fillStyle = ridge.color;
    ctx.fill();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 22),
    new THREE.MeshBasicMaterial({ map: texture, depthWrite: false, toneMapped: false })
  );
  backdrop.position.set(0, 1.6, -8.5);
  scene.add(backdrop);
}

function addInstallationBase(parent) {
  const rockMaterial = new THREE.MeshStandardMaterial({ color: 0x263039, metalness: 0.42, roughness: 0.86 });
  const rockPoints = [
    [-1.0,-4.53,0.18,0.75,0.48,0.52], [0.92,-4.57,0.2,0.92,0.52,0.65],
    [-0.2,-4.72,0.76,0.72,0.33,0.55], [1.55,-4.64,-0.1,0.62,0.38,0.5],
    [-1.62,-4.66,-0.18,0.62,0.42,0.6], [0.3,-4.7,-0.55,0.75,0.3,0.48]
  ];
  rockPoints.forEach(([x,y,z,sx,sy,sz], index) => {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 1), rockMaterial);
    rock.position.set(x,y,z);
    rock.scale.set(sx,sy,sz);
    rock.rotation.set(index * 0.19, index * 0.31, index * 0.13);
    parent.add(rock);
  });
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(5.35, 0.025, 8, 180),
    new THREE.MeshBasicMaterial({ color: 0xffb95f, transparent: true, opacity: 0.82 })
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.set(0, -4.78, 0);
  parent.add(halo);
}

function createMast(parent) {
  const metal = new THREE.MeshStandardMaterial({ color: 0x20292b, metalness: 0.95, roughness: 0.23 });
  const highlight = new THREE.MeshStandardMaterial({ color: 0x8b9690, metalness: 0.95, roughness: 0.2 });
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.16, 9.7, 24), metal);
  mast.position.y = 0.05;
  parent.add(mast);

  const stripe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 9.45, 8),
    new THREE.MeshBasicMaterial({ color: 0xb7a178 })
  );
  stripe.position.set(0.085, 0.05, 0.12);
  parent.add(stripe);

  for (let i = 0; i < 14; i += 1) {
    const y = -4.45 + i * 0.69;
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.12, i % 2 ? 0.025 : 0.016, 8, 30),
      i % 2 ? highlight : makeFrameMaterial(0x735d43)
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, y, 0);
    parent.add(collar);
  }

  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 20, 20),
    new THREE.MeshStandardMaterial({ color: 0xa7b1a9, metalness: 0.92, roughness: 0.18 })
  );
  cap.position.y = 4.95;
  parent.add(cap);

  const crown = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.33, 0.16, 32),
    makeFrameMaterial(0xe9bd78)
  );
  crown.position.y = 4.84;
  parent.add(crown);
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.17, 0.58, 20),
    new THREE.MeshStandardMaterial({ color: 0xffd69a, emissive: 0xff8c38, emissiveIntensity: 2.6, roughness: 0.22 })
  );
  flame.position.set(0, 5.28, 0);
  parent.add(flame);
  const crownLight = new THREE.PointLight(0xffa64e, 5, 5, 2);
  crownLight.position.set(0, 5.22, 0.15);
  parent.add(crownLight);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.67, 0.45, 44),
    metal
  );
  base.position.y = -4.6;
  parent.add(base);

  [-0.55, -0.37, -0.19].forEach((radius, index) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(Math.abs(radius) + 0.65, 0.026, 8, 72),
      makeFrameMaterial(index === 1 ? 0x9f7545 : 0x287d72)
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -4.35;
    parent.add(ring);
  });
}

function addHangingLamps(parent) {
  const housing = new THREE.MeshStandardMaterial({ color: 0x303735, metalness: 0.84, roughness: 0.28 });
  const bulb = new THREE.MeshStandardMaterial({
    color: 0xffd9a0,
    emissive: 0xffa952,
    emissiveIntensity: 2.2,
    metalness: 0.2,
    roughness: 0.2
  });

  [
    { x: -2.6, y: 4.65, z: -0.2, rotation: -0.2 },
    { x: 2.3, y: 4.75, z: -0.6, rotation: 0.1 },
    { x: 5.6, y: 3.5, z: -1.1, rotation: 0.2 }
  ].forEach((point) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.9, 0.09), housing);
    arm.position.set(point.x, point.y - 0.36, point.z);
    arm.rotation.z = point.rotation;
    parent.add(arm);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.42, 20, 1, true), housing);
    shade.position.set(point.x + point.rotation * 0.25, point.y - 0.76, point.z);
    shade.rotation.x = Math.PI;
    parent.add(shade);
    const light = new THREE.PointLight(0xffb96b, 4, 5, 2);
    light.position.set(point.x, point.y - 0.98, point.z + 0.1);
    parent.add(light);
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), bulb);
    glow.position.copy(light.position);
    parent.add(glow);
  });
}

function addParticles(scene) {
  const count = 360;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 24;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 13;
    positions[i * 3 + 2] = -6 + Math.random() * 10;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({ color: 0xb3c9c0, size: 0.016, transparent: true, opacity: 0.38 })
  );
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
    scene.background = new THREE.Color(0x071522);
    scene.fog = new THREE.FogExp2(0x172839, 0.006);
    addScenicBackdrop(scene);

    const camera = new THREE.PerspectiveCamera(39, 1, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance"
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.55));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.38;

    scene.add(new THREE.HemisphereLight(0xd6e2ef, 0x15151a, 1.5));
    const key = new THREE.DirectionalLight(0xffd5ac, 3.1);
    key.position.set(4, 8, 8);
    scene.add(key);

    const warmSpot = new THREE.SpotLight(0xffb56c, 85, 23, Math.PI / 5, 0.48, 1.3);
    warmSpot.position.set(5.2, 7.2, 5.5);
    warmSpot.target.position.set(1.4, 0.5, 0);
    scene.add(warmSpot, warmSpot.target);

    const redRim = new THREE.PointLight(0x9f3045, 14, 20, 2);
    redRim.position.set(-5, 1.2, -2);
    scene.add(redRim);
    const tealRim = new THREE.PointLight(0x167d78, 16, 18, 2);
    tealRim.position.set(3, -2, 4);
    scene.add(tealRim);

    const pivot = new THREE.Group();
    scene.add(pivot);
    const installation = new THREE.Group();
    pivot.add(installation);

    createMast(installation);
    addEnvironment(installation);
    addInstallationBase(installation);
    const particles = addParticles(scene);

    const boards = [];
    const signSpecs = [
      ["assessment-hub",     { y: 3.24, direction: -1, width: 4.45, height: 0.94, rotation: -0.035, z: 0.55, background: "#17362b", trim: "#f2c36d", shape: "arrow", textureStyle: "vine" }],
      ["evidence-trail",     { y: 2.76, direction:  1, width: 4.35, height: 0.92, rotation:  0.035, z: 0.7, background: "#111b26", trim: "#e9b45e", shape: "cut", textureStyle: "metal" }],
      ["requirement-map",    { y: 1.18, direction: -1, width: 4.48, height: 0.95, rotation: -0.018, z: 0.58, background: "#e8c99e", trim: "#b77a50", shape: "parchment", textureStyle: "paper", lightText: true }],
      ["revision-zone",      { y: 0.62, direction:  1, width: 4.4, height: 0.95, rotation:  0.025, z: 0.72, background: "#082b45", trim: "#55c6f5", shape: "arrow", textureStyle: "neon" }],
      ["scope-lab",          { y: -0.92, direction: -1, width: 4.48, height: 0.96, rotation: -0.025, z: 0.58, background: "#21163f", trim: "#c58af8", shape: "cut", textureStyle: "grid" }],
      ["scope-boundary",     { y: -1.42, direction:  1, width: 4.4, height: 0.94, rotation:  0.02, z: 0.72, background: "#0b3334", trim: "#5bd2c2", shape: "cut", textureStyle: "grid" }],
      ["definition-of-done", { y: -2.82, direction: -1, width: 4.48, height: 0.96, rotation: -0.025, z: 0.56, background: "#201a11", trim: "#e5b45f", shape: "arrow", textureStyle: "seal" }],
      ["approval-centre",    { y: -3.28, direction:  1, width: 4.4, height: 0.98, rotation:  0.025, z: 0.72, background: "#e8d8c2", trim: "#b77b57", shape: "parchment", textureStyle: "paper", lightText: true }]
    ];

    signSpecs.forEach(([id, config]) => {
      const module = modules.find((item) => item.id === id);
      if (module) createStreetSign(installation, module, config, boards);
    });



    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(10, 10);
    let hovered = null;
    let disposed = false;
    let frameId = 0;
    let scrollProgress = 0;
    let userOrbit = 0;
    let dragging = false;
    let dragMoved = false;
    let lastPointerX = 0;
    const clock = new THREE.Clock();

    const getCameraPaths = (mobile, aspect = 1) => {
      const distance = mobile ? 19.5 : (aspect > 1.45 ? 15.6 : 17.8);
      const cameraPoint = new THREE.Vector3(0, 0.22, distance);
      const targetPoint = new THREE.Vector3(0, 0.05, 0);
      return {
        cameraPath: new THREE.CatmullRomCurve3([cameraPoint, cameraPoint.clone(), cameraPoint.clone(), cameraPoint.clone(), cameraPoint.clone()], false, "centripetal"),
        targetPath: new THREE.CatmullRomCurve3([targetPoint, targetPoint.clone(), targetPoint.clone(), targetPoint.clone(), targetPoint.clone()], false, "centripetal")
      };
    };



    let { cameraPath, targetPath } = getCameraPaths(false);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      const mobile = width < 720;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.fov = mobile ? 52 : 42;
      camera.updateProjectionMatrix();
      ({ cameraPath, targetPath } = getCameraPaths(mobile, width / height));
      worldSafeMobileScale(pivot, mobile);
    };

    const worldSafeMobileScale = (group, mobile) => {
      group.scale.setScalar(mobile ? 0.68 : 1);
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
      const hits = raycaster.intersectObjects(boards, true);
      const nextBoard = hits.length ? findBoard(hits[0].object) : null;
      if (nextBoard !== hovered) hovered = nextBoard;
      const nextId = nextBoard?.userData.moduleId || null;
      setHoveredModuleId((current) => current === nextId ? current : nextId);
      renderer.domElement.style.cursor = hovered ? "pointer" : "grab";
    };

    const onPointerDown = (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      dragging = true;
      dragMoved = false;
      lastPointerX = event.clientX;
      renderer.domElement.style.cursor = "grabbing";
    };

    const onPointerMove = (event) => {
      if (dragging) {
        const dx = event.clientX - lastPointerX;
        if (Math.abs(dx) > 1) dragMoved = true;
        userOrbit += dx * 0.0075;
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
      if (hovered?.userData.moduleId) onSelectRef.current?.(hovered.userData.moduleId);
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
        scrub: 1.15,
        onUpdate: (self) => {
          scrollProgress = self.progress;
          onStageRef.current?.(Math.min(4, Math.floor(scrollProgress * 5)));
        }
      });
    }

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const animate = () => {
      if (disposed) return;
      frameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Rotate the installation first, then swivel every sign independently
      // so its readable face follows the camera instead of disappearing at the back.
      const autoTurn = reducedMotion || hovered || dragging ? 0 : elapsed * 0.16;
      pivot.rotation.y = userOrbit + autoTurn;

      const cameraPoint = cameraPath.getPoint(scrollProgress);
      const targetPoint = targetPath.getPoint(scrollProgress);
      camera.position.copy(cameraPoint);
      camera.lookAt(targetPoint);

      const boardWorldPosition = new THREE.Vector3();
      const toCamera = new THREE.Vector3();

      boards.forEach((board) => {
        const active = board === hovered;
        const scale = active ? 1.34 : 1;
        const depth = board.userData.baseZ + (active ? 0.72 : 0);
        const direction = board.userData.direction || 1;

        board.scale.lerp(new THREE.Vector3(scale, scale, scale), 0.15);
        board.position.z = THREE.MathUtils.lerp(board.position.z, depth, 0.15);

        // Find the camera direction in world space and compensate for the mast
        // rotation. Each sign swivels around its own vertical mounting joint.
        board.getWorldPosition(boardWorldPosition);
        toCamera.copy(camera.position).sub(boardWorldPosition);
        toCamera.y = 0;
        if (toCamera.lengthSq() > 0.0001) {
          toCamera.normalize();
          const worldYaw = Math.atan2(toCamera.x, toCamera.z);
          const localYaw = worldYaw - pivot.rotation.y + (active ? -direction * 0.025 : 0);
          board.rotation.y = lerpAngle(board.rotation.y, localYaw, 0.18);
        }

        board.userData.glow.material.opacity = THREE.MathUtils.lerp(
          board.userData.glow.material.opacity,
          active ? 0.24 : 0.035,
          0.15
        );
        board.userData.edgeMaterial.opacity = THREE.MathUtils.lerp(
          board.userData.edgeMaterial.opacity,
          active ? 1 : 0.75,
          0.15
        );
        board.userData.bodyMaterial.emissiveIntensity = THREE.MathUtils.lerp(
          board.userData.bodyMaterial.emissiveIntensity,
          active ? 0.24 : 0.07,
          0.15
        );
      });

      particles.rotation.y = elapsed * 0.0018;
      particles.position.y = Math.sin(elapsed * 0.12) * 0.035;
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
        aria-label="Clarivo street-sign installation. Scroll to move the camera, drag to rotate the installation, and each sign swivels to face the camera. Hover to inspect and click a sign."
      />
      {activeModule && (
        <aside className="hover-editor" onPointerDown={(event) => event.stopPropagation()}>
          <div className="hover-editor-topline">
            <span><i /> MODULE {activeModule.number} / CLIENT INPUT</span>
            <button type="button" onClick={() => setHoveredModuleId(null)} aria-label="Close client description editor">×</button>
          </div>
          <div className="hover-editor-title-row">
            <span className="hover-editor-icon" style={{ color: activeModule.accent }}>{activeModule.icon}</span>
            <div><h3>{activeModule.title}</h3><p>{activeModule.eyebrow}</p></div>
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
