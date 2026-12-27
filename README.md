# Kolamba Kade (කොළඹ කඩේ) — online shop, preview build

The storefront and the back office for Kolamba Kade, built with Next.js 14. This is the front end,
ready to put on Vercel and show to the shop owner. Orders, stock, settings and uploads are kept in the
visitor's browser for now, so it runs with no server and no database.

## Put it on Vercel

1. Push the folder to your GitHub repository (see "Updating a repository you already pushed" below).
2. In Vercel choose **Add New → Project** and import the repository.
3. Vercel recognises Next.js. Leave every setting as it is and press **Deploy**.

No environment variables are needed. Node 18.18 or newer.

### Updating a repository you already pushed

Copy the contents of this folder over your existing project folder (replace all files, and delete the old
`public/season` and `public/banners` folders if they are still there), then:

```powershell
git add -A
git commit -m "New storefront look, film hero, 3D showroom, vouchers and rewards"
git push
```

Vercel redeploys by itself after the push.

## Run it on your computer

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

`npm install` also copies two engines into `public/` (the slip reader into `public/ocr`, the photo
cut-out engine into `public/ort`). Vercel does this by itself during its build.

## Before you send the link

Open `src/config/shop.js` and replace the lines marked `PLACEHOLDER` with the shop's real phone,
WhatsApp number, address, opening hours and bank account. The same file holds the preview admin sign-in:

| | |
|---|---|
| Admin panel | `/admin` |
| Email | `owner@kolambakade.lk` |
| Password | `kade2026` |

## What is on the shop

**Top of every page**
- A message bar the visitor can close, a floating black menu bar, and a menu for each department with a
  picture and three columns of links. The menu is built from the products on the shelves.
- "Hot" badge on Offers, a currency switch (rupees or US dollars), search, account, saved items and bag.

**Home page, top to bottom**
1. A full-screen film with a glass product card that changes every few seconds.
2. A banner slider with four ways of setting the words (magazine serif, tall and bold, bold with
   handwriting, classic with a button).
3. "Shop by category" picture tiles.
4. "Best Selling" row.
5. A three-picture block with a moving line of words.
6. "Trending": a giant moving word behind a cut-out model, with a product slider on black.
7. "The collection": garments on a turntable (drag to spin).
8. "Shop By Collection" carousel (New arrivals, Sale, Gift vouchers, and photo tiles).
9. "Women's wear" and "Men's wear" rows.
10. "The top shelf": every product on its own shelf, click to zoom and buy, with an "After dark" switch.
11. Men's collection block, and a wide banner with a handwritten line.
12. "The rack": a garment on a hanger in 3D with its colours hanging beside it.
13. "The runway": whole outfits, tap one to buy both pieces.
14. Kids and accessories rows, the brand strip and the four-promises strip.

**On every product card**: free-delivery tag, price, "pay in 3" lines with an information button, colour
dots, size buttons that add straight to the bag, the brand's mark and a 3D badge.

**Floating**: WhatsApp chat button, Rewards button, back-to-top button, cookie choices on a first visit,
a welcome offer, and falling snow (Admin → Home page and offers switches it off).

**Pages**: shop with filters, product page (3D with size stretch and measuring lines, size guide,
instalments, code), 3D showroom, 3D fitting room, gift vouchers, bag, checkout (cash on delivery or bank
slip, voucher code, reward points), order tracking, account, saved items, about.

## The 3D

- **Only the garment is shown, never a person.** Each product has a front and a back picture of the
  garment on its own, and the 3D shape is built from those two pictures. With only a front picture it
  turns part of the way round.
- **Size.** Choosing a size stretches the garment by the real figures in the size chart. The ruler button
  lays the chest or waist and the length of the chosen size on the garment.
- **Showroom.** Rack, turntable, lineup, shelf wall and runway all take their garments from the product
  list, newest first. A product added today is in them today.

## Adding a product (Admin → Products and stock)

- Upload a **front** and a **back** photo of the garment **on its own**: laid flat, on a hanger or on a
  mannequin. It is cut out of the photo in the browser and the 3D preview appears.
- If the shop photos have a model in them, keep them as shop photos and add garment-only photos in the
  two **3D** boxes.
- Enter the stock for every size, switch **On the shop** on, and save. The product then appears, without
  anything else being edited, in: the shop and its filters, the department menu (a new type gets its own
  menu line), search, the home rows, Trending (if marked), the rack, turntable, lineup and shelf wall,
  the runway and fitting room (tops and bottoms), with the delivery tag, instalment lines, size buttons
  and brand mark on its card.
- "Add this garment in another colour" dyes the cut-outs to any colour, so one photo can serve several.
- In this preview the browser cannot remove a person from a photo. The demo garments were separated from
  their models offline (`scripts/extract-garments.py`); that step belongs on the server in the full build.

## Changing the home page (Admin → Home page and offers)

The film, every banner, tile and picture, the words on them, the moving words, the brands, the welcome
offer, the offers and the checkout codes are all edited here. An uploaded film or photo is kept in this
browser's database and shows on the shop straight away, also in other open tabs.

## Things for the owner to try

The **Preview guide** button (bottom left of the shop) lists eight things with links: the 3D showroom,
checking a size on the garment, building an outfit, ordering with a practice slip, answering the order
as the shop, adding a product, changing the home page, and buying and spending a gift voucher.

## Where everything on the screen comes from

| What you see | Where it comes from |
|---|---|
| Shop logo | The shop's own logo, taken from the Nodemor POS settings (`public/brand`). |
| Banner, tile and model photographs | Real photographs from open store templates on GitHub (see `licences/photos-open-store-templates.txt`). **Placeholders**: replace them in the admin panel. |
| Product photographs | Real photographs from the open Magento "Luma" and "Venia" sample stores and the same open templates. **Placeholders** until the shop uploads its own. |
| Garment-only pictures (3D) | The same photographs with the model or the background removed. |
| Hero film | A slow reel cut from four of the photographs. It is not filmed footage; upload the shop's own MP4. |
| Gift voucher cards | The shop's logo and the words "gift voucher" on a plain colour (`scripts/make-gift-cards.py`). |
| Brand names in "Our brands" | **Invented placeholders.** Put in the brands the shop really stocks. |
| Icons | The Lucide icon set; WhatsApp and card marks from Simple Icons; flags from flag-icons. |
| Typefaces | Inter, Playfair Display, Bebas Neue, Allura, Archivo Black, Special Elite, Noto Sans Sinhala (all open fonts). |
| Snow, sliders, animation | Published libraries: react-snowfall, Swiper, Framer Motion. |

No photograph, logo or brand mark from another shop's website is used.

## What is real in this preview, and what is simulated

| Part | In this preview |
|---|---|
| 3D view, size stretch, measuring lines, showroom, fitting room | Real. Built from two flat photographs, so it is a relief of the garment, not a tailor's 3D scan. |
| Cut-out of an uploaded photo, dyed colours, the cut-out model in Trending | Real, done in the browser (U²-Net small model). It finds the main object in the photo; it does not remove a person from a garment. |
| Bank slip reading | Real, in the browser (Tesseract OCR). It checks the amount, the shop account, the date, the reference number and whether the slip was used before. **The owner always makes the final decision.** |
| Orders, accounts, stock, settings, vouchers, points, uploads | Work fully, but are saved in the browser. Tabs of one browser update each other live; another device starts fresh. |
| "Pay in 3" lines (KOKO, Mintpay, PayZy) | **For show.** The shop has no merchant account with these yet. Switch each one off in Admin → Settings until it does; paying through a partner is connected in the build phase. |
| US dollar prices | A display conversion at the rate in Admin → Settings. Orders are charged in rupees. |
| Cookie choices | The choice is saved. No analytics is connected yet, so nothing is tracked either way. |
| Chat button | Opens WhatsApp to the number in Settings (a placeholder until the shop's number is entered). |
| Live stock from the POS | Simulated. A "counter sale" happens every so often so the live stock display can be seen. |
| Card payments | A switch in Settings shows the option at checkout. Taking money needs a payment gateway account. |
| Customer passwords, admin sign-in | Preview only. They are checked in the browser and must move to the server before going live. |

## Where things are

```
src/config/shop.js           shop details, delivery, instalment partners, preview admin sign-in (edit this first)
src/lib/site.js              the home page's pictures and words as first installed (the admin panel changes them)
src/data/catalogue.mjs       demo catalogue, laid out like the POS (product → size and colour variants)
src/data/photos.json         which photograph and which cut-out belong to which product colour
src/lib/store.js             all data and actions (bag, orders, stock, accounts, vouchers, points); swaps to an API later
src/lib/media.js             keeps uploaded films and photos in the browser
src/lib/sizing.js            size charts and the size advisor
src/lib/garment.js           builds the 3D shape from a cut-out; dyes a cut-out to another colour
src/lib/cutout.js            cuts the main object out of an uploaded photo
src/lib/slipcheck.js         bank slip reader and checks
src/components/Header.jsx    message bar, menu bar, department menus, currency
src/components/home/         the home page blocks
src/components/showcase/     rack, turntable, lineup, shelf wall, runway
src/components/three/        the 3D stage and the viewer with sizes and measuring lines
src/components/Floating.jsx  chat, rewards, cookie choices, welcome offer, snow, back to top
src/app/                     shop pages
src/app/admin/               back office: today, orders, products, home page and offers, customers, slip reader, POS link, settings
public/hero, tiles, video    banner photographs, tiles, the film
public/products, cutouts     product photographs and garment-only pictures
scripts/                     how the photographs were prepared (not needed to run the site)
```

## Credits and licences

- Photographs: Magento "Luma" and "Venia" sample data (OSL 3.0 / AFL 3.0) and open store templates from
  github.com/technext. Texts and the list of sources are in `licences/`. All are placeholders.
- Cut-out model: U²-Net small, Qin et al., Apache-2.0, as packaged by the rembg project; run with ONNX
  Runtime Web (MIT).
- Slip reading: Tesseract.js and Tesseract OCR (Apache-2.0).
- Icons: Lucide (ISC), Simple Icons (CC0), flag-icons (MIT). Fonts: SIL Open Font License.
- Libraries: Next.js, React, three.js, react-three-fiber, Swiper, react-snowfall, Framer Motion, zustand,
  Recharts, JsBarcode (MIT or similar).

## Build phase, after the owner says yes

- A server and database for products, orders, photos, films and accounts, so every device sees the same shop.
- Removing the model from uploaded photos on the server, so any shop photo can become a 3D garment.
- The live POS link: stock and prices from the Nodemor POS, web orders written back as bills, one points balance.
- Instalment partners and a payment gateway, once the shop has the merchant accounts.
- SMS or WhatsApp messages to the customer when an order is confirmed and sent.
- Sinhala and Tamil versions of the shop pages.
