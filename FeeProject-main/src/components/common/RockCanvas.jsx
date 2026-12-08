import { useEffect, useRef } from "react";

/* A rough rock that is fractured into jagged pieces. Light leaks through the cracks, then the
   pieces burst outward with gravity, spin and dust. Drawn on a canvas for a realistic feel. */

const rand = (a, b) => a + Math.random() * (b - a);
const area = (p) => Math.abs(p.reduce((s, v, i) => { const w = p[(i + 1) % p.length]; return s + (v.x * w.y - w.x * v.y); }, 0)) / 2;
const centroid = (p) => ({ x: p.reduce((s, v) => s + v.x, 0) / p.length, y: p.reduce((s, v) => s + v.y, 0) / p.length });

function splitPoly(poly, pt, n) {
  const A = [], B = [];
  for (let i = 0; i < poly.length; i += 1) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const da = (a.x - pt.x) * n.x + (a.y - pt.y) * n.y;
    const db = (b.x - pt.x) * n.x + (b.y - pt.y) * n.y;
    if (da >= 0) A.push(a);
    if (da <= 0) B.push(a);
    if (da * db < 0) { const t = da / (da - db); const x = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }; A.push(x); B.push(x); }
  }
  return [A, B];
}

function buildRock() {
  const pts = Array.from({ length: 30 }, (_, i) => {
    const ang = (i / 30) * Math.PI * 2;
    const r = 1 + Math.sin(ang * 3 + 1) * 0.07 + Math.sin(ang * 5 + 2) * 0.05 + rand(-0.06, 0.06);
    return { x: Math.cos(ang) * 112 * r, y: Math.sin(ang) * 138 * r };
  });
  let list = [pts];
  let guard = 0;
  while (list.length < 24 && guard < 200) {
    guard += 1;
    const weights = list.map((p) => Math.pow(area(p), 1.3));
    let pick = Math.random() * weights.reduce((a, b) => a + b, 0), idx = 0;
    for (; idx < weights.length - 1; idx += 1) { pick -= weights[idx]; if (pick <= 0) break; }
    const poly = list[idx];
    const c = centroid(poly);
    const ang = rand(0, Math.PI);
    const [A, B] = splitPoly(poly, { x: c.x + rand(-14, 14), y: c.y + rand(-14, 14) }, { x: Math.cos(ang), y: Math.sin(ang) });
    if (A.length < 3 || B.length < 3 || area(A) < 380 || area(B) < 380) continue;
    list.splice(idx, 1, A, B);
  }
  return list.map((poly) => {
    const c = centroid(poly);
    const local = poly.map((v) => ({ x: v.x - c.x, y: v.y - c.y }));
    const size = Math.sqrt(area(poly));
    return { local, home: c, pos: { ...c }, prev: { ...c }, rot: 0, prevRot: 0, vx: 0, vy: 0, spin: 0, size, tone: rand(13, 30), life: 0, gone: false };
  });
}

function noisePattern(ctx) {
  const c = document.createElement("canvas");
  c.width = c.height = 160;
  const g = c.getContext("2d");
  const img = g.createImageData(160, 160);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 40 + Math.random() * 60;
  }
  g.putImageData(img, 0, 0);
  for (let k = 0; k < 14; k += 1) {
    const gr = g.createRadialGradient(rand(0, 160), rand(0, 160), 1, rand(0, 160), rand(0, 160), rand(15, 40));
    gr.addColorStop(0, "rgba(0,0,0,.35)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 160, 160);
  }
  return ctx.createPattern(c, "repeat");
}

function RockCanvas({ step, hue, stageRef }) {
  const canvasRef = useRef(null);
  const stepRef = useRef(step);
  stepRef.current = step;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const fit = () => { canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr; };
    fit();
    addEventListener("resize", fit);

    const frags = buildRock();
    const pattern = noisePattern(ctx);
    let dust = [], chips = [];
    let burst = false, burstAt = 0, lastChip = 0, last = performance.now(), raf = 0;

    const doBurst = (now) => {
      burst = true; burstAt = now;
      frags.forEach((f) => {
        const d = Math.hypot(f.home.x, f.home.y) || 1;
        const dir = { x: f.home.x / d + rand(-0.25, 0.25), y: f.home.y / d + rand(-0.25, 0.25) };
        const sp = (10 - Math.min(5, f.size / 11)) * rand(0.6, 1.25);
        f.vx = dir.x * sp; f.vy = dir.y * sp - rand(1.5, 4);
        f.spin = rand(-0.18, 0.18) * (30 / (f.size + 10));
      });
      for (let i = 0; i < 90; i += 1) {
        const a = rand(0, Math.PI * 2), r = rand(0, 100);
        dust.push({ x: Math.cos(a) * r, y: Math.sin(a) * r * 1.2, vx: Math.cos(a) * rand(0.4, 2.6), vy: Math.sin(a) * rand(0.4, 2.6) - 0.3, r: rand(10, 26), life: 0, max: rand(70, 120) });
      }
    };

    const edgeStroke = (v, w) => {
      const nx = w.y - v.y, ny = -(w.x - v.x);
      const l = Math.hypot(nx, ny) || 1;
      const lit = (-nx / l) * 0.7 + (-ny / l) * 0.7;
      return lit > 0 ? `rgba(255,255,255,${0.1 + lit * 0.22})` : `rgba(0,0,0,${0.35 - lit * 0.4})`;
    };

    const drawFrag = (f, cx, cy, alpha, glow, pos, rot, scale) => {
      ctx.save();
      ctx.translate(cx + pos.x, cy + pos.y);
      ctx.rotate(rot);
      ctx.scale(scale, scale);
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      f.local.forEach((v, i) => (i ? ctx.lineTo(v.x, v.y) : ctx.moveTo(v.x, v.y)));
      ctx.closePath();
      const R = f.size;
      const g = ctx.createLinearGradient(-R, -R, R, R);
      g.addColorStop(0, `hsl(225 7% ${f.tone + 12}%)`);
      g.addColorStop(1, `hsl(225 8% ${Math.max(5, f.tone - 8)}%)`);
      ctx.fillStyle = g; ctx.fill();
      ctx.globalCompositeOperation = "overlay"; ctx.fillStyle = pattern; ctx.globalAlpha = alpha * 0.9; ctx.fill();
      ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = alpha;
      ctx.lineWidth = 1.3; ctx.lineJoin = "round";
      f.local.forEach((v, i) => {
        const w = f.local[(i + 1) % f.local.length];
        ctx.strokeStyle = edgeStroke(v, w);
        ctx.beginPath(); ctx.moveTo(v.x, v.y); ctx.lineTo(w.x, w.y); ctx.stroke();
      });
      if (glow > 0.01) {
        ctx.globalCompositeOperation = "lighter";
        ctx.shadowColor = `hsl(${hue} 100% 65%)`; ctx.shadowBlur = 10;
        ctx.strokeStyle = `hsla(${hue} 100% 70% / ${glow})`; ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.restore();
    };

    const loop = (now) => {
      const dt = Math.min(2.2, (now - last) / 16.67); last = now;
      const st = stepRef.current;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      const r = stageRef.current?.getBoundingClientRect();
      const cx = r ? r.left + r.width / 2 : innerWidth / 2;
      const cy = r ? r.top + r.height / 2 : innerHeight / 2;

      if (st >= 2 && !burst) { if (reduce) { frags.forEach((f) => { f.gone = true; }); burst = true; } else doBurst(now); }

      const pulse = 0.5 + Math.sin(now / 260) * 0.5;
      const glowBase = st === 0 ? 0.14 + pulse * 0.1 : st === 1 ? 0.5 + pulse * 0.3 : 0;
      const jitter = st === 1 ? 1.4 : st === 0 ? 0.25 : 0;

      // small chips drop off while it cracks
      if (st === 1 && now - lastChip > 110 && !burst) {
        lastChip = now;
        const f = frags[Math.floor(Math.random() * frags.length)];
        const v = f.local[Math.floor(Math.random() * f.local.length)];
        chips.push({ x: f.home.x + v.x, y: f.home.y + v.y, vx: rand(-0.6, 0.6), vy: rand(0, 0.8), s: rand(2, 5), rot: rand(0, 6), life: 0 });
      }

      frags.forEach((f) => {
        if (f.gone) return;
        if (!burst) {
          const j = jitter ? { x: rand(-jitter, jitter), y: rand(-jitter, jitter) } : { x: 0, y: 0 };
          drawFrag(f, cx, cy, 1, glowBase, { x: f.home.x + j.x, y: f.home.y + j.y }, 0, 1);
        } else {
          f.life += dt;
          f.prev = { ...f.pos }; f.prevRot = f.rot;
          f.vy += 0.3 * dt; f.vx *= 0.992; f.vy *= 0.994;
          f.pos.x += f.vx * dt; f.pos.y += f.vy * dt; f.rot += f.spin * dt;
          const fade = f.life > 55 ? Math.max(0, 1 - (f.life - 55) / 45) : 1;
          if (fade <= 0) { f.gone = true; return; }
          const glow = Math.max(0, 0.7 - f.life / 35);
          drawFrag(f, cx, cy, fade * 0.28, 0, f.prev, f.prevRot, 1);
          drawFrag(f, cx, cy, fade, glow, f.pos, f.rot, 1 - f.life / 400);
        }
      });

      // light bleeding through the rock
      if (!burst && glowBase > 0) {
        ctx.save(); ctx.globalCompositeOperation = "lighter";
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 150);
        g.addColorStop(0, `hsla(${hue} 100% 65% / ${glowBase * 0.35})`); g.addColorStop(1, "transparent");
        ctx.fillStyle = g; ctx.fillRect(cx - 160, cy - 160, 320, 320); ctx.restore();
      }

      chips = chips.filter((c) => c.life < 60);
      chips.forEach((c) => {
        c.life += dt; c.vy += 0.32 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.rot += 0.1 * dt;
        ctx.save(); ctx.translate(cx + c.x, cy + c.y); ctx.rotate(c.rot); ctx.globalAlpha = Math.max(0, 1 - c.life / 60);
        ctx.fillStyle = "#2a2a2e"; ctx.beginPath(); ctx.moveTo(-c.s, c.s); ctx.lineTo(c.s * 0.2, -c.s); ctx.lineTo(c.s, c.s * 0.6); ctx.closePath(); ctx.fill(); ctx.restore();
      });

      dust = dust.filter((d) => d.life < d.max);
      dust.forEach((d) => {
        d.life += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= 0.985; d.vy *= 0.985;
        const k = d.life / d.max, rad = d.r * (0.7 + k * 2.2);
        const g = ctx.createRadialGradient(cx + d.x, cy + d.y, 0, cx + d.x, cy + d.y, rad);
        g.addColorStop(0, `rgba(135,135,142,${0.3 * (1 - k)})`); g.addColorStop(1, "rgba(135,135,142,0)");
        ctx.fillStyle = g; ctx.fillRect(cx + d.x - rad, cy + d.y - rad, rad * 2, rad * 2);
      });

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", fit); };
  }, [hue, stageRef]);

  return <canvas ref={canvasRef} className="gr-canvas" aria-hidden="true" />;
}

export default RockCanvas;
