// lt.js — shared plumbing for every lower-third template.
// Reads the spec, works out timing / placement / scale, draws the optional demo background,
// and exposes small helpers. Everything stays a pure function of t (no timers).
(function () {
  const raw = mg.spec();
  const sp = Object.assign({
    name: 'Alex Rivera',
    title: 'Creative Director',
    position: 'bottom-left',
    in: 0.9,
    hold: 3,
    out: 0.7,
    lead: 0.3,
    tail: 0.4,
    scale: 1,
    background: 'studio',
    seed: 7,
    font: 'Inter',
  }, raw);
  const W = Number(sp.width || 1920), H = Number(sp.height || 1080);
  const k = (Math.min(W, H) / 1080) * Number(sp.scale || 1);
  const inD = Math.max(0.05, Number(sp.in));
  const outD = Math.max(0, Number(sp.out));
  const outStart = sp.lead + inD + Number(sp.hold);
  const duration = Number(raw.duration || (outD > 0 ? outStart + outD + sp.tail : outStart));

  // position
  const pos = String(sp.position || 'bottom-left').toLowerCase();
  const vside = pos.startsWith('top') ? 'top' : pos.startsWith('center') && !pos.includes('-') ? 'middle' : 'bottom';
  const side = pos.endsWith('right') ? 'right' : pos.endsWith('center') || pos === 'center' ? 'center' : 'left';
  const m = sp.margin || {};
  const safe = sp.safeMargin;
  const mx = m.x != null ? m.x : safe != null ? safe * W : 0.06 * W;
  const my = m.y != null ? m.y : safe != null ? safe * H : 0.1 * H;

  function place(el) {
    el.style.position = 'absolute';
    const tr = [];
    let ox = 'left', oy = 'bottom';
    if (side === 'left') { el.style.left = mx + 'px'; ox = 'left'; }
    else if (side === 'right') { el.style.right = mx + 'px'; ox = 'right'; }
    else { el.style.left = '50%'; tr.push('translateX(-50%)'); ox = 'center'; }
    if (vside === 'top') { el.style.top = my + 'px'; oy = 'top'; }
    else if (vside === 'bottom') { el.style.bottom = my + 'px'; oy = 'bottom'; }
    else { el.style.top = '50%'; tr.push('translateY(-50%)'); oy = 'center'; }
    tr.push(`scale(${k})`);
    el.style.transform = tr.join(' ');
    el.style.transformOrigin = `${ox} ${oy}`;
    el.classList.add('side-' + side, 'v-' + vside);
  }

  // resolve image paths relative to the spec file
  function url(p) {
    if (!p) return null;
    if (/^(https?:|file:|data:)/.test(p)) return p;
    if (p.startsWith('/')) return 'file://' + p;
    try { return new URL(p, sp.specDir || location.href).href; } catch (e) { return p; }
  }
  function loadImg(p) {
    return new Promise(res => {
      if (!p) return res(null);
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => { console.warn('image failed: ' + p); res(null); };
      im.src = url(p);
    });
  }

  // fonts: system stacks are used as-is, anything else is tried from Google Fonts (falls back offline)
  const SYSTEM = /^(sf pro|-apple-system|helvetica|arial|system-ui|georgia|times|menlo|courier|avenir|futura|gill sans)/i;
  const fontReady = sp.font && !SYSTEM.test(sp.font) && sp.loadFont !== false ? mg.loadFont(sp.font) : Promise.resolve();
  if (sp.font) document.documentElement.style.setProperty('--font', `"${sp.font}", Inter, "SF Pro Display", -apple-system, "Helvetica Neue", Arial, sans-serif`);

  // ---------- demo background (only when not rendering alpha) ----------
  const PALETTES = {
    studio: ['#0f1a24', '#1f4b5a', '#d9824b', '#f2c58a', '#2b6f7a'],
    sunset: ['#1a0f1f', '#6a2c4f', '#e2674a', '#f6b26b', '#8b3f6e'],
    ocean: ['#06121f', '#0c3a5c', '#1f7a8c', '#8fd3e8', '#24507a'],
    night: ['#07070d', '#1b1640', '#4a2b8c', '#e05fa0', '#2a6fdb'],
    forest: ['#0b130e', '#1e3b2a', '#5d8a4e', '#e6c47a', '#2f5a3c'],
  };
  let bgCanvas = null;
  function buildBg(img) {
    const bg = sp.background;
    if (sp.alpha || !bg || bg === 'none' || bg === 'transparent') return;
    const src = document.createElement('canvas');
    src.width = W; src.height = H;
    const g = src.getContext('2d');
    if (img) {
      const s = Math.max(W / img.width, H / img.height);
      g.filter = `blur(${sp.backgroundBlur != null ? sp.backgroundBlur : 0}px)`;
      g.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s);
      g.filter = 'none';
    } else if (PALETTES[bg]) {
      const p = PALETTES[bg];
      let seed = Number(sp.seed) * 97 + 13;
      const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const lg = g.createLinearGradient(0, 0, W, H);
      lg.addColorStop(0, p[0]); lg.addColorStop(0.55, p[1]); lg.addColorStop(1, p[0]);
      g.fillStyle = lg; g.fillRect(0, 0, W, H);
      // big soft shapes: reads like an out-of-focus room / scene
      g.filter = `blur(${Math.round(W * 0.05)}px)`;
      for (let i = 0; i < 9; i++) {
        g.globalAlpha = 0.35 + r() * 0.4;
        g.fillStyle = p[1 + Math.floor(r() * 4)];
        g.beginPath();
        g.ellipse(r() * W, r() * H * 0.9, W * (0.08 + r() * 0.18), H * (0.1 + r() * 0.3), r() * 3, 0, Math.PI * 2);
        g.fill();
      }
      // a soft "window light" on one side
      g.globalAlpha = 0.55;
      const rg = g.createRadialGradient(W * 0.78, H * 0.3, 0, W * 0.78, H * 0.3, W * 0.35);
      rg.addColorStop(0, p[3]); rg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = rg; g.fillRect(0, 0, W, H);
      g.filter = `blur(${Math.round(W * 0.004)}px)`;
      // bokeh
      for (let i = 0; i < 26; i++) {
        const rad = W * (0.008 + r() * 0.03);
        g.globalAlpha = 0.08 + r() * 0.22;
        g.fillStyle = p[2 + Math.floor(r() * 2)];
        g.beginPath(); g.arc(r() * W, r() * H * 0.75, rad, 0, Math.PI * 2); g.fill();
      }
      g.filter = 'none'; g.globalAlpha = 1;
      // vignette + bottom darkening (like real footage under a lower third)
      const vg = g.createRadialGradient(W / 2, H * 0.45, H * 0.2, W / 2, H * 0.5, W * 0.75);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.6)');
      g.fillStyle = vg; g.fillRect(0, 0, W, H);
      // film grain, deterministic (set "grain": false for smaller GIFs)
      if (sp.grain !== false) {
      const id = g.getImageData(0, 0, W, H), d = id.data;
      let gs = 12345;
      for (let i = 0; i < d.length; i += 4) { gs = (gs * 1103515245 + 12345) & 0x7fffffff; const n = ((gs >> 16) & 15) - 7; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
      g.putImageData(id, 0, 0);
      }
    } else {
      g.fillStyle = bg; g.fillRect(0, 0, W, H);
    }
    // hand the finished picture to an <img>: far cheaper to composite per frame than a live canvas
    return new Promise(res => src.toBlob(b => {
      const im = document.createElement('img');
      im.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:0;transform-origin:50% 45%';
      im.onload = () => res();
      im.src = URL.createObjectURL(b);
      document.body.prepend(im);
      bgCanvas = im;
    }, 'image/png'));
  }
  function drawBg(t) {
    if (!bgCanvas || sp.backgroundZoom === false) return;
    const s = 1.02 + 0.04 * (t / Math.max(duration, 0.1)); // slow push-in, feels like footage
    bgCanvas.style.transform = `scale(${s})`;
  }
  const bgImgPath = PALETTES[sp.background] || !sp.background || /^(#|rgb|hsl|none|transparent)/.test(sp.background) || /^[a-z]+$/i.test(sp.background) ? null : sp.background;
  const domReady = new Promise(r => (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', r) : r()));
  const bgReady = Promise.all([loadImg(bgImgPath), domReady]).then(([im]) => buildBg(im));

  window.LT = {
    sp, W, H, k, side, vside, duration, outStart, inD, outD,
    place, url, loadImg, drawBg,
    ready: Promise.all([fontReady, bgReady]),
    // eased progress through a slice [a,b] of the IN animation (fractions of `in`)
    I: (t, a, b, e) => mg.prog(t - sp.lead, a * inD, (b - a) * inD, e),
    // eased progress through a slice [a,b] of the OUT animation (0 if out is disabled)
    O: (t, a, b, e) => (outD > 0 ? mg.prog(t - outStart, a * outD, (b - a) * outD, e) : 0),
    esc: s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),
  };
})();
