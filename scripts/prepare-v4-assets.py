"""Prepares the banner, tile and extra product photographs used by the storefront.

    python3 scripts/prepare-v4-assets.py <folder of template repos> <luma repo> <this project>

Sources (real photographs, used as placeholders until the shop uploads its own):
  open store templates published on GitHub under github.com/technext
  (cozastore, coloshop, essence, fashi, karl, malefashion, winkel, wish, hexashop, eshopper, estore, eiser, minishop)
  and the Magento "Luma" sample store (bags).
Nothing is drawn or generated here: photographs are cropped, resized, and for products the background is removed.
"""
import json, os, subprocess, sys
import cv2, numpy as np, onnxruntime as ort
from PIL import Image

T, LUMA, PROJ = sys.argv[1], sys.argv[2], sys.argv[3]
PUB = os.path.join(PROJ, 'public')
for d in ('hero', 'tiles', 'products', 'cutouts', 'video'):
    os.makedirs(os.path.join(PUB, d), exist_ok=True)

def src(p):
    return os.path.join(T, p)

def luma(name):
    for root, _, files in os.walk(LUMA):
        if name in files:
            return os.path.join(root, name)
    raise SystemExit('missing ' + name)

def save(im, rel, q=82):
    im.save(os.path.join(PUB, rel), 'WEBP', quality=q, method=5)

def fit(im, w, h, gx=0.5, gy=0.5):
    """Cover-crop to w x h keeping the point (gx, gy) in view."""
    im = im.convert('RGB'); sw, sh = im.size; s = max(w / sw, h / sh)
    im = im.resize((round(sw * s), round(sh * s)), Image.LANCZOS)
    x = round((im.width - w) * gx); y = round((im.height - h) * gy)
    return im.crop((x, y, x + w, y + h))

# ---------- banners and tiles ----------
HERO = [  # full-width slides, kept whole
    ('hero/slide-1', 'coloshop/images/slider_1.jpg'), ('hero/slide-2', 'malefashion/img/hero/hero-1.jpg'),
    ('hero/slide-3', 'cozastore/images/slide-04.jpg'), ('hero/slide-4', 'cozastore/images/slide-03.jpg'),
    ('hero/slide-5', 'cozastore/images/slide-05.jpg'), ('hero/slide-6', 'fashi/img/time-bg.jpg'),
    ('hero/slide-7', 'essence/img/bg-img/bg-1.jpg'), ('hero/slide-8', 'cozastore/images/slide-01.jpg'),
    ('hero/wide-1', 'karl/img/bg-img/bg-5.jpg'),
]
for rel, p in HERO:
    im = Image.open(src(p)).convert('RGB')
    if im.width > 1920: im = im.resize((1920, round(im.height * 1920 / im.width)), Image.LANCZOS)
    save(im, rel + '.webp', 80)

TILES = [  # (file, source, w, h, gravity x, gravity y)
    ('tiles/mosaic-main', 'karl/img/product-img/product-1.jpg', 900, 1000, .5, .12),
    ('tiles/mosaic-women', 'cozastore/images/banner-01.jpg', 1100, 700, .5, .15),
    ('tiles/mosaic-men', 'cozastore/images/banner-02.jpg', 1100, 700, .5, .15),
    ('tiles/cat-women', 'karl/img/product-img/product-4.jpg', 1040, 780, .5, .22),
    ('tiles/cat-men', 'malefashion/img/hero/hero-2.jpg', 1040, 780, .86, .3),
    ('tiles/cat-kids', 'fashi/img/hero-2.jpg', 1040, 780, .9, .5),
    ('tiles/cat-bags', 'wish/images/promo_1.jpg', 1040, 780, .5, .5),
    ('tiles/cat-accessories', 'karl/img/bg-img/bg-2.jpg', 1040, 780, .5, .6),
    ('tiles/cat-dresses', 'wish/images/product_5.jpg', 1040, 780, .5, .3),
    ('tiles/col-office', 'cozastore/images/product-02.jpg', 700, 840, .5, .1),
    ('tiles/col-casual', 'cozastore/images/product-08.jpg', 700, 840, .5, .1),
    ('tiles/col-smart', 'cozastore/images/product-03.jpg', 700, 840, .5, .1),
    ('tiles/col-denim', 'cozastore/images/product-07.jpg', 700, 840, .5, .1),
    ('tiles/menu-women', 'cozastore/images/product-01.jpg', 560, 760, .5, .1),
    ('tiles/menu-men', 'cozastore/images/product-11.jpg', 560, 760, .5, .1),
    ('tiles/menu-kids', 'eshopper/img/product-2.jpg', 560, 760, .5, .1),
    ('tiles/menu-accessories', 'karl/img/bg-img/bg-3.jpg', 560, 760, .62, .4),
    ('tiles/mens-block', 'karl/img/product-img/product-6.jpg', 900, 1080, .5, .15),
    ('tiles/popup', 'cozastore/images/product-05.jpg', 640, 820, .5, .1),
]
for rel, p, w, h, gx, gy in TILES:
    im = Image.open(src(p)); print(rel, im.size)
    save(fit(im, w, h, gx, gy), rel + '.webp')

# ---------- background removal (U2-Net small, then GrabCut for a clean edge) ----------
SESS = ort.InferenceSession(os.path.join(PUB, 'models', 'u2netp.onnx'), providers=['CPUExecutionProvider'])

def saliency(bgr):
    x = cv2.resize(bgr, (320, 320), interpolation=cv2.INTER_AREA)[:, :, ::-1].astype(np.float32) / 255
    x = ((x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]).transpose(2, 0, 1)[None].astype(np.float32)
    m = SESS.run(None, {SESS.get_inputs()[0].name: x})[0][0, 0]
    m = (m - m.min()) / (m.max() - m.min() + 1e-6)
    return cv2.resize(m, (bgr.shape[1], bgr.shape[0]), interpolation=cv2.INTER_CUBIC)

def cutout(path, max_side=900, plain=False):
    im = Image.open(path)
    if im.mode == 'RGBA':  # already cut out by its publisher
        bg = Image.new('RGB', im.size, (255, 255, 255)); bg.paste(im, mask=im.split()[3]); im = bg
    bgr = cv2.cvtColor(np.asarray(im.convert('RGB')), cv2.COLOR_RGB2BGR)
    s = max_side / max(bgr.shape[:2])
    if s < 1: bgr = cv2.resize(bgr, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    sal = saliency(bgr)
    if plain:  # product on a flat light backdrop: anything clearly different from the backdrop is the product
        edge = np.concatenate([bgr[:6].reshape(-1, 3), bgr[-6:].reshape(-1, 3), bgr[:, :6].reshape(-1, 3), bgr[:, -6:].reshape(-1, 3)])
        back = np.median(edge, axis=0)
        diff = np.abs(bgr.astype(np.int16) - back).max(axis=2)
        sal = np.maximum(sal, (diff > 26).astype(np.float32) * 0.9) * (cv2.dilate((sal > 0.2).astype(np.uint8), np.ones((41, 41), np.uint8)) > 0)
    mask = np.full(bgr.shape[:2], cv2.GC_PR_BGD, np.uint8)
    mask[sal > 0.35] = cv2.GC_PR_FGD; mask[sal > 0.85] = cv2.GC_FGD; mask[sal < 0.04] = cv2.GC_BGD
    try:
        cv2.grabCut(bgr, mask, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
        a = np.isin(mask, (cv2.GC_FGD, cv2.GC_PR_FGD)).astype(np.uint8)
    except cv2.error:
        a = (sal > 0.5).astype(np.uint8)
    n, lab, stats, _ = cv2.connectedComponentsWithStats(a)
    if n > 1:
        big = stats[1:, cv2.CC_STAT_AREA].max()
        keep = [i for i in range(1, n) if stats[i, cv2.CC_STAT_AREA] > 0.04 * big]
        a = np.isin(lab, keep).astype(np.uint8)
    a = cv2.GaussianBlur(a.astype(np.float32) * 255, (0, 0), 1.1)
    a = np.clip((a - 96) * 2.2, 0, 255).astype(np.uint8)
    ys, xs = np.where(a > 20); pad = 6
    y0, y1, x0, x1 = max(ys.min() - pad, 0), min(ys.max() + pad, a.shape[0]), max(xs.min() - pad, 0), min(xs.max() + pad, a.shape[1])
    rgba = np.dstack([bgr[:, :, ::-1], a])[y0:y1, x0:x1]
    return Image.fromarray(rgba, 'RGBA')

def cloth_hex(rgba):
    a = np.asarray(rgba); px = a[a[:, :, 3] > 200][:, :3].astype(np.float32)
    if not len(px): return '#888888'
    q = (px // 24).astype(np.int32); key = q[:, 0] * 400 + q[:, 1] * 20 + q[:, 2]
    vals, counts = np.unique(key, return_counts=True); top = vals[counts.argmax()]
    c = px[key == top].mean(axis=0)
    return '#%02x%02x%02x' % tuple(int(v) for v in c)

# ---------- extra products ----------
# (code, colour name, photo, kind)  kind: 'cut' = product on a plain backdrop, gets a cut-out for 3D and the showcases;
#                                         'model' = worn by a person, photo only
EXTRA = [
    ('bg01', 'Black', luma('wb01-black-0.jpg'), 'cut'), ('bg02', 'Lilac', luma('wb03-purple-0.jpg'), 'cut'),
    ('bg03', 'Grey', luma('wb04-blue-0.jpg'), 'cut'), ('bg04', 'Khaki', luma('wb07-brown-0.jpg'), 'cut'),
    ('bg05', 'Navy', luma('mb01-blue-0.jpg'), 'cut'), ('bg06', 'Black', luma('mb04-black-0.jpg'), 'cut'),
    ('bg07', 'Berry', src('eiser/img/product/feature-product/f-p-2.jpg'), 'cut'),
    ('sh01', 'White', src('eiser/img/product/feature-product/f-p-1.jpg'), 'cut'),
    ('sh03', 'Navy', src('malefashion/img/banner/banner-3.jpg'), 'cut'),
    ('ac01', 'Black', src('cozastore/images/banner-03.jpg'), 'cut'),
    ('ac02', 'Brown', src('cozastore/images/product-12.jpg'), 'cut'),
    ('ac03', 'Amber', src('malefashion/img/banner/banner-2.jpg'), 'cut'),
    ('kn01', 'Green', src('estore/assets/img/categori/product2.png'), 'cut'),
    ('kn02', 'Yellow', src('estore/assets/img/categori/product3.png'), 'cut'),
    ('kn03', 'Grey', src('estore/assets/img/categori/product4.png'), 'cut'),
    ('kn04', 'Denim', src('estore/assets/img/categori/product6.png'), 'cut'),
    ('kn05', 'Check', src('estore/assets/img/categori/product1.png'), 'cut'),
    ('dr01', 'Blue', src('essence/img/product-img/product-1.jpg'), 'model'),
    ('dr02', 'Sand', src('essence/img/product-img/product-2.jpg'), 'model'),
    ('dr03', 'Green', src('essence/img/product-img/product-3.jpg'), 'model'),
    ('dr04', 'Black', src('essence/img/product-img/product-4.jpg'), 'model'),
    ('dr05', 'Coral', src('essence/img/product-img/product-5.jpg'), 'model'),
    ('dr06', 'Grey', src('essence/img/product-img/product-7.jpg'), 'model'),
    ('dr07', 'Wine', src('essence/img/product-img/product-8.jpg'), 'model'),
    ('kd01', 'Denim', src('eshopper/img/product-2.jpg'), 'model'),
    ('kd02', 'Print', src('eshopper/img/product-5.jpg'), 'model'),
    ('kd03', 'Blue', src('eshopper/img/product-8.jpg'), 'model'),
]
HEX = {'bg02': '#b9b3dc', 'bg03': '#8f9399', 'bg04': '#8a7a5c', 'bg05': '#2a3050', 'bg07': '#a83a62', 'sh01': '#f2f2f2', 'kn05': '#7a6a58'}
photos_path = os.path.join(PROJ, 'src', 'data', 'photos.json')
photos = json.load(open(photos_path))
for code, colour, path, kind in EXTRA:
    slug = colour.lower()
    im = Image.open(path)
    entry = {'name': colour, 'hex': '#888888', 'front': f'/products/{code}-{slug}-main.webp', 'back': '', 'alt': ''}
    if kind == 'cut':
        c = cutout(path, plain=True)
        save(c, f'cutouts/{code}-{slug}-f.webp', 88)
        entry['hex'] = HEX.get(code) or cloth_hex(c); entry['cut'] = {'front': f'/cutouts/{code}-{slug}-f.webp', 'back': ''}
        # shop photo: the product centred on the light studio grey the other photos use
        card = Image.new('RGB', (760, 943), (240, 240, 240)); t = c.copy(); t.thumbnail((600, 720), Image.LANCZOS)
        card.paste(t, ((760 - t.width) // 2, (943 - t.height) // 2), t); save(card, f'products/{code}-{slug}-main.webp')
    else:
        save(fit(im, 760, 943, .5, .12), f'products/{code}-{slug}-main.webp')
        a = np.asarray(fit(im, 60, 60, .5, .45))[20:40, 20:40].reshape(-1, 3).mean(axis=0)
        entry['hex'] = '#%02x%02x%02x' % tuple(int(v) for v in a)
    photos[code] = [entry]; print(code, colour, kind, entry['hex'])
json.dump(photos, open(photos_path, 'w'), indent=1)

# model for the "Trending" block, cut out so the moving word can pass behind her
save(cutout(src('cozastore/images/product-04.jpg'), max_side=1200), 'tiles/trending-model.webp', 88)

# ---------- hero film: a slow reel cut from four photographs ----------
shots = ['karl/img/bg-img/bg-3.jpg', 'winkel/images/bg_5.jpg', 'karl/img/bg-img/bg-5.jpg', 'winkel/images/bg_4.jpg']
W, H, SEC, FADE, FPS = 1280, 720, 5, 1, 25
tmp = os.path.join(PUB, 'video', '_tmp'); os.makedirs(tmp, exist_ok=True)
inputs, filt = [], []
for i, p in enumerate(shots):
    f = os.path.join(tmp, f's{i}.png'); fit(Image.open(src(p)), W * 2, H * 2, .5, .3).save(f)
    inputs += ['-i', f]
    z = "'1.00+0.10*on/%d'" % (SEC * FPS) if i % 2 == 0 else "'1.10-0.10*on/%d'" % (SEC * FPS)
    filt.append(f"[{i}:v]zoompan=z={z}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={SEC * FPS}:s={W}x{H}:fps={FPS},format=yuv420p[v{i}]")
chain, last = [], 'v0'
for i in range(1, len(shots)):
    out = f'x{i}'; chain.append(f"[{last}][v{i}]xfade=transition=fade:duration={FADE}:offset={i * (SEC - FADE)}[{out}]"); last = out
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(filt + chain), '-map', f'[{last}]',
                '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', os.path.join(PUB, 'video', 'hero.mp4')], check=True)
save(fit(Image.open(src(shots[0])), W, H, .5, .3), 'video/hero-poster.webp', 80)
for f in os.listdir(tmp): os.remove(os.path.join(tmp, f))
os.rmdir(tmp)
print('done')
