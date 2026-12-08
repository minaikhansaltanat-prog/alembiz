"use client";

import { useEffect, useRef } from "react";
import land from "@/data/land-dots.json";

// Decorative hero globe: orthographic projection of a dot-grid world on a 2D canvas. Kazakhstan is gold.
// The globe sways around Kazakhstan instead of spinning, so the country never leaves the frame.
// Atmosphere, sphere body and rim are plain CSS (.globe-frame::before/::after); the canvas paints only what moves,
// starts when the browser is idle and runs at ~30 fps, which is plenty for a slow sway.
type Dot = [number, number, number]; // [lon * 10, lat * 10, isKazakhstan]
const dots = land as Dot[];

const rad = Math.PI / 180;
const TAU = Math.PI * 2;
const N = dots.length;
const dx = new Float32Array(N);
const dy = new Float32Array(N);
const dz = new Float32Array(N);
const kzList: number[] = [];
dots.forEach(([lo, la, kz], i) => {
  const lon = (lo / 10) * rad;
  const lat = (la / 10) * rad;
  dx[i] = Math.cos(lat) * Math.sin(lon);
  dy[i] = Math.sin(lat);
  dz[i] = Math.cos(lat) * Math.cos(lon);
  if (kz) kzList.push(i);
});
const kzIdx = Uint16Array.from(kzList);
const isKz = new Uint8Array(N);
for (const i of kzIdx) isKz[i] = 1;

const LON0 = 67 * rad; // Kazakhstan
const LAT0 = 24 * rad; // view tilt
const sinL0 = Math.sin(LAT0);
const cosL0 = Math.cos(LAT0);

// Great-circle arcs from Almaty to BRICS+ capitals. Decorative: they imply no partnership.
const ALMATY: [number, number] = [76.9, 43.24];
const ARC_TARGETS: [number, number][] = [
  [77.2, 28.6], // New Delhi
  [116.4, 39.9], // Beijing
  [37.6, 55.75], // Moscow
  [-47.9, -15.8], // Brasilia
  [28.2, -25.7], // Pretoria
  [31.2, 30.0], // Cairo
  [54.4, 24.45], // Abu Dhabi
  [106.8, -6.2], // Jakarta
];
const toVec = ([lon, lat]: [number, number]) => {
  const lo = lon * rad;
  const la = lat * rad;
  return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)] as const;
};
const A = toVec(ALMATY);
const ARCS = ARC_TARGETS.map((t) => {
  const B = toVec(t);
  const dot = Math.min(1, Math.max(-1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]));
  return { B, omega: Math.acos(dot) };
});

// Rotate a unit-sphere point to view space. The result lands in P to avoid allocating per call.
const P = new Float64Array(3);
const project = (x: number, y: number, z: number, c: number, s: number) => {
  const x1 = x * c - z * s;
  const z1 = x * s + z * c;
  P[0] = x1;
  P[1] = y * cosL0 - z1 * sinL0;
  P[2] = y * sinL0 + z1 * cosL0;
};

const LAND_FILL = ["rgba(157,177,224,0.95)", "rgba(157,177,224,0.72)", "rgba(157,177,224,0.5)", "rgba(157,177,224,0.3)"];

export function Globe({ label }: { label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sx = new Float32Array(N);
    const sy = new Float32Array(N);
    const bucket = new Uint8Array(N); // 0-3 land by depth, 255 hidden
    let dpr = 1;
    let raf = 0;
    let last = 0;
    let visible = true;
    let cancelled = false;
    let ro: ResizeObserver | undefined;
    let io: IntersectionObserver | undefined;
    const t0 = performance.now();

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = Math.max(1, Math.round(r.width));
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      draw(performance.now());
    };

    function draw(now: number) {
      if (!ctx) return;
      const t = (now - t0) / 1000;
      const lon0 = (reduce ? 0 : Math.sin(t * 0.11) * 0.62) + LON0; // sway
      const c = Math.cos(lon0);
      const s = Math.sin(lon0);
      const W = canvas!.width;
      const cx = W / 2;
      const R = W * 0.4;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, W, W);

      // Graticule
      ctx.lineWidth = 0.8 * dpr;
      ctx.strokeStyle = "rgba(157,177,224,0.13)";
      ctx.beginPath();
      for (let lonD = -180; lonD < 180; lonD += 30) {
        let pen = false;
        for (let latD = -90; latD <= 90; latD += 5) {
          const lo = lonD * rad;
          const la = latD * rad;
          project(Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo), c, s);
          if (P[2] > 0) {
            const x = cx + P[0] * R;
            const y = cx - P[1] * R;
            if (pen) ctx.lineTo(x, y);
            else ctx.moveTo(x, y);
            pen = true;
          } else pen = false;
        }
      }
      for (let latD = -60; latD <= 60; latD += 30) {
        let pen = false;
        for (let lonD = -180; lonD <= 180; lonD += 5) {
          const lo = lonD * rad;
          const la = latD * rad;
          project(Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo), c, s);
          if (P[2] > 0) {
            const x = cx + P[0] * R;
            const y = cx - P[1] * R;
            if (pen) ctx.lineTo(x, y);
            else ctx.moveTo(x, y);
            pen = true;
          } else pen = false;
        }
      }
      ctx.stroke();

      // Land dots, bucketed by depth so each bucket is one fill.
      for (let i = 0; i < N; i++) {
        project(dx[i], dy[i], dz[i], c, s);
        const pz = P[2];
        if (pz <= 0.02) {
          bucket[i] = 255;
          continue;
        }
        sx[i] = cx + P[0] * R;
        sy[i] = cx - P[1] * R;
        bucket[i] = pz > 0.7 ? 0 : pz > 0.45 ? 1 : pz > 0.22 ? 2 : 3;
      }
      const rr = 1.55 * dpr * (W / (680 * dpr)) ** 0.35;
      for (let b = 0; b < 4; b++) {
        ctx.fillStyle = LAND_FILL[b];
        ctx.beginPath();
        for (let i = 0; i < N; i++) {
          if (bucket[i] !== b || isKz[i]) continue;
          ctx.moveTo(sx[i] + rr, sy[i]);
          ctx.arc(sx[i], sy[i], rr, 0, TAU);
        }
        ctx.fill();
      }

      // Connection arcs
      project(A[0], A[1], A[2], c, s);
      const ax = cx + P[0] * R;
      const ay = cx - P[1] * R;
      const aFront = P[2] > 0;
      ARCS.forEach(({ B, omega }, i) => {
        const steps = 48;
        const lift = 0.16 + omega * 0.1;
        let pen = false;
        ctx.lineWidth = 1.3 * dpr;
        const g = ctx.createLinearGradient(ax, ay, cx, cx);
        g.addColorStop(0, "rgba(230,199,122,0.85)");
        g.addColorStop(1, "rgba(230,199,122,0.25)");
        ctx.strokeStyle = g;
        ctx.beginPath();
        let headX = 0;
        let headY = 0;
        let headOk = false;
        const head = reduce ? 0.55 : (t * 0.16 + i * 0.131) % 1;
        for (let k = 0; k <= steps; k++) {
          const u = k / steps;
          const w1 = Math.sin((1 - u) * omega) / Math.sin(omega);
          const w2 = Math.sin(u * omega) / Math.sin(omega);
          const lf = 1 + lift * Math.sin(Math.PI * u);
          project((A[0] * w1 + B[0] * w2) * lf, (A[1] * w1 + B[1] * w2) * lf, (A[2] * w1 + B[2] * w2) * lf, c, s);
          if (P[2] > 0.02) {
            const x = cx + P[0] * R;
            const y = cx - P[1] * R;
            if (pen) ctx.lineTo(x, y);
            else ctx.moveTo(x, y);
            pen = true;
            if (Math.abs(u - head) < 0.5 / steps) {
              headX = x;
              headY = y;
              headOk = true;
            }
          } else pen = false;
        }
        ctx.stroke();
        if (headOk) {
          ctx.fillStyle = "rgba(246,237,214,0.95)";
          ctx.beginPath();
          ctx.arc(headX, headY, 2.2 * dpr, 0, TAU);
          ctx.fill();
        }
      });

      // Kazakhstan: gold dots with a two-step halo (cheaper than shadowBlur).
      const kzPasses: [string, number][] = [
        ["rgba(200,160,74,0.10)", 3.2],
        ["rgba(200,160,74,0.20)", 2.2],
        ["#e6c77a", 1.35],
      ];
      for (const [fill, k] of kzPasses) {
        ctx.fillStyle = fill;
        ctx.beginPath();
        for (const i of kzIdx) {
          if (bucket[i] === 255) continue;
          const x = sx[i];
          const y = sy[i];
          ctx.moveTo(x + rr * k, y);
          ctx.arc(x, y, rr * k, 0, TAU);
        }
        ctx.fill();
      }

      // Almaty marker with an expanding ring
      if (aFront) {
        const ph = reduce ? 0.3 : (t * 0.5) % 1;
        ctx.strokeStyle = `rgba(246,237,214,${0.7 * (1 - ph)})`;
        ctx.lineWidth = 1.5 * dpr;
        ctx.beginPath();
        ctx.arc(ax, ay, (4 + ph * 16) * dpr, 0, TAU);
        ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(ax, ay, 3.2 * dpr, 0, TAU);
        ctx.fill();
      }
    }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden || now - last < 30) return;
      last = now;
      draw(now);
    };

    // Wait for an idle moment so hydration and first paint are not delayed by the canvas.
    const begin = () => {
      if (cancelled) return;
      ro = new ResizeObserver(resize); // first callback paints the initial frame
      ro.observe(canvas);
      io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0 });
      io.observe(canvas);
      if (!reduce) raf = requestAnimationFrame(loop);
    };
    const hasIdle = typeof window.requestIdleCallback === "function"; // Safari has none
    const idleId = hasIdle ? window.requestIdleCallback(begin, { timeout: 1200 }) : window.setTimeout(begin, 250);

    return () => {
      cancelled = true;
      if (hasIdle) window.cancelIdleCallback(idleId);
      else window.clearTimeout(idleId);
      cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
    };
  }, []);

  return <canvas ref={ref} role="img" aria-label={label} />;
}
