# Kolamba Kade (කොළඹ කඩේ) — online shop, preview build

The storefront and the back office for Kolamba Kade, built with Next.js 14. This is the front end,
ready to put on Vercel and show to the shop owner. Orders, stock and settings are kept in the
visitor's browser for now, so it runs with no server and no database.

## Put it on Vercel

1. Unzip, then push the folder to a new GitHub repository (or run `npx vercel` inside it).
2. In Vercel choose **Add New → Project** and import the repository.
3. Vercel recognises Next.js. Leave every setting as it is and press **Deploy**.

No environment variables are needed. Node 18.18 or newer.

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

## Six things for the owner to try

The **Preview guide** button (bottom left of the shop) lists these with links.

1. **Turn a garment in 3D.** Open the quilted jacket, press "See it in 3D" and drag it round to the back.
2. **Put two pieces side by side** in the 3D fitting room and read the colour verdict.
3. **Order with a practice bank slip.** At checkout choose bank transfer, then "Use a practice slip".
   Try the wrong-amount slip as well.
4. **Answer the order as the shop.** Open `/admin` in a second tab of the same browser. The bell rings,
   the slip has been read, approve or reject it, and watch the customer's page change.
5. **Add your own product photo.** Admin → Products and stock → Add product. Upload any clothing photo
   (on a model, a mannequin, a hanger or laid flat). The garment is cut out of the photo and turned
   into 3D while you watch. Add a back photo and it turns all the way round.
6. **Change the season** in Admin → Seasons and offers: Christmas, Avurudu, Vesak, Eid and more.

There is also **Admin → Slip reader**, where any slip picture can be tried without placing an order.

## Nothing on the site is drawn or generated

| What you see | Where it comes from |
|---|---|
| Shop logo | The shop's own logo, taken from the Nodemor POS settings (`public/brand`). |
| Product and banner photographs | Real studio photographs from the open Magento "Luma" sample store. **They are placeholders**: sportswear on models, standing in until the shop uploads its own photos in Admin → Products and stock. |
| Icons | The Lucide icon set; brand marks (WhatsApp, Visa …) from Simple Icons. |
| Typeface | Poppins for English, Noto Sans Sinhala for Sinhala (both served from the site itself). |
| Season pictures (Santa, lanterns, lamps, flowers …) | Microsoft Fluent emoji pictures (`public/season`). |
| Falling snow and petals, fireworks, sliders | Published libraries: react-snowfall, fireworks-js, Swiper. |

## What is real in this preview, and what is simulated

| Part | In this preview |
|---|---|
| 3D view and fitting room | Real, and built from ordinary photographs. When a photo is uploaded the garment is cut out of it in the browser (U²-Net model) and the cut-out is saved with the product, so shoppers never wait for it. With a front photo only, the piece swings from side to side; with a back photo too, it turns right round. A photo is a flat picture, so this is a relief view built from the photo, not a tailor's 3D scan. |
| Size advisor, colour matching, live stock display | Real. |
| Bank slip reading | Real. The slip is read in the browser (Tesseract OCR). The picture is cleaned first; weak readings are tried again line by line, turned round, and with shadows evened out. It checks the amount, the shop account (also when the bank masks it as `****7890`), the date, the reference number and whether the slip was used before. **The owner always makes the final decision**; the reader cannot see the bank account. |
| Orders, accounts, stock, settings | Work fully, but are saved in the browser (localStorage / IndexedDB). Tabs of one browser update each other live; another device starts fresh. Uploaded product photos are saved the same way, so keep it to a handful in the preview. |
| Live stock from the POS | Simulated. A "counter sale" happens every so often so the live stock display can be seen. Admin → POS link explains it and has buttons to trigger sales. |
| Card payments | A switch in Settings shows the option at checkout. Taking money needs a payment gateway account. |
| Customer passwords, admin sign-in | Preview only. They are checked in the browser and must move to the server before going live. |

## Where things are

```
src/config/shop.js         shop details and preview admin sign-in (edit this first)
src/data/catalogue.mjs     demo catalogue, laid out like the POS (product → size and colour variants)
src/data/photos.json       which photograph belongs to which product colour
src/lib/store.js           all data and actions (bag, orders, stock, accounts, admin); swaps to an API later
src/lib/seasons.js         the seasons: dates, colours, animation, welcome offer
src/lib/slipcheck.js       bank slip reader and checks
src/lib/cutout.js          cuts the garment out of an uploaded photo
src/lib/garment.js         builds the 3D shape from a cut-out
src/lib/sizing.js          size charts and the size advisor
src/components/three/      the 3D stage and viewer
src/components/Season.jsx  season effects and the offer pop-up
src/app/                   shop pages
src/app/admin/             back office: today, orders, products, seasons and offers, customers, slip reader, POS link, settings
public/products, cutouts   demo photographs and their ready-made cut-outs
scripts/copy-runtime.mjs   copies the slip reader and cut-out engine into public/ on install
scripts/prepare-photos.py  how the demo photographs were prepared (not needed to run the site)
```

## Credits and licences

- Demo product and banner photographs: Magento "Luma" sample data, © Magento / Adobe, Open Software
  License 3.0 and Academic Free License 3.0 (github.com/magento/magento2-sample-data). Replace them
  with the shop's own photographs before the shop goes live.
- Season pictures: Fluent Emoji, © Microsoft, MIT licence (github.com/microsoft/fluentui-emoji).
- Cut-out model: U²-Net (small), Qin et al., Apache-2.0, as packaged by the rembg project. Run with ONNX Runtime Web (MIT).
- Slip reading: Tesseract.js and Tesseract OCR (Apache-2.0).
- Icons: Lucide (ISC), Simple Icons (CC0). Fonts: Poppins and Noto Sans Sinhala (SIL Open Font License).
- Libraries: Next.js, React, three.js, react-three-fiber, Swiper, react-snowfall, fireworks-js, framer-motion,
  zustand, Recharts, JsBarcode (all MIT or similar).

## Build phase, after the owner says yes

- A server and database for products, orders, photos and accounts, so every device sees the same shop.
- The live POS link: a read-only stock and price feed from the Nodemor POS sync service, and web orders
  written back as bills. `src/lib/store.js` is the only file the pages talk to, so the pages stay as they are.
- SMS or WhatsApp messages to the customer when an order is confirmed and sent.
- A payment gateway, if the shop wants card payments.
- Sinhala and Tamil versions of the shop pages.
