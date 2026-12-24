# The same dyeing as src/lib/garment.js (recolour), for preparing the demo photos.
import numpy as np, cv2
_LIN = np.array([(v / 255 / 12.92) if v / 255 <= 0.04045 else ((v / 255 + 0.055) / 1.055) ** 2.4 for v in range(256)], np.float32)
def _unlin(x): x = np.clip(x, 0, 1); return np.where(x <= 0.0031308, 12.92 * x, 1.055 * np.power(x, 1 / 2.4) - 0.055)
def hex_rgb(h): return [int(h[i:i + 2], 16) for i in (1, 3, 5)]
def dominant(bgra):
    """Most common fabric colour (as the browser code finds it): the fullest 4-bit colour bucket."""
    a = bgra[:, :, 3] >= 200; px = bgra[a][:, :3]
    if len(px) == 0: return (128, 128, 128)
    k = (px[:, 2].astype(np.int32) >> 4 << 8) | (px[:, 1].astype(np.int32) >> 4 << 4) | (px[:, 0].astype(np.int32) >> 4)
    best = np.bincount(k).argmax(); sel = px[k == best]; b, g, r = sel.mean(0); return (r, g, b)
def dye(bgra, to_hex, frm=None):
    out = bgra.copy(); frm = frm or dominant(bgra); t = _LIN[np.array(hex_rgb(to_hex))]; f = _LIN[np.clip(np.round(frm), 0, 255).astype(int)]
    Y = lambda r, g, b: 0.2126 * r + 0.7152 * g + 0.0722 * b
    Yf = max(0.004, Y(*f)); Yt = Y(*t); fs = f.sum() + 1e-4; c = f / fs
    r, g, b = _LIN[bgra[:, :, 2]], _LIN[bgra[:, :, 1]], _LIN[bgra[:, :, 0]]; y = Y(r, g, b); s = r + g + b + 1e-4
    shade = np.minimum(2.6, y / Yf)
    # is this pixel the cloth, or a print / zip / label on it?  judged by hue and saturation, so shadows still count as cloth
    mx, mn = np.maximum(np.maximum(r, g), b), np.minimum(np.minimum(r, g), b); sp = (mx - mn) / (mx + 1e-4); sf = (f.max() - f.min()) / (f.max() + 1e-4)
    if sf > 0.25:
        hue = lambda R, G, B: np.arctan2(1.7320508 * (G - B), 2 * R - G - B)
        dh = np.abs(np.angle(np.exp(1j * (hue(r, g, b) - hue(*f)))))
        w = (1 - np.clip((dh - 0.5) / 0.3, 0, 1)) * np.clip((sp - 0.22 * sf) / (0.25 * sf), 0, 1)
    else: w = 1 - np.clip((sp - sf - 0.22) / 0.16, 0, 1)
    w = np.where(y < 0.012, 1.0, w)
    if Yf > 0.06: w = w * np.clip((shade - 0.07) / 0.12, 0, 1)
    lift = np.where(shade > 1, (shade - 1) * 0.05 * (1 - Yt), 0)
    for i, (ch, tv) in enumerate(((r, t[0]), (g, t[1]), (b, t[2]))):
        out[:, :, 2 - i] = np.round(255 * _unlin(ch + (tv * shade + lift - ch) * w)).astype(np.uint8)
    return out
def fabric_hex(bgra):
    """The cloth colour read from the middle of a cut-out."""
    a = bgra[:, :, 3]; ys, xs = np.where(a > 200)
    if len(ys) == 0: return '#888888'
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max(); cy0, cy1 = int(y0 + (y1 - y0) * 0.38), int(y0 + (y1 - y0) * 0.62); cx0, cx1 = int(x0 + (x1 - x0) * 0.4), int(x0 + (x1 - x0) * 0.6)
    reg = bgra[cy0:cy1, cx0:cx1]; m = reg[:, :, 3] > 200
    if m.sum() < 20: r, g, b = dominant(bgra); return '#%02x%02x%02x' % (int(r), int(g), int(b))
    b, g, r = np.median(reg[m][:, :3], axis=0); return '#%02x%02x%02x' % (int(r), int(g), int(b))
