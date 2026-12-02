import { useEffect, useRef, useState } from "react";
import styles from "./UserMatrix.module.css";

/**
 * A rotating 3D lattice of users: x = tenant, z = product, y = users.
 * Every few seconds JATRIX "asks" one (tenant, product) column who holds a
 * permission, and the answer lights up. Line art, square edges, theme-aware.
 */

const TENANTS = ["acme", "globex", "initech", "umbrella"];
const PRODUCTS = ["crm", "wms", "pos", "erp"];
const PERMISSIONS = ["orders:create", "invoices:read", "users:invite", "reports:export", "stock:adjust"];
const USERS_PER_CELL = 5;
const H = 0.85; // vertical stretch of the lattice

type Query = { t: number; p: number; perm: string; allowed: Set<number> };

type Palette = { fg: string; dim: string; line: string; accent: string; ok: string; mono: string };

function readPalette(): Palette {
  const cs = getComputedStyle(document.documentElement);
  const v = (n: string, f: string) => cs.getPropertyValue(n).trim() || f;
  return {
    fg: v("--fg", "#f6f5f4"),
    dim: v("--dim", "#77767b"),
    line: v("--line", "#3d3d3d"),
    accent: v("--jatrix", "#dc8add"),
    ok: v("--ok", "#57e389"),
    mono: v("--mono", "monospace"),
  };
}

function randomQuery(prev?: Query): Query {
  let t: number, p: number;
  do {
    t = Math.floor(Math.random() * TENANTS.length);
    p = Math.floor(Math.random() * PRODUCTS.length);
  } while (prev && prev.t === t && prev.p === p);
  const allowed = new Set<number>();
  const n = 1 + Math.floor(Math.random() * (USERS_PER_CELL - 1));
  while (allowed.size < n) allowed.add(Math.floor(Math.random() * USERS_PER_CELL));
  return { t, p, perm: PERMISSIONS[Math.floor(Math.random() * PERMISSIONS.length)], allowed };
}

type Node = { x: number; y: number; z: number; t: number; p: number; u: number };

const NODES: Node[] = [];
for (let t = 0; t < TENANTS.length; t++)
  for (let p = 0; p < PRODUCTS.length; p++)
    for (let u = 0; u < USERS_PER_CELL; u++)
      NODES.push({
        x: (t / (TENANTS.length - 1)) * 2 - 1,
        z: (p / (PRODUCTS.length - 1)) * 2 - 1,
        y: (u / (USERS_PER_CELL - 1)) * 2 - 1,
        t,
        p,
        u,
      });

function drawUser(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, filled: boolean) {
  const head = r * 0.62;
  ctx.beginPath();
  ctx.rect(x - head / 2, y - r * 0.95, head, head);
  // shoulders: a squared arch
  ctx.moveTo(x - r * 0.72, y + r * 0.75);
  ctx.lineTo(x - r * 0.72, y + r * 0.1);
  ctx.lineTo(x - r * 0.38, y - r * 0.18);
  ctx.lineTo(x + r * 0.38, y - r * 0.18);
  ctx.lineTo(x + r * 0.72, y + r * 0.1);
  ctx.lineTo(x + r * 0.72, y + r * 0.75);
  if (filled) ctx.fill();
  ctx.stroke();
}

export default function UserMatrix() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const queryRef = useRef<Query>(randomQuery());
  const [query, setQuery] = useState<Query>(queryRef.current);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let palette = readPalette();
    const themeObs = new MutationObserver(() => {
      palette = readPalette();
      if (reduce) draw(0);
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduce) draw(0);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let pointer = 0; // -1..1, nudges the rotation
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    };
    const onLeave = () => (pointer = 0);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    let pulse = 0; // 0..1, eases in after each new query
    let lastSwap = performance.now();
    let yaw = 0.6;
    let tilt = 0;

    function draw(time: number) {
      const cx = w / 2;
      const cy = h / 2 + h * 0.01;
      const scale = Math.min(w, h) * 0.25;
      const pitch = -0.42;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosX = Math.cos(pitch);
      const sinX = Math.sin(pitch);
      const cam = 4.2;

      const project = (x: number, y: number, z: number) => {
        // yaw around Y, then pitch around X
        const x1 = x * cosY - z * sinY;
        const z1 = x * sinY + z * cosY;
        const y1 = y * cosX - z1 * sinX;
        const z2 = y * sinX + z1 * cosX;
        const k = cam / (cam + z2);
        return { sx: cx + x1 * scale * k, sy: cy - y1 * scale * k, k, depth: z2 };
      };

      ctx.clearRect(0, 0, w, h);
      const q = queryRef.current;
      const pts = NODES.map((n) => ({ n, ...project(n.x, n.y * H, n.z) }));
      const at = (t: number, p: number, u: number) => pts[(t * PRODUCTS.length + p) * USERS_PER_CELL + u];

      // lattice: vertical columns, tenant rows and product rows on each user level
      ctx.lineWidth = 1;
      ctx.strokeStyle = palette.line;
      ctx.beginPath();
      for (let t = 0; t < TENANTS.length; t++)
        for (let p = 0; p < PRODUCTS.length; p++)
          for (let u = 0; u < USERS_PER_CELL; u++) {
            const a = at(t, p, u);
            if (u + 1 < USERS_PER_CELL) {
              const b = at(t, p, u + 1);
              ctx.moveTo(a.sx, a.sy);
              ctx.lineTo(b.sx, b.sy);
            }
            if (u === 0 || u === USERS_PER_CELL - 1) {
              if (t + 1 < TENANTS.length) {
                const b = at(t + 1, p, u);
                ctx.moveTo(a.sx, a.sy);
                ctx.lineTo(b.sx, b.sy);
              }
              if (p + 1 < PRODUCTS.length) {
                const b = at(t, p + 1, u);
                ctx.moveTo(a.sx, a.sy);
                ctx.lineTo(b.sx, b.sy);
              }
            }
          }
      ctx.stroke();

      // highlighted column (the query)
      ctx.strokeStyle = palette.accent;
      ctx.globalAlpha = 0.35 + 0.65 * pulse;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      const top = at(q.t, q.p, USERS_PER_CELL - 1);
      const bottom = at(q.t, q.p, 0);
      ctx.moveTo(bottom.sx, bottom.sy + 14 * bottom.k);
      ctx.lineTo(top.sx, top.sy - 18 * top.k);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // users, back to front
      const order = pts.slice().sort((a, b) => b.depth - a.depth);
      for (const pt of order) {
        const { n, sx, sy, k, depth } = pt;
        const inColumn = n.t === q.t && n.p === q.p;
        const inTenant = n.t === q.t;
        const allowed = inColumn && q.allowed.has(n.u);
        const fade = Math.max(0.25, Math.min(1, 0.75 - depth * 0.35));
        const r = 7.5 * k;

        ctx.lineWidth = inColumn ? 1.6 : 1.2;
        ctx.lineJoin = "miter";
        ctx.lineCap = "square";
        if (allowed) {
          ctx.globalAlpha = 0.4 + 0.6 * pulse;
          ctx.strokeStyle = palette.ok;
          ctx.fillStyle = palette.ok;
        } else if (inColumn) {
          ctx.globalAlpha = 1;
          ctx.strokeStyle = palette.accent;
          ctx.fillStyle = palette.accent;
        } else {
          ctx.globalAlpha = fade * (inTenant ? 1 : 0.7);
          ctx.strokeStyle = inTenant ? palette.fg : palette.dim;
        }
        drawUser(ctx, sx, sy, r, allowed && pulse > 0.5);
      }
      ctx.globalAlpha = 1;

      // axis labels on the lattice edges
      ctx.font = `12px ${palette.mono}`;
      ctx.fillStyle = palette.dim;
      const label = (text: string, x: number, y: number, z: number, dx = 0, dy = 0) => {
        const p = project(x, y, z);
        ctx.fillText(text, p.sx + dx, p.sy + dy);
      };
      ctx.textAlign = "center";
      label("tenant →", 0, -H, -1.4, 0, 20);
      label("product →", -1.4, -H, 0, 0, 20);
      ctx.textAlign = "left";
      label("users ↑", -1.4, H, -1.4, 0, -6);

      // the queried column's coordinates
      ctx.fillStyle = palette.accent;
      ctx.textAlign = "center";
      ctx.globalAlpha = 0.4 + 0.6 * pulse;
      ctx.fillText(`${TENANTS[q.t]} · ${PRODUCTS[q.p]}`, top.sx, top.sy - 24 * top.k);
      ctx.globalAlpha = 1;
      void time;
    }

    if (reduce) {
      pulse = 1;
      resize();
      return () => {
        ro.disconnect();
        themeObs.disconnect();
        canvas.removeEventListener("pointermove", onMove);
        canvas.removeEventListener("pointerleave", onLeave);
      };
    }

    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    });
    io.observe(canvas);

    let last = performance.now();
    function loop(now: number) {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      tilt += (pointer * 0.9 - tilt) * Math.min(1, dt * 3);
      yaw += dt * (0.22 + tilt * 0.6);

      if (now - lastSwap > 3200) {
        lastSwap = now;
        queryRef.current = randomQuery(queryRef.current);
        setQuery(queryRef.current);
        pulse = 0;
      }
      pulse = Math.min(1, pulse + dt * 2.2);

      draw(now);
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    const onVis = () => {
      if (!document.hidden && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      themeObs.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <figure className={styles.frame} aria-label="A rotating matrix of users by tenant and product">
      <div className={styles.head}>
        <span className={styles.t}>~/jatrix/matrix</span>
        <span className={styles.live}>
          <i aria-hidden="true" /> live
        </span>
      </div>
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
      <figcaption className={styles.foot} aria-live="off">
        <span className={styles.kw}>GET</span> …/tenants/<b>{TENANTS[query.t]}</b>/users/by-permission
        <br />
        <span className={styles.dimmed}>
          ?permission={query.perm}&amp;product={PRODUCTS[query.p]}
        </span>{" "}
        <span className={styles.ok}>→ {query.allowed.size} {query.allowed.size === 1 ? "user" : "users"}</span>
      </figcaption>
    </figure>
  );
}
