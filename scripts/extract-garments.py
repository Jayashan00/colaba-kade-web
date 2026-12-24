# Takes the model out of a studio photograph and keeps ONLY the garment, for the 3D view.
# It runs the open U²-Net clothes model (Apache-2.0, packaged by the rembg project):
#   https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2net_cloth_seg.onnx   (176 MB, not shipped with the site)
# The model labels every pixel as background, upper-body garment, lower-body garment or full-body garment.
#
# usage: python3 scripts/extract-garments.py <u2net_cloth_seg.onnx> <out folder> <kind> <photo> [<photo> ...]
#        kind = top | bottom | dress
# Each result is a PNG of the garment on a transparent background, 1000 px photo height, cropped to the garment.
# scripts/prepare-photos.py then turns those into the files the shop uses.
#
# This is the step the browser cannot do (the model is too large to run on a shop computer), so in the preview the
# shop uploads photographs of the garment on its own. In the full build this script runs on the server on upload.
import sys, os, numpy as np, cv2, onnxruntime as ort

MODEL, OUT, KIND, PHOTOS = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
os.makedirs(OUT, exist_ok=True)
sess = ort.InferenceSession(MODEL, providers=['CPUExecutionProvider'])

def classes(bgr):
    rgb = cv2.cvtColor(cv2.resize(bgr, (768, 768), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB).astype(np.float32) / 255
    x = ((rgb - (0.485, 0.456, 0.406)) / (0.229, 0.224, 0.225)).transpose(2, 0, 1)[None].astype(np.float32)
    out = sess.run(None, {'input': x})[0][0]; e = np.exp(out - out.max(0, keepdims=True)); return e / e.sum(0, keepdims=True)

def figure(im):  # everything that is not the plain studio backdrop
    h, w = im.shape[:2]; g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY); sat = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)[:, :, 1]
    m = cv2.morphologyEx(((g < 236) | (sat > 28)).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m); keep = np.zeros_like(m)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] > 0.004 * h * w: keep[lab == i] = 1
    return cv2.morphologyEx(keep, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))

for path in PHOTOS:
    im = cv2.imread(path); h, w = im.shape[:2]; im = cv2.resize(im, (round(w * 1000 / h), 1000), interpolation=cv2.INTER_AREA); h, w = im.shape[:2]
    p = classes(im); p = np.stack([cv2.resize(p[i], (w, h), interpolation=cv2.INTER_LINEAR) for i in range(4)]); area = [float((p.argmax(0) == i).mean()) for i in range(4)]
    # the model sometimes files a skirt under "full body" and a dress under "upper": take the larger of the two it could be
    k = (2 if area[2] >= area[3] else 3) if KIND == 'bottom' else (1 if area[1] >= area[3] else 3)
    g = (p[k] > 0.5).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(g)
    if n < 2: print('no garment found in', path); continue
    g = (lab == 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))).astype(np.uint8) & figure(im)
    ys, xs = np.where(g > 0); a = cv2.GaussianBlur((g * 255).astype(np.uint8), (0, 0), 1.0)
    rgba = np.dstack([im, a])[max(0, ys.min() - 6):ys.max() + 7, max(0, xs.min() - 6):xs.max() + 7]
    name = os.path.splitext(os.path.basename(path))[0]; cv2.imwrite(os.path.join(OUT, name + '.png'), rgba); print('saved', name)
