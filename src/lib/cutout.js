'use client';
// Cuts a garment (or the person wearing it) out of an ordinary product photo, on any background,
// so the 3D viewer can use it. The work is done in the browser by a small published model:
// U²-Net-p (Qin et al., Apache-2.0 licence) run with ONNX Runtime Web. Files: /models/u2netp.onnx and /ort/*.
let sessionP = null;
const loadScript = (src) => new Promise((res, rej) => { if (window.ort) return res(); const s = document.createElement('script'); s.src = src; s.async = true; s.onload = () => res(); s.onerror = () => rej(new Error('The cut-out engine could not be loaded.')); document.head.appendChild(s); });
const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = () => rej(new Error('That picture could not be opened.')); i.src = src; });
const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

function getSession() {
  if (!sessionP) {
    sessionP = (async () => {
      const base = window.location.origin;
      await loadScript(base + '/ort/ort.wasm.min.js');
      const ort = window.ort; ort.env.wasm.wasmPaths = base + '/ort/'; ort.env.wasm.numThreads = 1;
      const session = await ort.InferenceSession.create(base + '/models/u2netp.onnx', { executionProviders: ['wasm'] });
      return { ort, session };
    })();
    sessionP.catch(() => { sessionP = null; });
  }
  return sessionP;
}

// → a 320×320 canvas whose alpha channel is the mask (stretch it over the photo), or null when nothing clear was found
export async function salientMask(img) {
  const { ort, session } = await getSession();
  const S = 320, c = canvasOf(S, S), ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, S, S); ctx.drawImage(img, 0, 0, S, S);
  const d = ctx.getImageData(0, 0, S, S).data, n = S * S, x = new Float32Array(3 * n), mean = [0.485, 0.456, 0.406], std = [0.229, 0.224, 0.225];
  for (let i = 0; i < n; i++) for (let ch = 0; ch < 3; ch++) x[ch * n + i] = (d[i * 4 + ch] / 255 - mean[ch]) / std[ch];
  const out = await session.run({ [session.inputNames[0]]: new ort.Tensor('float32', x, [1, 3, S, S]) });
  const y = out[session.outputNames[0]].data;
  let lo = Infinity, hi = -Infinity; for (let i = 0; i < n; i++) { if (y[i] < lo) lo = y[i]; if (y[i] > hi) hi = y[i]; }
  const v = new Float32Array(n); let cover = 0; for (let i = 0; i < n; i++) { v[i] = (y[i] - lo) / (hi - lo + 1e-6); if (v[i] > 0.5) cover++; }
  if (cover / n < 0.03 || cover / n > 0.94) return null;
  // keep the main shape and anything sizeable next to it; drop specks
  const lab = new Int32Array(n); let cur = 0; const sizes = [0];
  for (let p = 0; p < n; p++) { if (v[p] <= 0.5 || lab[p]) continue; cur++; let cnt = 0; const st = [p]; lab[p] = cur; while (st.length) { const s = st.pop(); cnt++; const sx = s % S, sy = (s / S) | 0; if (sx > 0 && v[s - 1] > 0.5 && !lab[s - 1]) { lab[s - 1] = cur; st.push(s - 1); } if (sx < S - 1 && v[s + 1] > 0.5 && !lab[s + 1]) { lab[s + 1] = cur; st.push(s + 1); } if (sy > 0 && v[s - S] > 0.5 && !lab[s - S]) { lab[s - S] = cur; st.push(s - S); } if (sy < S - 1 && v[s + S] > 0.5 && !lab[s + S]) { lab[s + S] = cur; st.push(s + S); } } sizes.push(cnt); }
  const big = Math.max(...sizes);
  const m = ctx.createImageData(S, S);
  for (let p = 0; p < n; p++) { const keep = lab[p] ? sizes[lab[p]] >= big * 0.04 : true; m.data[p * 4 + 3] = keep ? Math.round(Math.max(0, Math.min(1, (v[p] - 0.3) / 0.4)) * 255) : 0; }
  ctx.clearRect(0, 0, S, S); ctx.putImageData(m, 0, 0);
  return c;
}

// Photo (URL or data URL) → { url: transparent cut-out as a data URL, w, h } or null. Used when the shop uploads a product photo.
export async function makeCutout(src, maxSide = 820) {
  const img = await loadImg(src);
  const mask = await salientMask(img); if (!mask) return null;
  const r = Math.min(1, maxSide / Math.max(img.width, img.height)), w = Math.round(img.width * r), h = Math.round(img.height * r);
  const c = canvasOf(w, h), ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high'; try { ctx.filter = `blur(${Math.max(0.6, w / 520)}px)`; } catch { /* not supported */ }
  ctx.drawImage(mask, 0, 0, w, h); ctx.filter = 'none';
  ctx.globalCompositeOperation = 'source-in'; ctx.drawImage(img, 0, 0, w, h); ctx.globalCompositeOperation = 'source-over';
  const d = ctx.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let yy = 0; yy < h; yy += 2) for (let xx = 0; xx < w; xx += 2) if (d[(yy * w + xx) * 4 + 3] > 40) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; }
  if (x1 <= x0 || y1 <= y0) return null;
  const pad = 4; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w, x1 + pad); y1 = Math.min(h, y1 + pad);
  const out = canvasOf(x1 - x0, y1 - y0); out.getContext('2d').drawImage(c, x0, y0, x1 - x0, y1 - y0, 0, 0, x1 - x0, y1 - y0);
  let url = out.toDataURL('image/webp', 0.86); if (!url.startsWith('data:image/webp')) url = out.toDataURL('image/png');
  return { url, w: out.width, h: out.height, hex: fabricColour(out) };
}

// the colour of the cloth, read from the middle of the cut-out (used to suggest the colour swatch)
function fabricColour(c) {
  const w = c.width, h = c.height, x0 = Math.round(w * 0.38), y0 = Math.round(h * 0.4), cw = Math.max(1, Math.round(w * 0.24)), ch = Math.max(1, Math.round(h * 0.22));
  const d = c.getContext('2d', { willReadFrequently: true }).getImageData(x0, y0, cw, ch).data; const r = [], g = [], b = [];
  for (let i = 0; i < d.length; i += 16) if (d[i + 3] > 200) { r.push(d[i]); g.push(d[i + 1]); b.push(d[i + 2]); }
  if (r.length < 12) return '';
  const mid = (a) => a.sort((x, y) => x - y)[a.length >> 1];
  return '#' + [mid(r), mid(g), mid(b)].map((v) => v.toString(16).padStart(2, '0')).join('');
}
