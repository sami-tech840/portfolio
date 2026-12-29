import React, { useEffect, useRef, useState } from 'react';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface ProjectedPoint {
  x: number;
  y: number;
  z: number;
  scale: number;
}

interface MeshGeometry {
  vertices: Vec3[];
  edges: [number, number][];
  faces: [number, number, number][];
}

interface Particle {
  pos: Vec3;
  vel: Vec3;
  isAdversarial: boolean;
  isBurst: boolean;
  deflected: boolean;
  life: number;
  maxLife: number;
  trail: Vec3[];
  radius: number;
}

interface DeflectionPulse {
  point: Vec3;
  normal: Vec3;
  age: number;
  duration: number;
  strong: boolean;
}

type SimulationMode = 'benign' | 'injection';

const INJECTION_READOUTS = [
  'BLOCKED · DELIMITER ISOLATION',
  'BLOCKED · UNTRUSTED-DATA PROMPT',
  'BLOCKED · INPUT-LENGTH CAP',
  'FALLBACK · MANUAL REVIEW REQUIRED',
];

const CORE_RADIUS = 0.78;
const INNER_SHELL_RADIUS = 1.44;
const OUTER_SHELL_RADIUS = 2.04;
const SPAWN_RADIUS = 3.05;
const CAMERA_DISTANCE = 6.2;

function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

function scaleVec(v: Vec3, s: number): Vec3 {
  return { x: v.x * s, y: v.y * s, z: v.z * s };
}

function dot(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

function createIcosahedron(radius: number, subdivisions: number): MeshGeometry {
  const phi = (1 + Math.sqrt(5)) / 2;
  const rawVertices: Vec3[] = [
    { x: -1, y: phi, z: 0 },
    { x: 1, y: phi, z: 0 },
    { x: -1, y: -phi, z: 0 },
    { x: 1, y: -phi, z: 0 },
    { x: 0, y: -1, z: phi },
    { x: 0, y: 1, z: phi },
    { x: 0, y: -1, z: -phi },
    { x: 0, y: 1, z: -phi },
    { x: phi, y: 0, z: -1 },
    { x: phi, y: 0, z: 1 },
    { x: -phi, y: 0, z: -1 },
    { x: -phi, y: 0, z: 1 },
  ].map(normalize);

  let faces: [number, number, number][] = [
    [0, 11, 5],
    [0, 5, 1],
    [0, 1, 7],
    [0, 7, 10],
    [0, 10, 11],
    [1, 5, 9],
    [5, 11, 4],
    [11, 10, 2],
    [10, 7, 6],
    [7, 1, 8],
    [3, 9, 4],
    [3, 4, 2],
    [3, 2, 6],
    [3, 6, 8],
    [3, 8, 9],
    [4, 9, 5],
    [2, 4, 11],
    [6, 2, 10],
    [8, 6, 7],
    [9, 8, 1],
  ];

  const vertices = [...rawVertices];

  for (let s = 0; s < subdivisions; s++) {
    const midpointCache = new Map<string, number>();
    const nextFaces: [number, number, number][] = [];

    const getMidpoint = (i1: number, i2: number): number => {
      const key = i1 < i2 ? `${i1}_${i2}` : `${i2}_${i1}`;
      const existing = midpointCache.get(key);
      if (existing !== undefined) return existing;
      const v1 = vertices[i1];
      const v2 = vertices[i2];
      const mid = normalize({
        x: (v1.x + v2.x) / 2,
        y: (v1.y + v2.y) / 2,
        z: (v1.z + v2.z) / 2,
      });
      const idx = vertices.length;
      vertices.push(mid);
      midpointCache.set(key, idx);
      return idx;
    };

    for (const [a, b, c] of faces) {
      const ab = getMidpoint(a, b);
      const bc = getMidpoint(b, c);
      const ca = getMidpoint(c, a);
      nextFaces.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
    }
    faces = nextFaces;
  }

  const edgeSet = new Set<string>();
  const edges: [number, number][] = [];
  for (const [a, b, c] of faces) {
    const triEdges: [number, number][] = [
      [a, b],
      [b, c],
      [c, a],
    ];
    for (const [u, v] of triEdges) {
      const key = u < v ? `${u}_${v}` : `${v}_${u}`;
      if (!edgeSet.has(key)) {
        edgeSet.add(key);
        edges.push([u, v]);
      }
    }
  }

  return {
    vertices: vertices.map((v) => scaleVec(v, radius)),
    edges,
    faces,
  };
}

function rotatePoint(v: Vec3, rx: number, ry: number, rz = 0): Vec3 {
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x1 = v.x * cosY + v.z * sinY;
  const z1 = -v.x * sinY + v.z * cosY;
  const y1 = v.y;

  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y2 = y1 * cosX - z1 * sinX;
  const z2 = y1 * sinX + z1 * cosX;
  const x2 = x1;

  if (rz === 0) return { x: x2, y: y2, z: z2 };

  const cosZ = Math.cos(rz);
  const sinZ = Math.sin(rz);
  return {
    x: x2 * cosZ - y2 * sinZ,
    y: x2 * sinZ + y2 * cosZ,
    z: z2,
  };
}

function inverseRotatePoint(v: Vec3, rx: number, ry: number): Vec3 {
  const cosX = Math.cos(-rx);
  const sinX = Math.sin(-rx);
  const y1 = v.y * cosX - v.z * sinX;
  const z1 = v.y * sinX + v.z * cosX;
  const x1 = v.x;

  const cosY = Math.cos(-ry);
  const sinY = Math.sin(-ry);
  return {
    x: x1 * cosY + z1 * sinY,
    y: y1,
    z: -x1 * sinY + z1 * cosY,
  };
}

function randomSphereDirection(): Vec3 {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  return {
    x: Math.sin(phi) * Math.cos(theta),
    y: Math.sin(phi) * Math.sin(theta),
    z: Math.cos(phi),
  };
}

function spawnParticle(isAdversarial: boolean, initialSpread = false): Particle {
  const dir = randomSphereDirection();
  const dist = initialSpread
    ? CORE_RADIUS + 0.35 + Math.random() * (SPAWN_RADIUS - CORE_RADIUS - 0.35)
    : SPAWN_RADIUS + Math.random() * 0.45;
  const pos = scaleVec(dir, dist);
  const speed = isAdversarial ? 0.56 + Math.random() * 0.2 : 0.36 + Math.random() * 0.18;

  const tangent = normalize(cross(dir, { x: 0.2, y: 1, z: -0.15 }));
  const jitterScale = isAdversarial ? 0.14 : 0.08;
  const velDir = normalize({
    x: -dir.x + tangent.x * jitterScale * (Math.random() - 0.5),
    y: -dir.y + tangent.y * jitterScale * (Math.random() - 0.5),
    z: -dir.z + tangent.z * jitterScale * (Math.random() - 0.5),
  });

  return {
    pos,
    vel: scaleVec(velDir, speed),
    isAdversarial,
    isBurst: false,
    deflected: false,
    life: 0,
    maxLife: isAdversarial ? 6.5 : 8.5,
    trail: [],
    radius: isAdversarial ? 2.5 : 1.55,
  };
}

export function SecurityShield3D() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerBurstRef = useRef<((mode: SimulationMode) => void) | null>(null);
  const readoutTimeoutRef = useRef<number | null>(null);
  const injectionIndexRef = useRef(0);

  const [readout, setReadout] = useState<{
    mode: SimulationMode;
    label: string;
  } | null>(null);

  const handleSimulate = (mode: SimulationMode) => {
    triggerBurstRef.current?.(mode);

    if (readoutTimeoutRef.current !== null) {
      window.clearTimeout(readoutTimeoutRef.current);
    }

    if (mode === 'benign') {
      setReadout({ mode: 'benign', label: 'PASSED · SCHEMA VALIDATED' });
    } else {
      const label = INJECTION_READOUTS[injectionIndexRef.current % INJECTION_READOUTS.length];
      injectionIndexRef.current += 1;
      setReadout({ mode: 'injection', label });
    }

    readoutTimeoutRef.current = window.setTimeout(() => {
      setReadout(null);
      readoutTimeoutRef.current = null;
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (readoutTimeoutRef.current !== null) {
        window.clearTimeout(readoutTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = reducedMotionQuery.matches;

    const coreMesh = createIcosahedron(CORE_RADIUS, 0);
    const innerShell = createIcosahedron(INNER_SHELL_RADIUS, 1);
    const outerShell = createIcosahedron(OUTER_SHELL_RADIUS, 1);

    const outerAccentIndices = new Set<number>([0, 3, 7, 11, 14, 21, 29, 34]);

    const particles: Particle[] = [];
    const totalParticles = 44;
    for (let i = 0; i < totalParticles; i++) {
      const isAdversarial = i % 5 === 0;
      particles.push(spawnParticle(isAdversarial, true));
    }

    const burstParticles: Particle[] = [];
    const pulses: DeflectionPulse[] = [];

    const state = {
      userYaw: 0.42,
      userPitch: 0.28,
      velYaw: 0,
      velPitch: 0,
      targetParallaxX: 0,
      targetParallaxY: 0,
      parallaxX: 0,
      parallaxY: 0,
      coreAngle: 0,
      innerAngle: 0,
      outerAngle: 0,
      pulsePhase: 0,
      coreFlash: 0,
      shieldFlash: 0,
      dragging: false,
      lastX: 0,
      lastY: 0,
      width: 400,
      height: 400,
      dpr: 1,
    };

    const project = (v: Vec3): ProjectedPoint => {
      const fov = Math.min(state.width, state.height) * 0.94;
      const zCam = v.z + CAMERA_DISTANCE;
      const scale = fov / Math.max(0.8, zCam);
      return {
        x: state.width * 0.5 + v.x * scale,
        y: state.height * 0.5 + v.y * scale,
        z: v.z,
        scale,
      };
    };

    const transformWorld = (v: Vec3, rx: number, ry: number, rz = 0): ProjectedPoint => {
      const local = rotatePoint(v, rx, ry, rz);
      const totalPitch = state.userPitch + state.parallaxY;
      const totalYaw = state.userYaw + state.parallaxX;
      const world = rotatePoint(local, totalPitch, totalYaw);
      return project(world);
    };

    triggerBurstRef.current = (mode: SimulationMode) => {
      const totalPitch = state.userPitch + state.parallaxY;
      const totalYaw = state.userYaw + state.parallaxX;
      const isAdversarial = mode === 'injection';
      const count = 9;

      if (prefersReducedMotion) {
        // Under reduced motion, render a single instant crisp visual cue instead of continuous burst motion.
        if (isAdversarial) {
          state.shieldFlash = 0.9;
          const frontNormal = normalize(inverseRotatePoint({ x: 0.15, y: -0.05, z: 1 }, totalPitch, totalYaw));
          pulses.push({
            point: scaleVec(frontNormal, OUTER_SHELL_RADIUS),
            normal: frontNormal,
            age: 0.12,
            duration: 0.9,
            strong: true,
          });
        } else {
          state.coreFlash = 0.75;
        }
        return;
      }

      if (isAdversarial) {
        state.shieldFlash = 0.5;
      }

      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
        const spread = 0.25 + Math.random() * 0.55;
        // Aim from the viewer-facing hemisphere so the burst reads clearly from any drag orientation
        const camDir = normalize({
          x: Math.cos(angle) * spread,
          y: Math.sin(angle) * spread,
          z: 1,
        });
        const localDir = normalize(inverseRotatePoint(camDir, totalPitch, totalYaw));
        const startDist = 2.65 + Math.random() * 0.75;
        const speed = isAdversarial ? 1.55 + Math.random() * 0.35 : 1.15 + Math.random() * 0.28;

        // Cap pool to keep frame cost strictly bounded
        if (burstParticles.length >= 28) {
          burstParticles.shift();
        }

        burstParticles.push({
          pos: scaleVec(localDir, startDist),
          vel: scaleVec(localDir, -speed),
          isAdversarial,
          isBurst: true,
          deflected: false,
          life: 0,
          maxLife: isAdversarial ? 3.2 : 3.6,
          trail: [],
          radius: isAdversarial ? 3.1 : 2.25,
        });
      }
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(240, Math.floor(rect.width));
      const height = Math.max(260, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      state.width = width;
      state.height = height;
      state.dpr = dpr;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const handlePointerDown = (e: PointerEvent) => {
      state.dragging = true;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      state.velYaw = 0;
      state.velPitch = 0;
      canvas.setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        state.targetParallaxX = nx * 0.24;
        state.targetParallaxY = ny * 0.2;
      }

      if (!state.dragging) return;
      const dx = e.clientX - state.lastX;
      const dy = e.clientY - state.lastY;
      state.lastX = e.clientX;
      state.lastY = e.clientY;

      state.userYaw += dx * 0.008;
      state.userPitch = Math.max(-1.15, Math.min(1.15, state.userPitch + dy * 0.008));
      state.velYaw = dx * 0.00045;
      state.velPitch = dy * 0.00045;
    };

    const handlePointerUp = (e: PointerEvent) => {
      state.dragging = false;
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    };

    const handlePointerLeave = () => {
      state.targetParallaxX = 0;
      state.targetParallaxY = 0;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const step = 0.14;
      if (e.key === 'ArrowLeft') {
        state.userYaw -= step;
        e.preventDefault();
      } else if (e.key === 'ArrowRight') {
        state.userYaw += step;
        e.preventDefault();
      } else if (e.key === 'ArrowUp') {
        state.userPitch = Math.max(-1.15, state.userPitch - step);
        e.preventDefault();
      } else if (e.key === 'ArrowDown') {
        state.userPitch = Math.min(1.15, state.userPitch + step);
        e.preventDefault();
      }
    };

    const handleReducedMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
    };

    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerup', handlePointerUp);
    canvas.addEventListener('pointercancel', handlePointerUp);
    canvas.addEventListener('pointerleave', handlePointerLeave);
    canvas.addEventListener('keydown', handleKeyDown);
    reducedMotionQuery.addEventListener('change', handleReducedMotionChange);

    const drawParticleList = (list: Particle[], totalPitch: number, totalYaw: number) => {
      for (const particle of list) {
        const worldPos = rotatePoint(particle.pos, totalPitch, totalYaw);
        const pt = project(worldPos);
        const dist = Math.hypot(particle.pos.x, particle.pos.y, particle.pos.z);

        let alpha = 1;
        if (particle.deflected) {
          alpha = Math.max(0, 1 - (dist - OUTER_SHELL_RADIUS) / (particle.isBurst ? 1.8 : 1.45));
        } else if (dist < CORE_RADIUS + 0.18) {
          alpha = Math.max(0, (dist - CORE_RADIUS * 0.55) / (CORE_RADIUS * 0.63));
        } else if (dist > SPAWN_RADIUS - 0.3) {
          alpha = Math.max(0, (SPAWN_RADIUS + 0.6 - dist) / 0.9);
        }

        const depthFactor = Math.max(0.35, Math.min(1.15, (worldPos.z + 3) / 5.2));
        const finalAlpha = Math.max(0, Math.min(1, alpha * depthFactor));

        if (particle.trail.length > 1 && (particle.isAdversarial || particle.isBurst)) {
          for (let t = 0; t < particle.trail.length - 1; t++) {
            const tr0 = project(rotatePoint(particle.trail[t], totalPitch, totalYaw));
            const tr1 = project(rotatePoint(particle.trail[t + 1], totalPitch, totalYaw));
            const ratio = (t + 1) / particle.trail.length;
            const segAlpha =
              finalAlpha *
              ratio *
              (particle.isAdversarial ? (particle.deflected ? 0.8 : 0.45) : 0.55);
            ctx.strokeStyle = particle.isAdversarial
              ? `rgba(249, 115, 22, ${segAlpha.toFixed(3)})`
              : `rgba(244, 244, 240, ${segAlpha.toFixed(3)})`;
            ctx.lineWidth = particle.isBurst ? (particle.deflected ? 2.0 : 1.45) : particle.deflected ? 1.4 : 0.9;
            ctx.beginPath();
            ctx.moveTo(tr0.x, tr0.y);
            ctx.lineTo(tr1.x, tr1.y);
            ctx.stroke();
          }
        }

        if (particle.isAdversarial) {
          ctx.fillStyle = `rgba(249, 115, 22, ${finalAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, particle.radius * (0.7 + depthFactor * 0.4), 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(244, 244, 240, ${(finalAlpha * (particle.isBurst ? 0.96 : 0.78)).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, particle.radius * (0.65 + depthFactor * 0.35), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const drawFrame = () => {
      const { width, height } = state;
      const cx = width * 0.5;
      const cy = height * 0.5;

      ctx.fillStyle = '#0d0d0d';
      ctx.fillRect(0, 0, width, height);

      // Subtle architectural crosshair ticks
      const compassRadius = Math.min(width, height) * 0.43;
      ctx.strokeStyle = 'rgba(244, 244, 240, 0.055)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - compassRadius, cy);
      ctx.lineTo(cx - compassRadius + 14, cy);
      ctx.moveTo(cx + compassRadius - 14, cy);
      ctx.lineTo(cx + compassRadius, cy);
      ctx.moveTo(cx, cy - compassRadius);
      ctx.lineTo(cx, cy - compassRadius + 14);
      ctx.moveTo(cx, cy + compassRadius - 14);
      ctx.lineTo(cx, cy + compassRadius);
      ctx.stroke();

      // Ambient amber core halo (brightens softly when benign payloads pass through)
      const breath = 1 + Math.sin(state.pulsePhase) * 0.06 + state.coreFlash * 0.16;
      const haloRadius = Math.min(width, height) * 0.28 * breath;
      const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, haloRadius);
      halo.addColorStop(0, `rgba(249, 115, 22, ${(0.34 + state.coreFlash * 0.28).toFixed(3)})`);
      halo.addColorStop(0.42, `rgba(249, 115, 22, ${(0.11 + state.coreFlash * 0.1).toFixed(3)})`);
      halo.addColorStop(1, 'rgba(13, 13, 13, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, haloRadius, 0, Math.PI * 2);
      ctx.fill();

      const outerPts = outerShell.vertices.map((v) =>
        transformWorld(v, state.outerAngle * 0.32, state.outerAngle, 0.12),
      );
      const innerPts = innerShell.vertices.map((v) =>
        transformWorld(v, -state.innerAngle * 0.45, -state.innerAngle, -0.22),
      );
      const corePts = coreMesh.vertices.map((v) =>
        transformWorld(v, state.coreAngle * 0.55, state.coreAngle * 0.8, state.coreAngle * 0.2),
      );

      const drawWireframe = (
        pts: ProjectedPoint[],
        edges: [number, number][],
        radiusWorld: number,
        rgb: string,
        minAlpha: number,
        maxAlpha: number,
        lineWidth: number,
      ) => {
        ctx.lineWidth = lineWidth;
        for (const [a, b] of edges) {
          const p1 = pts[a];
          const p2 = pts[b];
          const avgZ = (p1.z + p2.z) * 0.5;
          const depth = Math.max(0, Math.min(1, (avgZ + radiusWorld) / (2 * radiusWorld)));
          const alpha = minAlpha + depth * (maxAlpha - minAlpha);
          ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      };

      // Outer shield subtly flares warm amber during an injection block
      const outerRgb = state.shieldFlash > 0.08 ? '249, 152, 78' : '244, 244, 240';
      drawWireframe(
        outerPts,
        outerShell.edges,
        OUTER_SHELL_RADIUS,
        outerRgb,
        0.04 + state.shieldFlash * 0.12,
        0.19 + state.shieldFlash * 0.26,
        0.75 + state.shieldFlash * 0.35,
      );

      for (const idx of outerAccentIndices) {
        const pt = outerPts[idx];
        if (!pt) continue;
        const depth = Math.max(
          0,
          Math.min(1, (pt.z + OUTER_SHELL_RADIUS) / (2 * OUTER_SHELL_RADIUS)),
        );
        ctx.fillStyle = `rgba(249, 115, 22, ${(0.18 + depth * 0.45 + state.shieldFlash * 0.25).toFixed(3)})`;
        ctx.fillRect(pt.x - 1.25, pt.y - 1.25, 2.5, 2.5);
      }

      drawWireframe(innerPts, innerShell.edges, INNER_SHELL_RADIUS, '244, 244, 240', 0.06, 0.3, 0.85);

      // Core facets
      const sortedFaces = coreMesh.faces
        .map((face) => {
          const p0 = corePts[face[0]];
          const p1 = corePts[face[1]];
          const p2 = corePts[face[2]];
          const avgZ = (p0.z + p1.z + p2.z) / 3;
          return { p0, p1, p2, avgZ };
        })
        .sort((a, b) => a.avgZ - b.avgZ);

      for (const { p0, p1, p2, avgZ } of sortedFaces) {
        const depth = Math.max(0, Math.min(1, (avgZ + CORE_RADIUS) / (2 * CORE_RADIUS)));
        const fillAlpha = 0.045 + depth * 0.18 + state.coreFlash * 0.14;
        ctx.fillStyle = `rgba(249, 115, 22, ${fillAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.closePath();
        ctx.fill();
      }

      drawWireframe(
        corePts,
        coreMesh.edges,
        CORE_RADIUS,
        '249, 115, 22',
        0.25 + state.coreFlash * 0.2,
        0.96,
        1.3 + state.coreFlash * 0.4,
      );
      for (const pt of corePts) {
        const depth = Math.max(0, Math.min(1, (pt.z + CORE_RADIUS) / (2 * CORE_RADIUS)));
        ctx.fillStyle = `rgba(255, 196, 140, ${(0.35 + depth * 0.65).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 1.4 + depth * 1.1 + state.coreFlash * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }

      const totalPitch = state.userPitch + state.parallaxY;
      const totalYaw = state.userYaw + state.parallaxX;

      drawParticleList(particles, totalPitch, totalYaw);
      drawParticleList(burstParticles, totalPitch, totalYaw);

      // Deflection impact ripple rings tangent to the outer shield sphere
      for (const pulse of pulses) {
        const progress = pulse.age / pulse.duration;
        const maxRadius = pulse.strong ? 0.72 : 0.46;
        const ringAlpha = (1 - progress) * (pulse.strong ? 0.98 : 0.85);
        const ringRadius = 0.08 + progress * maxRadius;

        const refAxis = Math.abs(pulse.normal.y) < 0.9 ? { x: 0, y: 1, z: 0 } : { x: 1, y: 0, z: 0 };
        const uAxis = normalize(cross(pulse.normal, refAxis));
        const vAxis = normalize(cross(pulse.normal, uAxis));

        const segments = 22;
        ctx.strokeStyle = pulse.strong
          ? `rgba(255, 154, 61, ${ringAlpha.toFixed(3)})`
          : `rgba(249, 115, 22, ${ringAlpha.toFixed(3)})`;
        ctx.lineWidth = (pulse.strong ? 2.1 : 1.25) * (1 - progress * 0.45);
        ctx.beginPath();
        for (let s = 0; s <= segments; s++) {
          const angle = (s / segments) * Math.PI * 2;
          const ca = Math.cos(angle) * ringRadius;
          const sa = Math.sin(angle) * ringRadius;
          const ringPoint: Vec3 = {
            x: pulse.point.x + uAxis.x * ca + vAxis.x * sa,
            y: pulse.point.y + uAxis.y * ca + vAxis.y * sa,
            z: pulse.point.z + uAxis.z * ca + vAxis.z * sa,
          };
          const projected = project(rotatePoint(ringPoint, totalPitch, totalYaw));
          if (s === 0) ctx.moveTo(projected.x, projected.y);
          else ctx.lineTo(projected.x, projected.y);
        }
        ctx.stroke();

        // Secondary crisp inner echo ring on simulated injection blocks
        if (pulse.strong && progress < 0.85) {
          const echoRadius = 0.04 + progress * 0.36;
          ctx.strokeStyle = `rgba(249, 115, 22, ${((1 - progress / 0.85) * 0.72).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (let s = 0; s <= segments; s++) {
            const angle = (s / segments) * Math.PI * 2;
            const ca = Math.cos(angle) * echoRadius;
            const sa = Math.sin(angle) * echoRadius;
            const ringPoint: Vec3 = {
              x: pulse.point.x + uAxis.x * ca + vAxis.x * sa,
              y: pulse.point.y + uAxis.y * ca + vAxis.y * sa,
              z: pulse.point.z + uAxis.z * ca + vAxis.z * sa,
            };
            const projected = project(rotatePoint(ringPoint, totalPitch, totalYaw));
            if (s === 0) ctx.moveTo(projected.x, projected.y);
            else ctx.lineTo(projected.x, projected.y);
          }
          ctx.stroke();
        }
      }
    };

    let rafId = 0;
    let lastTime = performance.now();

    const stepParticle = (p: Particle, dt: number): boolean => {
      p.life += dt;
      p.trail.push({ x: p.pos.x, y: p.pos.y, z: p.pos.z });
      const maxTrail = p.isBurst ? (p.deflected ? 14 : 10) : p.deflected ? 9 : 5;
      if (p.trail.length > maxTrail) {
        p.trail.shift();
      }

      p.pos.x += p.vel.x * dt;
      p.pos.y += p.vel.y * dt;
      p.pos.z += p.vel.z * dt;

      const dist = Math.hypot(p.pos.x, p.pos.y, p.pos.z);

      if (p.isAdversarial && !p.deflected && dist <= OUTER_SHELL_RADIUS + 0.05) {
        const normal = normalize(p.pos);
        const vn = dot(p.vel, normal);
        if (vn < 0) {
          p.vel = scaleVec(
            {
              x: p.vel.x - 2 * vn * normal.x,
              y: p.vel.y - 2 * vn * normal.y,
              z: p.vel.z - 2 * vn * normal.z,
            },
            p.isBurst ? 1.48 : 1.35,
          );
          p.pos = scaleVec(normal, OUTER_SHELL_RADIUS + 0.06);
          p.deflected = true;
          if (p.isBurst) {
            state.shieldFlash = Math.min(1, state.shieldFlash + 0.25);
          }
          pulses.push({
            point: scaleVec(normal, OUTER_SHELL_RADIUS),
            normal,
            age: 0,
            duration: p.isBurst ? 0.92 : 0.72,
            strong: p.isBurst,
          });
        }
      }

      if (!p.isAdversarial && p.isBurst && dist <= CORE_RADIUS + 0.1) {
        state.coreFlash = Math.min(1, state.coreFlash + 0.22);
      }

      return (
        p.life > p.maxLife ||
        (!p.deflected && dist < CORE_RADIUS * 0.55) ||
        (p.deflected && dist > OUTER_SHELL_RADIUS + (p.isBurst ? 1.85 : 1.5))
      );
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      state.parallaxX += (state.targetParallaxX - state.parallaxX) * 0.08;
      state.parallaxY += (state.targetParallaxY - state.parallaxY) * 0.08;

      if (!state.dragging) {
        state.userYaw += state.velYaw * 60 * dt;
        state.userPitch = Math.max(-1.15, Math.min(1.15, state.userPitch + state.velPitch * 60 * dt));
        state.velYaw *= 0.92;
        state.velPitch *= 0.92;
      }

      state.coreFlash = Math.max(0, state.coreFlash - dt * 1.45);
      state.shieldFlash = Math.max(0, state.shieldFlash - dt * 1.25);

      if (!prefersReducedMotion) {
        state.coreAngle += dt * 0.28;
        state.innerAngle += dt * 0.16;
        state.outerAngle += dt * 0.095;
        state.pulsePhase += dt * 2.0;

        for (let i = 0; i < particles.length; i++) {
          if (stepParticle(particles[i], dt)) {
            particles[i] = spawnParticle(particles[i].isAdversarial, false);
          }
        }

        for (let i = burstParticles.length - 1; i >= 0; i--) {
          if (stepParticle(burstParticles[i], dt)) {
            burstParticles.splice(i, 1);
          }
        }

        for (let i = pulses.length - 1; i >= 0; i--) {
          pulses[i].age += dt;
          if (pulses[i].age >= pulses[i].duration) {
            pulses.splice(i, 1);
          }
        }
      }

      drawFrame();
      rafId = window.requestAnimationFrame(tick);
    };

    drawFrame();
    rafId = window.requestAnimationFrame(tick);

    return () => {
      triggerBurstRef.current = null;
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerup', handlePointerUp);
      canvas.removeEventListener('pointercancel', handlePointerUp);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
      canvas.removeEventListener('keydown', handleKeyDown);
      reducedMotionQuery.removeEventListener('change', handleReducedMotionChange);
    };
  }, []);

  return (
    <figure className="flex h-full flex-col border border-[#242429] bg-[#0d0d0d]">
      <div
        ref={containerRef}
        className="relative aspect-square w-full min-h-[280px] flex-1 overflow-hidden bg-[#0d0d0d] lg:aspect-auto lg:min-h-[380px]"
      >
        <canvas
          ref={canvasRef}
          tabIndex={0}
          role="img"
          aria-label="Interactive 3D wireframe visualization showing Gemini 2.5 Flash core surrounded by two counter-rotating security guardrail shells that deflect adversarial payloads. Drag or use arrow keys to rotate."
          className="block h-full w-full cursor-grab touch-none select-none active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#f97316]"
        />
      </div>

      <figcaption className="border-t border-[#242429] bg-[#0d0d0d] px-4 py-3.5 md:px-5">
        <p className="font-mono text-[11px] leading-snug tracking-wider text-[#F4F4F0]">
          FIG. 01 — LLM SECURITY &amp; VALIDATION SHIELD | INTERACTIVE 3D
        </p>

        <div className="mt-2.5 flex flex-col gap-1 font-mono text-[10px] leading-relaxed tracking-wider text-[#8B8B94]">
          <p>
            <span className="text-[#f97316]">CORE</span> · Gemini 2.5 Flash
          </p>
          <p>
            <span className="text-[#A1A1AA]">INNER</span> · Prompt Validation &amp; Delimiter Isolation
          </p>
          <p>
            <span className="text-[#A1A1AA]">OUTER</span> · Pydantic Schema / OWASP LLM Top 10
          </p>
        </div>

        <div className="mt-3.5 border-t border-[#242429] pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleSimulate('benign')}
              className="whitespace-nowrap shrink-0 border border-[#34343C] bg-[#141418] px-2.5 py-1.5 font-mono text-[10px] tracking-wider text-[#F4F4F0] transition-colors hover:border-[#F4F4F0]"
            >
              SEND BENIGN INPUT
            </button>
            <button
              type="button"
              onClick={() => handleSimulate('injection')}
              className="whitespace-nowrap shrink-0 border border-[#f97316]/60 bg-[#f97316]/10 px-2.5 py-1.5 font-mono text-[10px] tracking-wider text-[#f97316] transition-colors hover:border-[#f97316] hover:bg-[#f97316]/20"
            >
              SIMULATE INJECTION
            </button>
          </div>

          <div className="mt-2 min-h-[1rem]" aria-live="polite">
            {readout && (
              <p
                className={`font-mono text-[10px] tracking-wider transition-opacity duration-200 ${
                  readout.mode === 'injection' ? 'text-[#f97316]' : 'text-[#F4F4F0]'
                }`}
              >
                {readout.label}
              </p>
            )}
          </div>
        </div>
      </figcaption>
    </figure>
  );
}
