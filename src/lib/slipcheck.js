'use client';
// Bank slip helper. It reads the slip in the browser (the open-source Tesseract OCR engine), compares what it finds
// with the order, and lists what matches and what does not. It never approves anything: the owner makes the final call.
//
// How it reads:  1. the picture is cleaned first (enlarged if small, turned to grey, contrast stretched, dark-mode
//                   screenshots inverted)        2. if the result is weak it tries again with the shadows evened out,
//                   then with the picture turned on its side or upside down, and keeps the best reading
// What it looks for: the amount (Rs / LKR in the forms banks print), the shop's account number (also when the bank
//                   masks it as ****7890), the date, a reference number, and whether the same slip was used before.
const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('That file could not be opened as a picture.')); i.src = src; });
const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// fingerprint of the exact file, to catch the same slip being sent for two orders
export function fingerprint(str) { let h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (let i = 0; i < str.length; i += 7) { const ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0'); }

export async function fileToSlip(file) {
  if (!/^image\//.test(file.type)) throw new Error('Choose a photo or screenshot of the slip (JPG or PNG).');
  if (file.size > 12 * 1024 * 1024) throw new Error('That file is over 12 MB. Send a smaller photo.');
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImg(url); const r = Math.min(1, 1500 / Math.max(img.width, img.height));
    const c = canvasOf(Math.round(img.width * r), Math.round(img.height * r)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const dataUrl = c.toDataURL('image/jpeg', 0.84);
    return { dataUrl, hash: fingerprint(dataUrl), w: c.width, h: c.height };
  } finally { URL.revokeObjectURL(url); }
}

// A clearly marked practice slip so the shop can try the whole flow without a real bank payment.
export function makeSampleSlip({ total, bank, name, wrong = false, ref, at = Date.now() }) {
  const W = 820, H = 1040, c = canvasOf(W, H), x = c.getContext('2d');
  const amount = wrong ? Math.max(100, Math.round(total * 0.8 / 100) * 100) : total;
  const d = new Date(at), pad = (n) => String(n).padStart(2, '0');
  const date = `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`, tm = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const refNo = ref || 'DB' + String(Math.floor(100000 + Math.random() * 899999));
  x.fillStyle = '#fbfbf7'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#17324d'; x.fillRect(0, 0, W, 120);
  x.fillStyle = '#fff'; x.font = 'bold 40px Arial, Helvetica, sans-serif'; x.fillText('DEMO BANK', 44, 62);
  x.font = '22px Arial, Helvetica, sans-serif'; x.fillText('Cash deposit slip (sample for testing)', 44, 98);
  x.save(); x.translate(W / 2, H / 2 + 120); x.rotate(-0.5); x.fillStyle = 'rgba(190,30,30,.13)'; x.font = 'bold 120px Arial, Helvetica, sans-serif'; x.textAlign = 'center'; x.fillText('SAMPLE', 0, 0); x.restore();
  const rows = [['Date', `${date}   ${tm}`], ['Reference No', refNo], ['Credit account', bank?.account || '0012 3456 7890'], ['Account name', bank?.holder || 'Kolamba Kade'], ['Depositor', name || 'Customer'], ['Amount (LKR)', `Rs. ${amount.toLocaleString('en-LK', { minimumFractionDigits: 2 })}`]];
  let y = 210;
  rows.forEach(([k, v], i) => { x.fillStyle = '#6a6a66'; x.font = '24px Arial, Helvetica, sans-serif'; x.fillText(k, 44, y); x.fillStyle = '#111'; x.font = (i === 5 ? 'bold 44px ' : 'bold 32px ') + 'Arial, Helvetica, sans-serif'; x.fillText(v, 44, y + (i === 5 ? 56 : 44)); x.strokeStyle = '#d9d9d2'; x.beginPath(); x.moveTo(44, y + (i === 5 ? 82 : 66)); x.lineTo(W - 44, y + (i === 5 ? 82 : 66)); x.stroke(); y += i === 5 ? 130 : 112; });
  x.strokeStyle = '#17324d'; x.lineWidth = 4; x.beginPath(); x.arc(W - 150, H - 150, 78, 0, Math.PI * 2); x.stroke();
  x.fillStyle = '#17324d'; x.textAlign = 'center'; x.font = 'bold 24px Arial, Helvetica, sans-serif'; x.fillText('RECEIVED', W - 150, H - 156); x.font = '20px Arial, Helvetica, sans-serif'; x.fillText(date, W - 150, H - 126); x.textAlign = 'left';
  x.fillStyle = '#8a8a85'; x.font = '19px Arial, Helvetica, sans-serif'; x.fillText('Not a real payment. Made by the shop website for practice.', 44, H - 44);
  const dataUrl = c.toDataURL('image/jpeg', 0.88);
  return { dataUrl, hash: fingerprint(dataUrl), w: W, h: H, sample: true, wrong, ref: refNo };
}

let workerP = null;
function getWorker() {
  if (!workerP) {
    workerP = (async () => {
      const { createWorker } = await import('tesseract.js');
      const base = window.location.origin + '/ocr';
      const w = await createWorker('eng', 1, { workerPath: base + '/worker.min.js', corePath: base + '/tesseract-core-simd-lstm.wasm.js', langPath: base, gzip: true, workerBlobURL: false });
      await w.setParameters({ preserve_interword_spaces: '1', user_defined_dpi: '300' });
      return w;
    })();
    workerP.catch(() => { workerP = null; });
  }
  return workerP;
}

// ---------- 1. clean the picture before reading it ----------
export async function prepareSlip(dataUrl, { rotate = 0, even = false } = {}) {
  const img = await loadImg(dataUrl); const long = Math.max(img.width, img.height);
  const s = long < 1500 ? Math.min(3, 1500 / long) : long > 2300 ? 2300 / long : 1;
  const w = Math.round(img.width * s), h = Math.round(img.height * s), turned = rotate % 180 !== 0;
  const c = canvasOf(turned ? h : w, turned ? w : h), x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high';
  if (even) { try { x.filter = 'blur(1px)'; } catch { /* older browsers: no blur, still works */ } }
  x.translate(c.width / 2, c.height / 2); x.rotate((rotate * Math.PI) / 180); x.drawImage(img, -w / 2, -h / 2, w, h); x.setTransform(1, 0, 0, 1, 0, 0); x.filter = 'none';
  const W = c.width, H = c.height, n = W * H, id = x.getImageData(0, 0, W, H), d = id.data, g = new Uint8Array(n), hist = new Uint32Array(256);
  let sum = 0; for (let i = 0; i < n; i++) { const v = (d[i * 4] * 77 + d[i * 4 + 1] * 150 + d[i * 4 + 2] * 29) >> 8; g[i] = v; hist[v]++; sum += v; }
  const dark = sum / n < 105; // light writing on a dark screen
  let lo = 0, hi = 255, acc = 0; for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc > n * 0.02) { lo = v; break; } }
  acc = 0; for (let v = 255; v >= 0; v--) { acc += hist[v]; if (acc > n * 0.02) { hi = v; break; } }
  const k = 255 / Math.max(40, hi - lo);
  for (let i = 0; i < n; i++) { let v = (g[i] - lo) * k; v = v < 0 ? 0 : v > 255 ? 255 : v; g[i] = dark ? 255 - v : v; }
  if (even) { // compare every pixel with its neighbourhood, which removes shadows and creases on photographed paper
    const iw = W + 1, integ = new Float64Array(iw * (H + 1));
    for (let y = 0; y < H; y++) { let row = 0; for (let xx = 0; xx < W; xx++) { row += g[y * W + xx]; integ[(y + 1) * iw + xx + 1] = integ[y * iw + xx + 1] + row; } }
    const r = Math.max(14, Math.round(Math.max(W, H) / 55)), out = new Uint8Array(n);
    for (let y = 0; y < H; y++) { const y0 = Math.max(0, y - r), y1 = Math.min(H, y + r + 1); for (let xx = 0; xx < W; xx++) { const x0 = Math.max(0, xx - r), x1 = Math.min(W, xx + r + 1); const m = (integ[y1 * iw + x1] - integ[y0 * iw + x1] - integ[y1 * iw + x0] + integ[y0 * iw + x0]) / ((x1 - x0) * (y1 - y0)); const v = g[y * W + xx]; out[y * W + xx] = v < m * 0.84 ? 0 : v > m * 0.96 ? 255 : Math.round(((v - m * 0.84) / (m * 0.12)) * 255); } }
    g.set(out);
  }
  for (let i = 0; i < n; i++) { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = g[i]; d[i * 4 + 3] = 255; }
  x.putImageData(id, 0, 0); return c.toDataURL('image/png');
}

// ---------- 2. pull the facts out of the text ----------
const MONTHS = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
const BANKS = [['Bank of Ceylon', /bank ?of ?ceylon|\bboc\b/i], ['People’s Bank', /people.?s ?bank/i], ['Commercial Bank', /commerc ?ial ?bank|combank/i], ['Hatton National Bank', /hatton ?national|\bhnb\b/i], ['Sampath Bank', /sampath/i], ['Seylan Bank', /seylan/i], ['NDB Bank', /national ?development ?bank|\bndb\b/i], ['DFCC Bank', /\bdfcc\b/i], ['Nations Trust Bank', /nations ?trust|\bntb\b/i], ['Pan Asia Bank', /pan ?asia/i], ['Union Bank', /union ?bank/i], ['National Savings Bank', /national ?savings|\bnsb\b/i], ['Amãna Bank', /am[aã]na ?bank/i], ['Cargills Bank', /cargills ?bank/i], ['Standard Chartered', /standard ?chartered/i], ['HSBC', /\bhsbc\b/i], ['FriMi', /\bfrimi\b/i], ['Genie', /\bgenie\b/i], ['eZ Cash', /\bez ?cash\b/i], ['Demo Bank', /demo ?bank/i]];
const SLIP_WORDS = [/deposit/i, /transfer/i, /transaction|\btxn\b/i, /receipt/i, /amount/i, /account|a\/c|acc\.? ?no/i, /\bbank\b/i, /payment|\bpaid\b/i, /success/i, /credited|debited/i, /beneficiary|payee/i, /ref(erence)?\.? ?(no|number|id)?\b/i, /\bcdm\b|\batm\b/i, /\blkr\b|\brs\b/i];
const KEY_LINE = /(amount|total|paid|deposit|transfer|payment|credited|value|sum)/i, AUX_LINE = /(balance|\bbal\b|available|fee|charge|commission|\btax\b|\bvat\b|stamp|limit)/i;

// repair what OCR commonly gets wrong inside numbers, and tidy the spacing banks use
function tidy(text) {
  return text.replace(/[|_]/g, ' ')
    .replace(/(?<=\d)[Oo](?=[\d,.])|(?<=[\d,.])[Oo](?=\d)/g, '0').replace(/(?<=\d)[lI](?=[\d,.])|(?<=[\d,.])[lI](?=\d)/g, '1').replace(/(?<=\d[,.]?)S(?=\d)/g, '5').replace(/(?<=\d[,.]?)B(?=\d)/g, '8')
    .replace(/(\d),\s(\d{3})(?!\d)/g, '$1,$2').replace(/(\d{3})\s?\.\s(\d{2})(?!\d)/g, '$1.$2').replace(/(\d{3})\s\.(\d{2})(?!\d)/g, '$1.$2')
    .replace(/(?<![\d,.])(\d{1,3}) (\d{3}) (\d{3})\.(\d{2})(?!\d)/g, '$1,$2,$3.$4').replace(/(?<![\d,.])(\d{1,3}) (\d{3})\.(\d{2})(?!\d)/g, '$1,$2.$3')
    .replace(/\b(rs|lkr)\s*[,;:](?=\s*\d)/gi, '$1.');
}
// every figure on a line that can be read as money → { val, strong } (strong = has Rs/LKR, thousands commas or cents)
function moneyOn(line) {
  const out = []; const re = /\d[\d,.]*\d|\d/g; let m;
  while ((m = re.exec(line))) {
    let tok = m[0].replace(/[.,]+$/, ''); const at = m.index, before = line.slice(Math.max(0, at - 8), at), after = line.slice(at + m[0].length, at + m[0].length + 6);
    if (/[\/:\-]$/.test(before) || /^[\/:\-]\d/.test(after) || /[xX*#•]{2,}\s*$/.test(before)) continue; // part of a date, a time or a masked account number
    if (/^\d{1,3}(\.\d{3})+,\d{2}$/.test(tok)) tok = tok.replace(/\./g, '').replace(',', '.'); // 1.640,00
    if (!/^(\d{1,3}(,\d{3})+|\d{1,8})(\.\d{1,2})?$/.test(tok)) continue;
    const val = parseFloat(tok.replace(/,/g, '')); if (!isFinite(val) || val < 50 || val > 5e7) continue;
    const marked = /(rs|lkr|රු)\.?\s*[:=]?\s*$/i.test(before) || /^\s*(lkr|rs\b|\/-|\/=)/i.test(after);
    out.push({ val, strong: marked || /,\d{3}/.test(tok) || /\.\d{2}$/.test(tok), marked });
  }
  return out;
}
function datesIn(t) {
  const out = []; const ok = (y, mo, d) => { if (y < 100) y += 2000; if (y >= 2015 && y <= 2100 && mo >= 0 && mo <= 11 && d >= 1 && d <= 31) out.push(new Date(y, mo, d).getTime()); }; let m;
  const a = /(?<!\d)(\d{1,2})\s?[\/\-.]\s?(\d{1,2})\s?[\/\-.]\s?(\d{4}|\d{2})(?!\d)/g; while ((m = a.exec(t))) ok(+m[3], +m[2] - 1, +m[1]);
  const a2 = /(?<!\d)(\d{1,2})[ \/\-.](\d{1,2})[ \/\-.](20\d{2})(?!\d)/g; while ((m = a2.exec(t))) ok(+m[3], +m[2] - 1, +m[1]);
  const b = /(?<!\d)(20\d{2})\s?[ \/\-.]\s?(\d{1,2})\s?[ \/\-.]\s?(\d{1,2})(?!\d)/g; while ((m = b.exec(t))) ok(+m[1], +m[2] - 1, +m[3]);
  const c = /(?<!\d)(\d{1,2})(?:st|nd|rd|th)?[\s\-\/.,]{0,2}(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s\-\/.,]{0,2}(\d{4}|\d{2})(?!\d)/gi; while ((m = c.exec(t))) ok(+m[3], MONTHS[m[2].toLowerCase()], +m[1]);
  const e = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[\s.]{0,2}(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})(?!\d)/gi; while ((m = e.exec(t))) ok(+m[3], MONTHS[m[1].toLowerCase()], +m[2]);
  return [...new Set(out)];
}

export function readSlip(text) {
  const t = tidy(text || ''), lines = t.split('\n').map((l) => l.trim()).filter(Boolean);
  const strong = [], keyed = [];
  lines.forEach((l, i) => {
    if (AUX_LINE.test(l)) return; const here = moneyOn(l);
    here.filter((x) => x.strong).forEach((x) => strong.push(x.val));
    if (KEY_LINE.test(l)) { let found = here; if (!found.length && lines[i + 1] && !AUX_LINE.test(lines[i + 1]) && !/[a-z]{4,}.*[a-z]{4,}/i.test(lines[i + 1])) found = moneyOn(lines[i + 1]).filter((x) => x.strong); found.forEach((x) => keyed.push(x.val)); }
  });
  const ref = ([...t.matchAll(/(?:ref(?:erence)?|txn|trn|transaction|trace|receipt|slip|seq(?:uence)?|confirmation)\.?[ \t]*(?:no|number|id|code|#)?\.?[ \t]*[:\-#]?(?:[ \t]*\n){0,2}[ \t]*([A-Z0-9][A-Z0-9\-\/]{5,23})/gi)].map((m) => m[1].replace(/[\-\/]+$/, '').toUpperCase()).find((r) => (r.match(/\d/g) || []).length >= 3 && !/^\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}$/.test(r))) || '';
  const digits = t.replace(/\D/g, ''); const masked = [...t.matchAll(/[xX*#•]{2,}[\s\-]*(\d{3,6})(?!\d)/g)].map((m) => m[1]);
  const bank = (BANKS.find(([, re]) => re.test(t)) || [])[0] || '';
  const words = SLIP_WORDS.filter((re) => re.test(t)).length;
  return { money: [...new Set(strong)], keyed: [...new Set(keyed)], lineVal: keyed.length ? keyed[0] : null, dates: datesIn(t), date: datesIn(t)[0] ?? null, ref, digits, masked, bank, words, lower: t.toLowerCase() };
}

// ---------- 3. read (several attempts if needed) and compare with the order ----------
const quality = (r) => (r ? r.confidence * Math.min(1, r.chars / 120) + Math.min(r.read.words, 6) * 4 + (r.read.money.length || r.read.keyed.length ? 12 : 0) : -1);
// one finding from several readings: the clearest reading leads, and other clear readings fill in what it missed
function merge(passes) {
  const best = passes.reduce((a, b) => (quality(b) > quality(a) ? b : a)); const use = [best, ...passes.filter((p) => p !== best && p.confidence >= 50 && p.chars >= 30)];
  const all = (f) => [...new Set(use.flatMap(f))];
  return { text: best.text, confidence: best.confidence, chars: best.chars, first: best.read, keyed: all((p) => p.read.keyed), money: all((p) => p.read.money), dates: all((p) => p.read.dates), masked: all((p) => p.read.masked),
    digits: use.map((p) => p.read.digits).join(' '), lower: use.map((p) => p.read.lower).join('\n'), ref: use.map((p) => p.read.ref).find(Boolean) || '', bank: use.map((p) => p.read.bank).find(Boolean) || '', words: Math.max(...use.map((p) => p.read.words)) };
}
export async function ocrSlip(dataUrl, onStep) {
  const worker = await getWorker(); const passes = [], pics = {};
  const attempt = async (label, key, opts, layout) => {
    onStep?.(label); pics[key] = pics[key] || (await prepareSlip(dataUrl, opts)); await worker.setParameters({ tessedit_pageseg_mode: layout });
    const { data } = await worker.recognize(pics[key]); const text = data.text || '';
    const r = { label, text, confidence: Math.round(data.confidence || 0), chars: text.replace(/\s/g, '').length, read: readSlip(text) }; passes.push(r); return r;
  };
  const enough = () => { const m = merge(passes); return m.confidence >= 70 && m.chars >= 60 && m.keyed.length + m.money.length > 0 && m.dates.length > 0 && m.digits.length >= 8; };
  const weak = () => { const m = merge(passes); return m.confidence < 60 || m.chars < 40 || m.words < 2; };
  try {
    await attempt('Reading the slip', 'plain', {}, '3');                                             // the page as a whole
    // banking apps print labels on the left and values on the right; read row by row so each value stays with its label
    if (!enough() || !merge(passes).ref) await attempt('Reading it again line by line', 'plain', {}, '6');
    if (!enough()) await attempt('Looking for figures the first readings missed', 'plain', {}, '11'); // scattered text
    if (weak()) { // perhaps the photo is on its side or upside down
      for (const rotate of [90, 270, 180]) { const r = await attempt('Trying the slip turned round', 'r' + rotate, { rotate }, '3'); if (r.confidence >= 70 && r.chars >= 60) { if (!enough()) await attempt('Reading it again line by line', 'r' + rotate, { rotate }, '6'); break; } }
    }
    if (weak() || merge(passes).keyed.length + merge(passes).money.length === 0) await attempt('Reading again with the shadows evened out', 'even', { even: true }, '11');
  } finally { await worker.setParameters({ tessedit_pageseg_mode: '3' }).catch(() => {}); }
  return { ...merge(passes), tries: passes.map((p) => ({ label: p.label, confidence: p.confidence, chars: p.chars })) };
}

const dmy = (ts) => new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
// order: { id, total, createdAt }, banks: [{ account, holder }], others: [{ id, hash, ref }]
export async function analyseSlip({ dataUrl, hash, order, banks, others = [], onStep }) {
  let o;
  try { o = await ocrSlip(dataUrl, onStep); }
  catch (e) { return { status: 'review', at: Date.now(), checks: [{ id: 'read', state: 'warn', label: 'The slip could not be read automatically', detail: 'Check it by eye. ' + (e?.message || '') }], text: '', confidence: 0 }; }
  const read = o, { text, confidence, chars, tries } = o; const checks = [];
  const legible = chars > 30 && confidence >= 40;
  const how = tries.length > 1 ? ` (best of ${tries.length} readings)` : '';
  if (!legible) checks.push({ id: 'read', state: 'warn', label: 'Slip is hard to read', detail: 'The photo is blurred, dark or cropped. Check it by eye or ask the customer for a clearer one.' });
  else if (read.words < 2) checks.push({ id: 'read', state: 'warn', label: 'This may not be a payment slip', detail: 'The picture has writing on it, but none of the words a bank slip or transfer receipt normally carries.' });
  else checks.push({ id: 'read', state: 'ok', label: 'Slip is readable', detail: `Read with ${confidence}% confidence${how}${read.bank ? `. Looks like a ${read.bank} slip` : ''}` });

  const total = order.total, near = (list) => (list.length ? list.reduce((a, b) => (Math.abs(b - total) < Math.abs(a - total) ? b : a)) : null);
  const is = (v) => Math.abs(v - total) < 1, onAmountLine = read.keyed.some(is), elsewhere = read.money.some(is);
  const hit = onAmountLine || elsewhere ? total : undefined;
  const shown = hit ?? near(read.first.keyed) ?? near(read.first.money) ?? near(read.keyed) ?? near(read.money);
  const R = (n) => 'Rs ' + n.toLocaleString('en-LK', { maximumFractionDigits: 2 });
  if (onAmountLine || (elsewhere && !read.keyed.length)) checks.push({ id: 'amount', state: 'ok', label: 'Amount matches the order', detail: `${R(total)} found on the slip` });
  else if (elsewhere) checks.push({ id: 'amount', state: 'warn', label: 'Two different amounts on the slip', detail: `${R(total)} is printed on the slip, but the amount line reads ${R(near(read.keyed))}. Check which one was paid.` });
  else if (shown == null) checks.push({ id: 'amount', state: 'warn', label: 'No amount found', detail: `Look for ${R(total)} on the slip yourself.` });
  else if (!legible || confidence < 60) checks.push({ id: 'amount', state: 'warn', label: 'Amount could not be confirmed', detail: `The nearest figure read is ${R(shown)}, but the slip is not clear enough to trust that. The order is ${R(total)}.` });
  else if (shown > total) checks.push({ id: 'amount', state: 'warn', label: 'Paid more than the order', detail: `The slip shows ${R(shown)}; the order is ${R(total)} (over by ${R(shown - total)})` });
  else checks.push({ id: 'amount', state: 'fail', label: 'Amount does not match', detail: `The slip shows ${R(shown)}; the order is ${R(total)} (short by ${R(total - shown)})` });

  const accts = (banks || []).map((b) => ({ no: String(b.account).replace(/\D/g, ''), holder: String(b.holder || '').toLowerCase().trim() })).filter((a) => a.no.length >= 6);
  const full = accts.find((a) => read.digits.includes(a.no) || read.digits.includes(a.no.replace(/^0+/, ''))), tail = !full && accts.find((a) => read.digits.includes(a.no.slice(-6))), mask = !full && !tail && accts.find((a) => read.masked.some((m) => a.no.endsWith(m)));
  const named = accts.some((a) => a.holder.length > 3 && read.lower.includes(a.holder));
  if (full || tail) checks.push({ id: 'account', state: 'ok', label: 'Paid to the shop account', detail: `Account ending ${(full || tail).no.slice(-4)} is on the slip${named ? ', with the account name' : ''}` });
  else if (mask) checks.push({ id: 'account', state: named ? 'ok' : 'warn', label: named ? 'Paid to the shop account' : 'Account number is partly hidden', detail: `The bank shows only the last digits (…${mask.no.slice(-4)}), and they match the shop account${named ? '. The account name matches too' : '. Check the name by eye'}` });
  else checks.push({ id: 'account', state: 'warn', label: 'Shop account number not seen', detail: named ? 'The account name is on the slip but the number could not be read.' : 'The account number could not be found on the slip.' });

  if (read.dates.length) { const when = read.dates.reduce((a, b) => (Math.abs(b - order.createdAt) < Math.abs(a - order.createdAt) ? b : a)), diff = (order.createdAt - when) / 864e5; checks.push(diff > -1.5 && diff < 4 ? { id: 'date', state: 'ok', label: 'Date is recent', detail: dmy(when) } : { id: 'date', state: 'warn', label: 'Date is not close to the order', detail: `Slip is dated ${dmy(when)}; the order was placed on ${dmy(order.createdAt)}` }); }
  else checks.push({ id: 'date', state: 'warn', label: 'No date found', detail: 'Check the date by eye.' });

  const dup = others.find((x) => x.id !== order.id && ((hash && x.hash === hash) || (read.ref && x.ref === read.ref)));
  checks.push(dup ? { id: 'dup', state: 'fail', label: 'This slip was used before', detail: `Same ${dup.hash === hash ? 'picture' : 'reference number'} as order ${dup.id}` } : { id: 'dup', state: 'ok', label: 'Not used for another order', detail: read.ref ? `Reference ${read.ref}` : 'No earlier order has this picture' });
  const status = checks.some((c) => c.state === 'fail') ? 'mismatch' : checks.every((c) => c.state === 'ok') ? 'match' : 'review';
  return { status, at: Date.now(), checks, amount: shown, ref: read.ref, bank: read.bank, confidence, tries, text: text.trim().slice(0, 1200) };
}
