"""Draws the four gift voucher cards from the shop's own logo.

    python3 scripts/make-gift-cards.py <this project> <folder for converted fonts>

A voucher is the shop's logo and the words "Gift voucher" on a plain coloured card, set in the site's typefaces.
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from fontTools.ttLib import TTFont
PROJ, TMP = sys.argv[1], sys.argv[2]
def ttf(pkg, name):
    out = os.path.join(TMP, name + '.ttf')
    if not os.path.exists(out):
        f = TTFont(os.path.join(PROJ, 'node_modules', pkg, 'files', name + '.woff2')); f.flavor = None; f.save(out)
    return out
SCRIPT = ttf('@fontsource/allura', 'allura-latin-400-normal')
HEAVY = ttf('@fontsource/archivo-black', 'archivo-black-latin-400-normal')
# the white logo file sits on black; its brightness becomes its transparency so it can go on any colour
_src = Image.open(os.path.join(PROJ, 'public', 'brand', 'logo-white.png')).convert('RGB')
logo = Image.new('RGBA', _src.size, (255, 255, 255, 255)); logo.putalpha(_src.convert('L'))
for name, hexc in [('navy', '#16224f'), ('purple', '#5b2a86'), ('red', '#b3202a'), ('green', '#0f6b46')]:
    W, H = 900, 560
    card = Image.new('RGBA', (W, H), hexc); d = ImageDraw.Draw(card)
    lg = logo.copy(); lg.thumbnail((170, 170)); card.alpha_composite(lg, (56, 48))
    d.text((W - 56, 70), 'KOLAMBA KADE', font=ImageFont.truetype(HEAVY, 30), fill=(255, 255, 255, 235), anchor='ra')
    d.text((W // 2, H // 2 + 46), 'gift', font=ImageFont.truetype(SCRIPT, 250), fill='white', anchor='mm')
    d.text((W // 2, H - 78), 'V O U C H E R', font=ImageFont.truetype(HEAVY, 30), fill=(255, 255, 255, 235), anchor='mm')
    mask = Image.new('L', (W, H), 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, W - 1, H - 1), 34, fill=255); card.putalpha(mask)
    # the card alone (used on the vouchers page) and on a studio-grey photo frame (used in the bag and on orders)
    card.save(os.path.join(PROJ, 'public', 'gift', name + '-card.webp'), 'WEBP', quality=90)
    frame = Image.new('RGB', (760, 943), (240, 240, 240)); c = card.copy(); c.thumbnail((640, 640))
    sh = Image.new('RGBA', frame.size, (0, 0, 0, 0)); x, y = (760 - c.width) // 2, (943 - c.height) // 2
    ImageDraw.Draw(sh).rounded_rectangle((x + 6, y + 22, x + c.width - 6, y + c.height + 16), 26, fill=(0, 0, 0, 70)); sh = sh.filter(ImageFilter.GaussianBlur(16))
    frame.paste(sh, (0, 0), sh); frame.paste(c, (x, y), c); frame.save(os.path.join(PROJ, 'public', 'gift', name + '.webp'), 'WEBP', quality=86)
print('ok')
