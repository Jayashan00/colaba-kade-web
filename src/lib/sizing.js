// Size charts in centimetres. Each row gives the body measurement the size is cut for,
// and the garment's own chest/waist (laid flat × 2) and length, which the 3D viewer shows.
const R = (size, lo, hi, g, len, extra = {}) => ({ size, lo, hi, g, len, ...extra });
export const CHARTS = {
  'mens-top': { title: "Men's tops", measure: 'chest', gLabel: 'Chest', rows: [R('S', 86, 94, 100, 69), R('M', 94, 102, 108, 72), R('L', 102, 110, 116, 74), R('XL', 110, 118, 124, 76), R('XXL', 118, 126, 132, 78)] },
  collar: { title: "Men's shirts by collar", measure: 'chest', gLabel: 'Chest', note: 'Sizes are the collar in inches.', rows: [R('15', 90, 98, 106, 76), R('15.5', 98, 104, 112, 77), R('16', 104, 110, 118, 78), R('16.5', 110, 117, 124, 79)] },
  waist: { title: "Men's trousers by waist", measure: 'waist', gLabel: 'Waist', note: 'Sizes are the waist in inches.', rows: [R('30', 74, 79, 78, 102), R('32', 79, 84, 83, 103), R('34', 84, 89, 88, 104), R('36', 89, 94, 93, 105), R('38', 94, 100, 98, 106)] },
  'waist-w': { title: "Women's jeans by waist", measure: 'waist', gLabel: 'Waist', note: 'Sizes are the waist in inches.', rows: [R('26', 63, 68, 66, 97), R('28', 68, 73, 71, 98), R('30', 73, 78, 76, 99), R('32', 78, 84, 81, 100)] },
  womens: { title: "Women's tops", measure: 'chest', gLabel: 'Bust', rows: [R('S', 80, 86, 90, 60, { waist: [64, 69], hip: [89, 94] }), R('M', 86, 91, 96, 62, { waist: [69, 74], hip: [94, 99] }), R('L', 91, 97, 102, 64, { waist: [74, 80], hip: [99, 105] }), R('XL', 97, 105, 109, 66, { waist: [80, 88], hip: [105, 112] })] },
  skirt: { title: "Women's skirts", measure: 'waist', gLabel: 'Waist', rows: [R('S', 62, 69, 66, 92), R('M', 69, 74, 72, 93), R('L', 74, 80, 78, 94), R('XL', 80, 88, 85, 95)] },
  'skirt-midi': { title: "Women's midi skirts", measure: 'waist', gLabel: 'Waist', rows: [R('S', 62, 69, 66, 68), R('M', 69, 74, 72, 69), R('L', 74, 80, 78, 70), R('XL', 80, 88, 85, 71)] },
  'womens-bottom': { title: "Women's trousers and leggings", measure: 'waist', gLabel: 'Waist', rows: [R('S', 62, 69, 64, 96), R('M', 69, 74, 70, 97), R('L', 74, 80, 76, 98), R('XL', 80, 88, 83, 99)] },
  kids: { title: 'Kids by age', measure: 'height', gLabel: 'Height', rows: [R('2-3Y', 90, 100, 0, 0), R('4-5Y', 100, 112, 0, 0), R('6-7Y', 112, 124, 0, 0), R('8-9Y', 124, 136, 0, 0)] },
  baby: { title: 'Baby by age', measure: 'height', gLabel: 'Length', rows: [R('0-3M', 48, 62, 0, 0), R('3-6M', 62, 68, 0, 0), R('6-12M', 68, 78, 0, 0)] },
  school: { title: 'School shirts by chest', measure: 'chest', gLabel: 'Chest', note: 'Sizes are the chest in inches.', rows: [R('24', 56, 63, 66, 52), R('26', 63, 68, 71, 55), R('28', 68, 73, 76, 58), R('30', 73, 78, 81, 61), R('32', 78, 85, 87, 64)] },
};
export const inch = (cm) => Math.round(cm / 2.54 * 2) / 2;

// When someone only knows their height and weight, estimate the rest. These are rough averages,
// and the advisor always says when it is working from an estimate.
export function estimate({ who = 'men', height, weight }) {
  const w = Number(weight) || 0, h = Number(height) || 0;
  if (!w) return {};
  const adj = h ? (h - 165) * 0.05 : 0;
  if (who === 'women') return { chest: Math.round(58 + 0.5 * w + adj), waist: Math.round(36 + 0.6 * w), hip: Math.round(62 + 0.6 * w) };
  return { chest: Math.round(60 + 0.5 * w + adj), waist: Math.round(44 + 0.55 * w), hip: Math.round(60 + 0.5 * w) };
}

// → { size, value, estimated, room: 'roomy' | 'regular' | 'close', edge: 'below' | 'above' | null, row }
export function recommend(chartId, profile) {
  const chart = CHARTS[chartId];
  if (!chart || !profile) return null;
  const m = chart.measure;
  let value = Number(profile[m]) || 0, estimated = false;
  if (!value && m !== 'height') { value = estimate(profile)[m] || 0; estimated = !!value; }
  if (!value) return null;
  const rows = chart.rows;
  let i = rows.findIndex((r) => value >= r.lo && value < r.hi), edge = null;
  if (i < 0) { if (value < rows[0].lo) { i = 0; edge = 'below'; } else { i = rows.length - 1; edge = 'above'; } }
  const t0 = (value - rows[i].lo) / (rows[i].hi - rows[i].lo);
  if (!edge && profile.pref === 'relaxed' && t0 > 0.5 && i < rows.length - 1) i++;
  if (!edge && profile.pref === 'snug' && t0 < 0.34 && i > 0) i--;
  const row = rows[i], t = (value - row.lo) / (row.hi - row.lo);
  const room = t < 0.34 ? 'roomy' : t < 0.72 ? 'regular' : 'close';
  return { size: row.size, value, estimated, room, edge, row, measure: m, t: Math.max(0, Math.min(1, t)), ease: row.g ? row.g - value : null };
}
export const ROOM_TEXT = { roomy: 'Roomy on you', regular: 'A regular fit on you', close: 'Close to the body' };
