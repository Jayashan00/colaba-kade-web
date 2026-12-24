// Colour helpers: grouping swatches into families for the filter, and judging how two garments go together.
export function hsl(hex) {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  let h = 0; const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (d) { if (max === r) h = ((g - b) / d) % 6; else if (max === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; }
  return { h: (h * 60 + 360) % 360, s, l };
}
export const FAMILIES = [['Black', '#1b1b1d'], ['White', '#f4f4f0'], ['Grey', '#8e9299'], ['Beige', '#d8c9a8'], ['Brown', '#6b3a1e'], ['Red', '#b5282e'], ['Pink', '#f29bb7'], ['Purple', '#7b4fa3'], ['Blue', '#2e5fa3'], ['Green', '#1f6b4f'], ['Yellow', '#f4c531']];
export function family(hex) {
  const { h, s, l } = hsl(hex);
  if (l < 0.16) return 'Black';
  if (l > 0.9 && s < 0.35) return 'White';
  if (s < 0.14) return 'Grey';
  if (h < 50 && h >= 18 && l < 0.42) return 'Brown';
  if (h >= 28 && h < 62 && s < 0.5 && l > 0.6) return 'Beige';
  if (h < 14 || h >= 345) return l > 0.68 ? 'Pink' : 'Red';
  if (h < 34) return l < 0.45 ? 'Brown' : 'Yellow';
  if (h < 68) return 'Yellow';
  if (h < 185) return 'Green';
  if (h < 262) return 'Blue';
  if (h < 315) return 'Purple';
  return 'Pink';
}
const neutral = (c) => c.s < 0.2 || c.l < 0.17 || c.l > 0.9 || (c.h > 200 && c.h < 240 && c.l < 0.32) || (c.h > 28 && c.h < 60 && c.s < 0.5);
// → { score 0..1, label }
export function pair(hexA, hexB) {
  const a = hsl(hexA), b = hsl(hexB);
  const d = Math.min(Math.abs(a.h - b.h), 360 - Math.abs(a.h - b.h));
  const na = neutral(a), nb = neutral(b);
  if (na && nb) return Math.abs(a.l - b.l) > 0.25 ? { score: 0.9, label: 'Classic pair' } : { score: 0.7, label: 'Tone on tone' };
  if (na || nb) return { score: 0.95, label: 'Easy match' };
  if (d < 28) return Math.abs(a.l - b.l) > 0.15 ? { score: 0.8, label: 'Tone on tone' } : { score: 0.5, label: 'Very close shades' };
  if (d > 150) return { score: 0.75, label: 'Bold contrast' };
  if (d > 100) return { score: 0.6, label: 'Colourful' };
  return { score: 0.35, label: 'A loud mix' };
}
export const readableOn = (hex) => (hsl(hex).l > 0.6 ? '#000' : '#fff');
