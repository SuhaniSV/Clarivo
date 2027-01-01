import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const ATMOSPHERE_PALETTES = {
  cyanGold: {
    label: 'Cyan / Champagne',
    ribbonColors: ['#31DFF4', '#D8B878', '#4A78C9'],
    star: '#E9F5FF',
    pulse: '#E8C77D',
    glowA: 'rgba(30, 191, 224, 0.18)',
    glowB: 'rgba(205, 166, 94, 0.12)',
  },
  emeraldNeon: {
    label: 'Emerald Neon',
    ribbonColors: ['#39F5B2', '#C2F77D', '#54C9D7'],
    star: '#E5FFF5',
    pulse: '#B8F08E',
    glowA: 'rgba(35, 220, 145, 0.17)',
    glowB: 'rgba(182, 229, 113, 0.1)',
  },
  violetPulse: {
    label: 'Violet Pulse',
    ribbonColors: ['#A98BFF', '#F0A7E8', '#79B5FF'],
    star: '#F3ECFF',
    pulse: '#D6B4FF',
    glowA: 'rgba(130, 93, 230, 0.18)',
    glowB: 'rgba(219, 133, 213, 0.11)',
  },
};

class BackgroundCanvasBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.warn('Clarivo atmosphere WebGL fallback:', error);
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

const STAR_VERTEX = `
  attribute float aSize;
  attribute float aPhase;
  uniform float uTime;
  varying float vTwinkle;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float shimmer = 0.34 + 0.66 * (0.5 + 0.5 * sin(uTime * 1.15 + aPhase));
    vTwinkle = shimmer;
    gl_PointSize = aSize * shimmer * (78.0 / max(1.0, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const STAR_FRAGMENT = `
  uniform vec3 uColor;
  varying float vTwinkle;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    float core = 1.0 - smoothstep(0.0, 0.18, d);
    float halo = 1.0 - smoothstep(0.04, 0.5, d);
    float alpha = (core * 0.76 + halo * 0.26) * vTwinkle;
    if (alpha < 0.012) discard;
    gl_FragColor = vec4(uColor, alpha * 0.72);
  }
`;

function createStarField() {
  const count = 560;
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 68;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 34;
    positions[i * 3 + 2] = -4 - Math.random() * 22;
    sizes[i] = 0.75 + Math.random() * 1.8;
    phases[i] = Math.random() * Math.PI * 2;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  return geometry;
}

function createRibbonGeometry(index) {
  const points = [];
  const count = 150;

  for (let i = 0; i <= count; i++) {
    const u = i / count;
    const x = -34 + u * 68;
    const broadWave = Math.sin(u * Math.PI * 2.05 + index * 1.7) * (2.3 + index * 0.45);
    const fineWave = Math.sin(u * Math.PI * 5.2 + index * 0.9) * 0.68;
    const slowBend = Math.cos(u * Math.PI * 1.1 + index * 0.8) * 1.35;
    const y = broadWave + fineWave + slowBend + (index - 1) * 3.4;
    const z = -5.5 - index * 2.25;
    points.push(new THREE.Vector3(x, y, z));
  }

  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.TubeGeometry(curve, 260, index === 1 ? 0.022 : 0.015, 5, false);
}

function AtmosphereScene({ palette, pointerRef, pulseRef }) {
  const groupRef = useRef(null);
  const starMaterial = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(palette.star) },
    },
    vertexShader: STAR_VERTEX,
    fragmentShader: STAR_FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }), []);
  const starGeometry = useMemo(() => createStarField(), []);
  const ribbonGeometries = useMemo(() => [0, 1, 2].map(createRibbonGeometry), []);
  const pulseGeometry = useMemo(() => new THREE.TorusGeometry(0.72, 0.018, 8, 96), []);
  const pulseMaterial = useRef(null);
  const pulseMesh = useRef(null);

  useEffect(() => {
    starMaterial.uniforms.uColor.value.set(palette.star);
    if (pulseMaterial.current) pulseMaterial.current.color.set(palette.pulse);
  }, [palette, starMaterial]);

  const ribbonRefs = useRef([]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    ribbonRefs.current.forEach((ribbon, index) => {
      if (!ribbon) return;
      ribbon.position.y = Math.sin(t * (0.12 + index * 0.018) + index * 1.7) * 0.42;
      ribbon.rotation.y = Math.sin(t * 0.1 + index) * 0.035;
      ribbon.rotation.z = Math.sin(t * 0.08 + index * 1.4) * 0.009;
    });
    const group = groupRef.current;
    if (group) {
      const pointer = pointerRef.current;
      group.position.x += (pointer.x * 0.52 - group.position.x) * 0.018;
      group.position.y += (pointer.y * 0.34 - group.position.y) * 0.018;
      group.rotation.z = Math.sin(t * 0.075) * 0.012;
      group.rotation.y = Math.sin(t * 0.09) * 0.022;
    }

    starMaterial.uniforms.uTime.value = t;

    const ring = pulseMesh.current;
    const pulse = pulseRef.current;
    if (ring && pulseMaterial.current) {
      if (pulse.pending) {
      pulse.startedAt = t;
      pulse.pending = false;
    }
    const age = t - pulse.startedAt;
      if (age >= 0 && age < 1.35) {
        ring.visible = true;
        ring.position.set(pulse.x, pulse.y, 1.8);
        ring.scale.setScalar(0.22 + age * 2.15);
        pulseMaterial.current.opacity = (1 - age / 1.35) * 0.42;
        ring.rotation.z = age * 0.18;
      } else {
        ring.visible = false;
        pulseMaterial.current.opacity = 0;
      }
    }
  });

  return (
    <group ref={groupRef}>
      <points geometry={starGeometry} frustumCulled={false}>
        <primitive object={starMaterial} attach="material" />
      </points>

      {ribbonGeometries.map((geometry, index) => (
        <mesh
          key={index}
          ref={(node) => { ribbonRefs.current[index] = node; }}
          geometry={geometry}
          position={[0, 0, 0]}
          rotation={[0, 0, (index - 1) * 0.012]}
        >
          <meshBasicMaterial
            color={palette.ribbonColors[index]}
            transparent
            opacity={index === 1 ? 0.3 : 0.22}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}

      <mesh ref={pulseMesh} geometry={pulseGeometry} visible={false}>
        <meshBasicMaterial
          ref={pulseMaterial}
          color={palette.pulse}
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

export default function AnimatedBackground({ paletteId = 'cyanGold' }) {
  const pointerRef = useRef({ x: 0, y: 0 });
  const pulseRef = useRef({ x: 0, y: 0, startedAt: -100 });
  const palette = ATMOSPHERE_PALETTES[paletteId] || ATMOSPHERE_PALETTES.cyanGold;

  useEffect(() => {
    const onPointerMove = (event) => {
      pointerRef.current.x = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointerRef.current.y = 1 - (event.clientY / Math.max(1, window.innerHeight)) * 2;
    };
    const onPointerDown = (event) => {
      const width = Math.max(1, window.innerWidth);
      const height = Math.max(1, window.innerHeight);
      pulseRef.current.x = ((event.clientX / width) - 0.5) * (width / 32);
      pulseRef.current.y = (0.5 - (event.clientY / height)) * (height / 32);
      pulseRef.current.startedAt = -100;
      pulseRef.current.pending = true;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  // R3F clock is local to the scene; bridge the global click timestamp into it without recreating geometry.
  const pulseBridge = useMemo(() => ({
    get current() {
      return pulseRef.current;
    },
    set current(value) {
      pulseRef.current = value;
    },
  }), []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      style={{
        background: `radial-gradient(ellipse at 22% 24%, ${palette.glowA}, transparent 48%), radial-gradient(ellipse at 78% 76%, ${palette.glowB}, transparent 42%), linear-gradient(128deg, #04060c 0%, #070b14 48%, #0a1020 100%)`,
      }}
    >
      <div
        className="absolute -inset-[12%] opacity-35 blur-3xl"
        style={{
          background: `radial-gradient(ellipse at 50% 48%, ${palette.glowA}, transparent 54%)`,
          animation: 'clarivoAtmosphereBreathe 18s ease-in-out infinite alternate',
        }}
      />
      <img
        src="/clarivo-animated-atmosphere.svg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 z-[1] h-full w-full object-cover pointer-events-none select-none"
        style={{ opacity: 0.82, mixBlendMode: 'screen' }}
      />

      {/* Balanced animated edge architecture fills the side margins without crossing the signpost. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1920 1080"
        preserveAspectRatio="none"
        className="absolute inset-0 z-[2] h-full w-full pointer-events-none select-none"
        style={{ opacity: 0.88, mixBlendMode: 'screen' }}
      >
        <defs>
          <linearGradient id="clarivoEdgeCyan" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#28e2ef" stopOpacity="0" />
            <stop offset=".45" stopColor="#28e2ef" stopOpacity=".72" />
            <stop offset="1" stopColor="#28e2ef" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="clarivoEdgeGold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#f0c979" stopOpacity="0" />
            <stop offset=".5" stopColor="#f0c979" stopOpacity=".78" />
            <stop offset="1" stopColor="#f0c979" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="clarivoEdgeHalo">
            <stop offset="0" stopColor="#25dce9" stopOpacity=".16" />
            <stop offset="1" stopColor="#25dce9" stopOpacity="0" />
          </radialGradient>
          <filter id="clarivoEdgeGlow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        <g fill="none" strokeLinecap="round">
          <g className="clarivo-edge-left">
            <ellipse cx="235" cy="540" rx="172" ry="232" stroke="#23d4e3" strokeOpacity=".16" strokeWidth="1.2" />
            <ellipse cx="235" cy="540" rx="136" ry="188" stroke="#e6bd70" strokeOpacity=".16" strokeWidth="1" strokeDasharray="3 12">
              <animateTransform attributeName="transform" type="rotate" from="0 235 540" to="360 235 540" dur="68s" repeatCount="indefinite" />
            </ellipse>
            <ellipse cx="235" cy="540" rx="102" ry="142" stroke="#27d9e8" strokeOpacity=".12" strokeWidth="1.2" />
            <path d="M38 235 C145 177 310 184 456 270 S510 430 446 500" stroke="url(#clarivoEdgeCyan)" strokeWidth="2.2" strokeDasharray="5 11">
              <animate attributeName="stroke-dashoffset" values="0;-160" dur="12s" repeatCount="indefinite" />
            </path>
            <path d="M20 825 C155 748 300 756 455 840" stroke="url(#clarivoEdgeGold)" strokeWidth="2.4" strokeDasharray="3 10">
              <animate attributeName="stroke-dashoffset" values="0;130" dur="10s" repeatCount="indefinite" />
            </path>
            <path d="M104 105 L104 955 M139 130 L139 930 M331 138 L331 940" stroke="#25d9e8" strokeOpacity=".13" strokeWidth="1" strokeDasharray="2 13" />
            <path d="M65 380 H410 M42 390 H278 M78 720 H418 M95 731 H320" stroke="#2bd8e7" strokeOpacity=".17" strokeWidth="1" />
            <circle cx="235" cy="540" r="176" fill="url(#clarivoEdgeHalo)" stroke="none">
              <animate attributeName="opacity" values=".25;.65;.25" dur="7s" repeatCount="indefinite" />
            </circle>
            <g filter="url(#clarivoEdgeGlow)">
              <circle cx="104" cy="235" r="4" fill="#4de7ee"><animate attributeName="opacity" values=".25;1;.25" dur="3.8s" repeatCount="indefinite" /></circle>
              <circle cx="410" cy="390" r="3" fill="#f2cc80"><animate attributeName="opacity" values=".2;1;.2" dur="4.6s" repeatCount="indefinite" /></circle>
              <circle cx="139" cy="850" r="3.5" fill="#41e2ec"><animate attributeName="opacity" values=".2;1;.2" dur="5.1s" repeatCount="indefinite" /></circle>
              <circle cx="430" cy="810" r="3" fill="#e9c47b"><animate attributeName="opacity" values=".15;.9;.15" dur="4.3s" repeatCount="indefinite" /></circle>
            </g>
            <g fill="#8cecf1">
              <circle cx="185" cy="265" r="2"><animate attributeName="cy" values="265;288;265" dur="8s" repeatCount="indefinite" /><animate attributeName="opacity" values=".2;.9;.2" dur="8s" repeatCount="indefinite" /></circle>
              <circle cx="350" cy="700" r="2"><animate attributeName="cy" values="700;674;700" dur="9s" repeatCount="indefinite" /><animate attributeName="opacity" values=".15;.85;.15" dur="9s" repeatCount="indefinite" /></circle>
              <circle cx="72" cy="600" r="1.8"><animate attributeName="cx" values="72;91;72" dur="7s" repeatCount="indefinite" /></circle>
            </g>
          </g>

          <g transform="translate(1920 0) scale(-1 1)">
            <g className="clarivo-edge-right">
              <ellipse cx="235" cy="540" rx="172" ry="232" stroke="#23d4e3" strokeOpacity=".16" strokeWidth="1.2" />
              <ellipse cx="235" cy="540" rx="136" ry="188" stroke="#e6bd70" strokeOpacity=".16" strokeWidth="1" strokeDasharray="3 12">
                <animateTransform attributeName="transform" type="rotate" from="360 235 540" to="0 235 540" dur="74s" repeatCount="indefinite" />
              </ellipse>
              <ellipse cx="235" cy="540" rx="102" ry="142" stroke="#27d9e8" strokeOpacity=".12" strokeWidth="1.2" />
              <path d="M38 235 C145 177 310 184 456 270 S510 430 446 500" stroke="url(#clarivoEdgeCyan)" strokeWidth="2.2" strokeDasharray="5 11">
                <animate attributeName="stroke-dashoffset" values="-160;0" dur="13s" repeatCount="indefinite" />
              </path>
              <path d="M20 825 C155 748 300 756 455 840" stroke="url(#clarivoEdgeGold)" strokeWidth="2.4" strokeDasharray="3 10">
                <animate attributeName="stroke-dashoffset" values="130;0" dur="11s" repeatCount="indefinite" />
              </path>
              <path d="M104 105 L104 955 M139 130 L139 930 M331 138 L331 940" stroke="#25d9e8" strokeOpacity=".13" strokeWidth="1" strokeDasharray="2 13" />
              <path d="M65 380 H410 M42 390 H278 M78 720 H418 M95 731 H320" stroke="#2bd8e7" strokeOpacity=".17" strokeWidth="1" />
              <circle cx="235" cy="540" r="176" fill="url(#clarivoEdgeHalo)" stroke="none">
                <animate attributeName="opacity" values=".25;.65;.25" dur="7.6s" repeatCount="indefinite" />
              </circle>
              <g filter="url(#clarivoEdgeGlow)">
                <circle cx="104" cy="235" r="4" fill="#4de7ee"><animate attributeName="opacity" values=".25;1;.25" dur="4.2s" repeatCount="indefinite" /></circle>
                <circle cx="410" cy="390" r="3" fill="#f2cc80"><animate attributeName="opacity" values=".2;1;.2" dur="4.9s" repeatCount="indefinite" /></circle>
                <circle cx="139" cy="850" r="3.5" fill="#41e2ec"><animate attributeName="opacity" values=".2;1;.2" dur="5.5s" repeatCount="indefinite" /></circle>
                <circle cx="430" cy="810" r="3" fill="#e9c47b"><animate attributeName="opacity" values=".15;.9;.15" dur="4.7s" repeatCount="indefinite" /></circle>
              </g>
              <g fill="#8cecf1">
                <circle cx="185" cy="265" r="2"><animate attributeName="cy" values="265;288;265" dur="8.5s" repeatCount="indefinite" /><animate attributeName="opacity" values=".2;.9;.2" dur="8.5s" repeatCount="indefinite" /></circle>
                <circle cx="350" cy="700" r="2"><animate attributeName="cy" values="700;674;700" dur="9.5s" repeatCount="indefinite" /><animate attributeName="opacity" values=".15;.85;.15" dur="9.5s" repeatCount="indefinite" /></circle>
                <circle cx="72" cy="600" r="1.8"><animate attributeName="cx" values="72;91;72" dur="7.5s" repeatCount="indefinite" /></circle>
              </g>
            </g>
          </g>
        </g>
      </svg>
      <BackgroundCanvasBoundary>
        <Canvas
          className="absolute inset-0 z-[2]"
          style={{ pointerEvents: 'none', opacity: 0.28 }}
          camera={{ position: [0, 0, 30], fov: 58, near: 0.1, far: 100 }}
          dpr={[1, 1.15]}
          gl={{ alpha: true, antialias: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: false }}
          fallback={<div className="absolute inset-0" aria-hidden="true" />}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
            gl.outputColorSpace = THREE.SRGBColorSpace;
          }}
        >
          <AtmosphereScene palette={palette} pointerRef={pointerRef} pulseRef={pulseBridge} />
        </Canvas>
      </BackgroundCanvasBoundary>
    </div>
  );
}
