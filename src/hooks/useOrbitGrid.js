import { useEffect } from "react";

/*
  One scroll scene for the welcome page, built for StudyMate after studying how Premotio's page moves:
  cards burst out of the centre into a ring, the ring turns, then every card flies from the ring into its
  place in a tilted grid that flattens beside "Start with the good part". Cards dodge the cursor.
  Everything is computed here each frame; CSS only sizes the cards.

  Scroll progress p (0..1) of the hero section:
    0.00 - 0.20  the floating cards gather in the middle (CSS, --h)
    0.17 - 0.32  new cards burst out of the centre into the ring
    0.28 - 0.58  the ring turns, captions change
    0.56 - 0.82  cards fly from the ring into the grid, one after another
    0.80 - 1.00  the grid flattens, the text comes in
*/

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const easeOutBack = (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const DEG = Math.PI / 180;

export const ORBIT_CARDS = 20;
const COLS = 5;
const ROWS = 4;

export default function useOrbitGrid(rootRef) {
  useEffect(() => {
    const root = rootRef.current;
    const hero = root && root.querySelector(".lh-hero");
    const stage = hero && hero.querySelector(".lh-stage");
    const cards = stage ? [...stage.querySelectorAll(".og-card")] : [];
    if (!hero || !cards.length) return undefined;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const P = 1300; // must match .lh-stage perspective
    let W = 0, H = 0, mobile = false, cw = 112, ch = 150, R = 420;
    let p = reduce ? 1 : 0;
    let raf = 0;
    let visible = true;
    const start = performance.now();
    const pointer = { x: 0, y: 0, on: false };
    const push = cards.map(() => ({ x: 0, y: 0, rx: 0, ry: 0 }));
    let lastCap = -1;

    const measure = () => {
      W = stage.clientWidth;
      H = stage.clientHeight;
      mobile = W < 860;
      cw = mobile ? 70 : 112;
      ch = mobile ? 94 : 150;
      R = mobile ? 250 : 420;
    };

    const target = () => {
      const r = hero.getBoundingClientRect();
      return clamp(-r.top / Math.max(1, r.height - window.innerHeight));
    };

    // where card i sits in the ring, for a given ring spin (degrees)
    const ringPose = (i, spin) => {
      const a = (i * 360) / cards.length + spin;
      const tilt = -14;
      const lx = R * Math.sin(a * DEG);
      const lz = R * Math.cos(a * DEG);
      // tilt the ring about its centre, then push the centre back so the front cards sit near the screen
      const y = -lz * Math.sin(tilt * DEG);
      const z = lz * Math.cos(tilt * DEG) - R;
      const s = mobile ? 1 : 1;
      return { x: lx, y: y + (mobile ? -H * 0.02 : 0), z, rx: tilt, ry: a, rz: 0, s };
    };

    // where card i sits in the grid; e = how flat the grid is (0 tilted, 1 flat)
    const gridPose = (i, e, time) => {
      const row = Math.floor(i / COLS);
      const col = i % COLS;
      // as wide as allowed, but never taller than the screen once flat
      const fitH = (H * (mobile ? 0.5 : 0.86)) / ROWS; // height of one row
      const fitW = (fitH * cw) / ch * COLS * 1.06;
      const planeW = Math.min(mobile ? W * 1.0 : W * 0.52, fitW);
      const cellW = planeW / COLS;
      const cardW = cellW - (mobile ? 6 : 10);
      const cellH = cardW * (ch / cw) + (mobile ? 6 : 10);
      const s = cardW / cw;
      // rows drift slowly, alternating direction, and wrap around
      const drift = ((time * (mobile ? 10 : 16)) * (row % 2 ? 1 : -1)) % planeW;
      let u = (col + 0.5) * cellW - planeW / 2 + drift;
      u = ((u + planeW / 2) % planeW + planeW) % planeW - planeW / 2;
      const v = (row + 0.5) * cellH - (ROWS * cellH) / 2;
      const edge = clamp((planeW / 2 - Math.abs(u)) / (cellW * 0.6)); // fade where a card wraps
      const px = (1 - e) * 52;
      const pz = (1 - e) * -22;
      // rotateZ then rotateX, in CSS axes (y points down, z towards the viewer)
      const x1 = u * Math.cos(pz * DEG) - v * Math.sin(pz * DEG);
      const y1 = u * Math.sin(pz * DEG) + v * Math.cos(pz * DEG);
      const y2 = y1 * Math.cos(px * DEG);
      const z2 = y1 * Math.sin(px * DEG);
      const cx = mobile ? 0 : -W * 0.26;
      const cy = mobile ? -H * 0.15 : H * 0.03;
      const cz = mix(mobile ? -120 : -160, mobile ? -60 : -40, e);
      return { x: cx + x1, y: cy + y2, z: cz + z2, rx: px, ry: 0, rz: pz, s, fade: edge };
    };

    const frame = (now) => {
      raf = 0;
      if (!visible) return;
      const time = (now - start) / 1000;
      if (!reduce) p += (target() - p) * 0.22;

      // ring spin: turns with scroll, plus a slow drift of its own
      const spin = -150 * smooth(clamp((p - 0.2) / 0.45)) - time * 4;
      const flatness = easeInOut(clamp((p - 0.8) / 0.16));

      // captions under the ring
      const ringShow = clamp((p - 0.27) / 0.05) * (1 - clamp((p - 0.55) / 0.05));
      hero.style.setProperty("--ring", ringShow.toFixed(3));
      const cap = Math.min(4, Math.floor(clamp((p - 0.29) / 0.27) * 5));
      if (cap !== lastCap) { hero.dataset.cap = String(cap); lastCap = cap; }
      hero.style.setProperty("--grid-text", smooth(clamp((p - 0.78) / 0.1)).toFixed(3));

      cards.forEach((el, i) => {
        // 1. burst out of the centre
        const b = clamp((p - 0.17 - i * 0.0035) / 0.13);
        const burst = easeOutBack(b);
        // 2. fly to the grid, one card after another
        const f = easeInOut(clamp((p - 0.56 - i * 0.0055) / 0.15));

        const ring = ringPose(i, spin);
        const grid = gridPose(i, flatness, time);
        let x, y, z, rx, ry, rz, s, op;
        if (f <= 0) {
          x = ring.x * burst; y = ring.y * burst; z = mix(-700, ring.z, burst);
          rx = ring.rx; ry = mix(ring.ry + 160, ring.ry, burst); rz = (1 - burst) * 40;
          s = mix(0.15, ring.s, clamp(burst)); op = clamp(b * 3);
        } else {
          // take the short way round so cards do not spin wildly
          let a = ((ring.ry % 360) + 540) % 360 - 180;
          const arc = Math.sin(f * Math.PI);
          x = mix(ring.x, grid.x, f);
          y = mix(ring.y, grid.y, f) - arc * (mobile ? 40 : 90);
          z = mix(ring.z, grid.z, f) + arc * (mobile ? 120 : 260);
          rx = mix(ring.rx, grid.rx, f); ry = mix(a, 0, f); rz = mix(0, grid.rz, f) + arc * (i % 2 ? 14 : -14);
          s = mix(ring.s, grid.s, f); op = mix(1, grid.fade, f);
        }

        // cursor: cards near the pointer slide away and tilt, then spring back
        const k = push[i];
        let tx = 0, ty = 0, trx = 0, try_ = 0;
        if (pointer.on && b >= 1) {
          const depth = P / Math.max(200, P - z);
          const sx = x * depth, sy = y * depth;
          const dx = sx - pointer.x, dy = sy - pointer.y;
          const d = Math.hypot(dx, dy) || 1;
          const reach = mobile ? 110 : 210;
          if (d < reach) {
            const force = Math.pow(1 - d / reach, 2);
            const amount = (mobile ? 40 : 80) * force;
            tx = (dx / d) * amount / depth;
            ty = (dy / d) * amount / depth;
            trx = -(dy / d) * 18 * force;
            try_ = (dx / d) * 18 * force;
          }
        }
        k.x += (tx - k.x) * 0.14; k.y += (ty - k.y) * 0.14;
        k.rx += (trx - k.rx) * 0.14; k.ry += (try_ - k.ry) * 0.14;

        el.style.opacity = op.toFixed(3);
        el.style.transform =
          `translate(-50%, -50%) translate3d(${(x + k.x).toFixed(1)}px, ${(y + k.y).toFixed(1)}px, ${z.toFixed(1)}px) ` +
          `rotateX(${(rx + k.rx).toFixed(2)}deg) rotateY(${(ry + k.ry).toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${s.toFixed(3)})`;
      });

      raf = requestAnimationFrame(frame);
    };

    const onMove = (e) => {
      const r = stage.getBoundingClientRect();
      pointer.x = e.clientX - r.left - r.width / 2;
      pointer.y = e.clientY - r.top - r.height / 2;
      pointer.on = true;
    };
    const onLeave = () => { pointer.on = false; };

    // only animate while the hero is on screen
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    });
    io.observe(hero);

    measure();
    window.addEventListener("resize", measure);
    if (fine && !reduce) {
      stage.addEventListener("pointermove", onMove);
      stage.addEventListener("pointerleave", onLeave);
    }
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", measure);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, [rootRef]);
}
