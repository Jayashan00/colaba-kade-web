# Prepares the demo catalogue photographs.
#   public/products/<code>-<colour>-{main,back,alt}.webp   the studio photographs (on a model), resized
#   public/cutouts/<code>-<colour>-{f,b}.webp              the garment ONLY, front and back, for the 3D view
#   src/data/photos.json                                    which file belongs to which product colour
#
# Sources (real photographs, open licences, see README):
#   Magento "Luma" sample store   github.com/magento/magento2-sample-data            (OSL 3.0 / AFL 3.0)
#   Magento "Venia" sample store  github.com/PMET-public/sample-data-media-venia     (OSL 3.0)
#
# The garment-only cut-outs come from scripts/extract-garments.py, which runs the open U²-Net clothes model over the
# photographs and removes the model, so only the cloth is left. That step is slow, so its results are read from a folder.
# Every colour of a product is the same photograph (the sample stores recolour one shot), so one garment outline serves
# all its colours. A product has one back photograph; for the other colours that back is dyed to the colour (dye.py,
# the same dyeing the shop's product editor uses when a colour is added without new photographs).
#
# usage: python3 scripts/prepare-photos.py <luma repo> <venia repo> <folder of extracted garments> <this project>
import sys, os, json, glob
import numpy as np, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dye import dye, fabric_hex

LUMA, VENIA, CUTS, OUT = sys.argv[1:5]
ONLY = sys.argv[5].split(',') if len(sys.argv) > 5 else None
# product code -> (base colour: the one photographed from the back and run through the clothes model, other colours)
# None = find the other colours on disk
PICK = {
    'ms01': ('blue', None), 'ms06': ('blue', None), 'ms07': ('green', None), 'ms11': ('green', None),
    'mh04': ('green', None), 'mh12': ('green', []), 'mj01': ('yellow', None), 'mj06': ('blue', None), 'mj08': ('gray', None),
    'mp02': ('gray', None), 'mp11': ('brown', None), 'msh06': ('gray', None),
    'ws09': ('blue', None), 'ws10': ('red', None), 'ws12': ('orange', None), 'wt01': ('blue', None), 'wt03': ('red', None),
    'wh06': ('purple', None), 'wh07': ('gray', None), 'wh11': ('blue', None), 'wj02': ('gray', None),
    'wp03': ('blue', None), 'wp05': ('gray', None), 'wp13': ('orange', None),
    'vt08': ('la', None), 'vp04': ('ll', None), 'vp06': ('ly', None), 'vp08': ('rn', None), 'vp12': ('la', None),
    'vsk01': ('la', None), 'vsk02': ('ll', None), 'vsk03': ('pe', None), 'vsk04': ('pe', None), 'vsk06': ('la', None), 'vsk10': ('pe', None),
}
os.makedirs(os.path.join(OUT, 'public/products'), exist_ok=True); os.makedirs(os.path.join(OUT, 'public/cutouts'), exist_ok=True)

def find(code, colour, view):
    names = [f'{code}-{colour}_{view}.jpg'] + ([f'{code}-{colour}_alt1.jpg', f'{code}-{colour}_alternate.jpg'] if view == 'alt' else [])
    for root in ((os.path.join(VENIA, 'catalog/product'),) if code.startswith('v') else (os.path.join(LUMA, 'pub/media/catalog/product'),)):
        for name in names:
            hit = glob.glob(os.path.join(root, '*', '*', name))
            if hit: return hit[0]
    return None

NAMES = [('Black', '#151515'), ('Charcoal', '#38363b'), ('Slate', '#5a6672'), ('Grey', '#9a9a9d'), ('Silver grey', '#a5a2a6'), ('Heather grey', '#85807f'), ('White', '#f2f2f0'), ('Ivory', '#e6d9cf'), ('Sand', '#cfc79a'), ('Latte', '#b3977f'), ('Taupe', '#96806f'), ('Khaki', '#8a7e6a'), ('Cocoa', '#96705f'), ('Brown', '#6b4a2e'), ('Rust', '#9d5b47'),
         ('Navy', '#1c2444'), ('Midnight', '#262336'), ('Royal blue', '#0a4a9c'), ('Indigo', '#2d2f75'), ('Blue', '#0a78c4'), ('Sky blue', '#48a2fd'), ('Powder blue', '#b9cbdd'), ('Teal', '#2fa3aa'), ('Mint', '#96dcc0'), ('Sage', '#b9cfba'), ('Green', '#2f9e55'), ('Forest green', '#04503a'), ('Lime', '#d9e291'), ('Olive', '#5c6442'),
         ('Yellow', '#f0d24a'), ('Butter', '#e6dc95'), ('Amber', '#f3b866'), ('Apricot', '#dc9e65'), ('Orange', '#ee7a2c'), ('Coral', '#ee5a52'), ('Peach', '#ebc4b2'), ('Red', '#c8202c'), ('Maroon', '#86191b'), ('Rose', '#e88b95'), ('Pink', '#f7a3bd'), ('Magenta', '#b82a82'), ('Purple', '#45307a'), ('Lilac', '#c8bfd0'), ('Lavender', '#a99bd6'), ('Mauve', '#8e8595'), ('Cobalt', '#0a2fd0'), ('Light grey', '#d4d4d4'), ('Baby pink', '#f9c5d0'), ('Cream', '#fbd3a2'), ('Sea green', '#5ba284'), ('Ochre', '#c98434'), ('Periwinkle', '#a39bc4'), ('Graphite', '#48465e')]
def lab(hexv): r, g, b = (int(hexv[i:i + 2], 16) for i in (1, 3, 5)); L, a, b2 = cv2.cvtColor(np.uint8([[[b, g, r]]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32); return np.array([L * 100 / 255, a - 128, b2 - 128], np.float32)
NAMES_LAB = [(n, lab(h)) for n, h in NAMES]
def colour_name(hexv, used):
    v = lab(hexv); order = sorted(NAMES_LAB, key=lambda t: float(np.linalg.norm(t[1] - v)))
    for n, _ in order:
        if n not in used: return n
    return order[0][0]
far = lambda a, b: float(np.linalg.norm(lab(a) - lab(b)))

def studio(path):   # the photograph at the working size the garments were extracted at (1000 px high)
    im = cv2.imread(path); h, w = im.shape[:2]; return cv2.resize(im, (round(w * 1000 / h), 1000), interpolation=cv2.INTER_AREA)
def save_photo(path_in, path_out, width=760):
    im = cv2.imread(path_in); h, w = im.shape[:2]; cv2.imwrite(path_out, cv2.resize(im, (width, round(h * width / w)), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 80])
def save_cut(bgra, path):
    a = bgra[:, :, 3]; ys, xs = np.where(a > 20); bgra = bgra[max(0, ys.min() - 4):ys.max() + 5, max(0, xs.min() - 4):xs.max() + 5]
    cv2.imwrite(path, bgra, [cv2.IMWRITE_WEBP_QUALITY, 90])
def locate(base, cut):  # where the extracted garment sits in the photograph it came from
    res = cv2.matchTemplate(base, np.ascontiguousarray(cut[:, :, :3]), cv2.TM_SQDIFF, mask=(cut[:, :, 3] > 250).astype(np.uint8)); _, _, loc, _ = cv2.minMaxLoc(res); return loc

manifest_path = os.path.join(OUT, 'src/data/photos.json')
manifest = json.load(open(manifest_path)) if ONLY and os.path.exists(manifest_path) else {}
for code, (base, others) in PICK.items():
    if ONLY and code not in ONLY: continue
    if others is None:
        root = os.path.join(VENIA, 'catalog/product') if code.startswith('v') else os.path.join(LUMA, 'pub/media/catalog/product')
        others = sorted({os.path.basename(p).split('-')[1].split('_')[0] for p in glob.glob(os.path.join(root, '*', '*', f'{code}-*_main.jpg'))} - {base})[:3 if code.startswith('v') else 2]
    fcut_path, bcut_path = os.path.join(CUTS, f'{code}-{base}_main.png'), os.path.join(CUTS, f'{code}-{base}_back.png')
    main_base = find(code, base, 'main')
    if not (main_base and os.path.exists(fcut_path)): print('skip', code, '(no front garment)'); continue
    base_shot = studio(main_base); fcut = cv2.imread(fcut_path, cv2.IMREAD_UNCHANGED); x0, y0 = locate(base_shot, fcut); fh, fw = fcut.shape[:2]
    figure = lambda im: ((cv2.cvtColor(im, cv2.COLOR_BGR2GRAY) < 236) | (cv2.cvtColor(im, cv2.COLOR_BGR2HSV)[:, :, 1] > 28))
    base_fig = figure(base_shot)
    bcut = cv2.imread(bcut_path, cv2.IMREAD_UNCHANGED) if os.path.exists(bcut_path) else None
    entry, used = [], set()
    for colour in [base] + others:
        main = find(code, colour, 'main')
        if not main: continue
        shot = studio(main)
        if shot.shape != base_shot.shape: continue
        fig = figure(shot); same = (fig & base_fig).sum() / max(1, (fig | base_fig).sum())
        if same < 0.965: print('   ', code, colour, 'is a different photograph, left out'); continue   # some colours were shot separately, in another pose
        front = np.dstack([shot[y0:y0 + fh, x0:x0 + fw], fcut[:, :, 3]])   # the same outline on this colour's photograph
        hexv = fabric_hex(front); name = colour_name(hexv, used); used.add(name); key = name.lower().replace(' ', '-')
        rec = {'name': name, 'hex': hexv, 'front': f'/products/{code}-{key}-main.webp', 'back': '', 'alt': '', 'cut': {'front': f'/cutouts/{code}-{key}-f.webp', 'back': ''}}
        save_photo(main, os.path.join(OUT, 'public', rec['front'][1:])); save_cut(front, os.path.join(OUT, 'public', rec['cut']['front'][1:]))
        own = os.path.join(CUTS, f'{code}-{colour}_back.png'); back = cv2.imread(own, cv2.IMREAD_UNCHANGED) if os.path.exists(own) else bcut
        if back is not None and bcut is not None and (back[:, :, 3] > 128).sum() < 0.6 * (bcut[:, :, 3] > 128).sum(): back = bcut   # that colour's own back did not come out whole
        if back is not None:
            if far(fabric_hex(back), hexv) > 4: back = dye(back, hexv)
            rec['cut']['back'] = f'/cutouts/{code}-{key}-b.webp'; save_cut(back, os.path.join(OUT, 'public', rec['cut']['back'][1:]))
        rec['_src'] = colour; entry.append(rec)
    # the model's back and side photographs exist in one colour only: show them with the colour they really are
    for view in ('back', 'alt'):
        for colour in [base] + others:
            p = find(code, colour, view)
            if not p or not entry: continue
            im = studio(p); crop = im[300:620, im.shape[1] // 2 - 90:im.shape[1] // 2 + 90]; b, g, r = np.median(crop.reshape(-1, 3), axis=0); hx = '#%02x%02x%02x' % (int(r), int(g), int(b))
            best = min(entry, key=lambda e: far(e['hex'], hx))
            if far(best['hex'], hx) < 12 and not best[view]: best[view] = f"/products/{code}-{best['name'].lower().replace(' ', '-')}-{view}.webp"; save_photo(p, os.path.join(OUT, 'public', best[view][1:]))
    for e in entry: e.pop('_src', None)
    manifest[code] = entry; print(code, [(e['name'], e['hex'], bool(e['back']), bool(e['cut']['back'])) for e in entry])
json.dump(manifest, open(manifest_path, 'w'), indent=1)
print(len(manifest), 'products')
