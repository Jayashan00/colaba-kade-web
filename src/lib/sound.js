// A short shop-bell chime made with the Web Audio API (no sound file needed).
let ctx = null;
export function unlockAudio() { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch { /* no audio */ } return ctx?.state === 'running'; }
export const audioReady = () => ctx?.state === 'running';
function bell(t0, freq, dur = 1.1, vol = 0.22) {
  [[1, 1], [2.76, 0.35], [5.4, 0.12]].forEach(([mult, amp]) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = freq * mult;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol * amp, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur / Math.sqrt(mult));
    o.connect(g).connect(ctx.destination); o.start(t0); o.stop(t0 + dur);
  });
}
export function chime(kind = 'order') {
  if (!unlockAudio()) return false;
  const t = ctx.currentTime + 0.02;
  if (kind === 'order') { bell(t, 880); bell(t + 0.22, 1174.7); bell(t + 0.44, 1318.5, 1.5); }
  else if (kind === 'ok') { bell(t, 1046.5, 0.5, 0.14); bell(t + 0.12, 1568, 0.8, 0.14); }
  else bell(t, 660, 0.4, 0.12);
  return true;
}
