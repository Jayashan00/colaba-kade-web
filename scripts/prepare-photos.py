# Prepares the demo catalogue photographs: resized product photos, and transparent cut-outs for the 3D viewer.
# Source: the open Magento "Luma" sample store (github.com/magento/magento2-sample-data, AFL 3.0 / OSL 3.0).
# usage: python3 scripts/prepare-photos.py <path to magento2-sample-data> <path to this project>
import sys, os, json, glob
import numpy as np, cv2

SRC, OUT = sys.argv[1], sys.argv[2]
MEDIA = os.path.join(SRC, 'pub/media/catalog/product')
PICK = {  # product code -> colours, the one photographed from the back first
    'ms01': ['blue', 'brown', 'black'], 'ms06': ['blue', 'green', 'yellow'], 'ms07': ['green', 'black'], 'ms11': ['green', 'blue', 'yellow'],
    'mh01': ['gray', 'black', 'orange'], 'mh09': ['blue', 'green', 'red'], 'mh12': ['green', 'blue', 'red'], 'mh04': ['green', 'yellow'],
    'mj01': ['yellow', 'orange', 'red'], 'mj06': ['blue', 'green', 'purple'], 'mj08': ['gray', 'blue', 'green'],
    'mp02': ['gray', 'blue', 'red'], 'mp11': ['brown', 'blue', 'green'], 'mp08': ['green', 'blue', 'red'], 'msh06': ['gray', 'blue', 'red'], 'msh10': ['blue', 'green', 'purple'],
    'ws01': ['black', 'green', 'yellow'], 'ws03': ['red', 'blue', 'green'], 'ws10': ['red', 'green', 'yellow'], 'ws11': ['yellow', 'green', 'orange'],
    'wh01': ['green', 'orange', 'purple'], 'wh02': ['blue', 'green', 'orange'], 'wh09': ['purple', 'green', 'red'],
    'wj01': ['red', 'blue', 'yellow'], 'wj06': ['purple', 'blue', 'green'], 'wj07': ['purple', 'orange', 'red'], 'wj09': ['green', 'blue', 'gray'],
    'wp03': ['blue', 'black', 'purple'], 'wp05': ['gray', 'blue', 'red'], 'wp13': ['orange', 'blue', 'green'],
}
only = sys.argv[3].split(',') if len(sys.argv) > 3 else None
os.makedirs(os.path.join(OUT, 'public/products'), exist_ok=True); os.makedirs(os.path.join(OUT, 'public/cutouts'), exist_ok=True)

def find(code, colour, view):
    for name in ([f'{code}-{colour}_{view}.jpg'] + ([f'{code}-{colour}_alternate.jpg'] if view == 'alt1' else [])):
        hit = glob.glob(os.path.join(MEDIA, '*', '*', name))
        if hit: return hit[0]
    return None

def cutout(img):
    """Person-and-garment cut-out from a studio photo on a white backdrop (GrabCut seeded from 'clearly not white')."""
    h, w = img.shape[:2]; s = 520 / max(h, w); small = cv2.resize(img, (round(w * s), round(h * s)), interpolation=cv2.INTER_AREA)
    mn, mx = small.min(axis=2).astype(np.int16), small.max(axis=2).astype(np.int16)
    dark, sat = 255 - mn, mx - mn
    sure_fg = (dark > 70) | (sat > 55)
    near_white = ((dark < 14) & (sat < 12)).astype(np.uint8)
    # background = near-white pixels connected to the frame
    ff = near_white.copy(); hh, ww = ff.shape; mask2 = np.zeros((hh + 2, ww + 2), np.uint8)
    for x in range(0, ww, 4):
        for y in (0, hh - 1):
            if ff[y, x] == 1: cv2.floodFill(ff, mask2, (x, y), 2)
    for y in range(0, hh, 4):
        for x in (0, ww - 1):
            if ff[y, x] == 1: cv2.floodFill(ff, mask2, (x, y), 2)
    sure_bg = ff == 2
    m = np.full((hh, ww), cv2.GC_PR_FGD, np.uint8); m[near_white == 1] = cv2.GC_PR_BGD; m[sure_bg] = cv2.GC_BGD; m[cv2.erode(sure_fg.astype(np.uint8), np.ones((3, 3), np.uint8)) == 1] = cv2.GC_FGD
    cv2.grabCut(small, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    fg = ((m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD)).astype(np.uint8)
    n, lab, stats, _ = cv2.connectedComponentsWithStats(fg, 8)
    keep = np.zeros_like(fg); big = stats[1:, cv2.CC_STAT_AREA].max() if n > 1 else 0
    for i in range(1, n):
        if stats[i, cv2.CC_STAT_AREA] > max(60, big * 0.02): keep[lab == i] = 1
    keep = cv2.morphologyEx(keep, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    a = cv2.resize(keep.astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
    a = cv2.GaussianBlur(a, (0, 0), 1.6); a = np.clip((a - 0.38) / 0.24, 0, 1)
    return (a * 255).astype(np.uint8)

def swatch(img, alpha):
    ys, xs = np.where(alpha > 200); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    cy0, cy1 = int(y0 + (y1 - y0) * 0.38), int(y0 + (y1 - y0) * 0.62); cx0, cx1 = int(x0 + (x1 - x0) * 0.4), int(x0 + (x1 - x0) * 0.6)
    reg = img[cy0:cy1, cx0:cx1].reshape(-1, 3); am = alpha[cy0:cy1, cx0:cx1].reshape(-1) > 200
    b, g, r = np.median(reg[am], axis=0) if am.sum() > 20 else (128, 128, 128)
    return '#%02x%02x%02x' % (int(r), int(g), int(b))

NAMES = [('Black', '#151515'), ('Charcoal', '#3d3a40'), ('Grey', '#9a9a9d'), ('Heather grey', '#85807f'), ('White', '#f2f2f0'), ('Sand', '#cdb99b'), ('Khaki', '#8c806d'), ('Brown', '#6b4a2e'), ('Navy', '#1c2444'), ('Royal blue', '#143c96'), ('Indigo', '#2e2c78'), ('Blue', '#0f6fc5'), ('Sky blue', '#5ab0ea'), ('Teal', '#2fa3aa'), ('Dark green', '#033d22'), ('Green', '#0c7a54'), ('Mint', '#8fd6b8'), ('Yellow', '#ece394'), ('Mustard', '#e0a45c'), ('Orange', '#ef8a3a'), ('Red', '#c22a2a'), ('Maroon', '#7f1a1c'), ('Coral', '#e0707a'), ('Pink', '#f79aa8'), ('Magenta', '#a23c7c'), ('Purple', '#4a3384'), ('Lavender', '#b3a8e2')]
def lab(hexv): r, g, b = (int(hexv[i:i + 2], 16) for i in (1, 3, 5)); return cv2.cvtColor(np.uint8([[[b, g, r]]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)
NAMES_LAB = [(n, lab(h)) for n, h in NAMES]
def colour_name(hexv, used):
    v = lab(hexv); order = sorted(NAMES_LAB, key=lambda t: float(np.linalg.norm(t[1] - v)))
    for n, _ in order:
        if n not in used: return n
    return order[0][0]

def save_photo(img, path, width=760):
    h, w = img.shape[:2]; r = width / w; im = cv2.resize(img, (width, round(h * r)), interpolation=cv2.INTER_AREA)
    cv2.imwrite(path, im, [cv2.IMWRITE_WEBP_QUALITY, 80])

def save_cut(img, alpha, path, height=860):
    ys, xs = np.where(alpha > 30); pad = 6
    y0, y1, x0, x1 = max(0, ys.min() - pad), min(img.shape[0], ys.max() + pad), max(0, xs.min() - pad), min(img.shape[1], xs.max() + pad)
    rgba = np.dstack([img, alpha])[y0:y1, x0:x1]; r = min(1, height / rgba.shape[0])
    rgba = cv2.resize(rgba, (round(rgba.shape[1] * r), round(rgba.shape[0] * r)), interpolation=cv2.INTER_AREA)
    cv2.imwrite(path, rgba, [cv2.IMWRITE_WEBP_QUALITY, 82])

manifest_path = os.path.join(OUT, 'src/data/photos.json')
manifest = json.load(open(manifest_path)) if only and os.path.exists(manifest_path) else {}
for code, colours in PICK.items():
    if only and code not in only: continue
    entry = []
    for colour in colours:
        main = find(code, colour, 'main')
        if not main: print('missing', code, colour); continue
        img = cv2.imread(main); a = cutout(img); base = f'{code}-{colour}'
        hx = swatch(img, a); c = {'name': colour_name(hx, [e['name'] for e in entry]), 'hex': hx, 'front': f'/products/{base}-main.webp', 'back': '', 'alt': '', 'cut': {'front': f'/cutouts/{base}-f.webp', 'back': ''}}
        save_photo(img, os.path.join(OUT, 'public', c['front'][1:])); save_cut(img, a, os.path.join(OUT, 'public', c['cut']['front'][1:]))
        back = find(code, colour, 'back')
        if back:
            bi = cv2.imread(back); c['back'] = f'/products/{base}-back.webp'; c['cut']['back'] = f'/cutouts/{base}-b.webp'
            save_photo(bi, os.path.join(OUT, 'public', c['back'][1:])); save_cut(bi, cutout(bi), os.path.join(OUT, 'public', c['cut']['back'][1:]))
        alt = find(code, colour, 'alt1')
        if alt: c['alt'] = f'/products/{base}-alt.webp'; save_photo(cv2.imread(alt), os.path.join(OUT, 'public', c['alt'][1:]))
        entry.append(c)
    manifest[code] = entry; print(code, [c['name'] + ' ' + c['hex'] for c in entry], flush=True)
json.dump(manifest, open(manifest_path, 'w'), indent=1)

# The sample store photographed each garment from the back in ONE colour only, and that colour is not always one of the
# colours on sale. A back photo is kept only for the colour it really shows; otherwise it is removed, so the gallery and
# the 3D view never show a back that does not match the front.
def centre_lab(path):
    im = cv2.imread(path, cv2.IMREAD_UNCHANGED); a = im[:, :, 3]; hx = swatch(im[:, :, :3], a); return lab(hx)
for code, entry in manifest.items():
    backs = [c for c in entry if c['cut']['back']]
    for owner in backs:
        bpath = os.path.join(OUT, 'public', owner['cut']['back'][1:])
        if not os.path.exists(bpath): continue
        bl = centre_lab(bpath)
        scored = sorted(((float(np.linalg.norm(centre_lab(os.path.join(OUT, 'public', c['cut']['front'][1:])) - bl)), c) for c in entry), key=lambda t: t[0])
        dist, best = scored[0]; photo, cut = owner['back'], owner['cut']['back']
        owner['back'] = ''; owner['cut']['back'] = ''
        if dist < 22: best['back'] = photo; best['cut']['back'] = cut; print(code, 'back photo shows', best['name'], round(dist, 1))
        else:
            for f in (photo, cut):
                p = os.path.join(OUT, 'public', f[1:])
                if os.path.exists(p): os.remove(p)
            print(code, 'back photo matches no colour on sale, removed', round(dist, 1))
for code in manifest: manifest[code].sort(key=lambda c: 0 if c['cut']['back'] else 1)  # the colour with a back photo leads
json.dump(manifest, open(manifest_path, 'w'), indent=1)
