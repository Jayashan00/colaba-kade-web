# Kolamba Kade (කොළඹ කඩේ) — online shop, preview build

The storefront and the back office for Kolamba Kade, built with Next.js 14. This is the front end,
ready to put on Vercel and show to the shop owner. Orders, stock and settings are kept in the
visitor's browser for now, so it runs with no server and no database.

## Put it on Vercel

1. Push the folder to your GitHub repository (see "Updating a repository you already pushed" below).
2. In Vercel choose **Add New → Project** and import the repository.
3. Vercel recognises Next.js. Leave every setting as it is and press **Deploy**.

No environment variables are needed. Node 18.18 or newer.

### Updating a repository you already pushed

Copy the contents of this folder over your existing project folder (replace all files), then:

```powershell
git add -A
git commit -m "Garment-only 3D, fashion photos, real season photos"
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

## The 3D view

- **Only the garment is shown, never a person.** Each product has a front and a back picture of the
  garment on its own, and the 3D shape is built from those two pictures.
- **Size.** Choosing a size stretches the garment by the real figures in the size chart (wider by the
  chest or waist, longer by the length). The ruler button lays the chest or waist and the length of the
  chosen size on the garment. The size guide sits beside it with the chosen size marked, in cm or inches.
- **Colour and stock.** Colour swatches and size buttons show what is on the shelf; a sold-out size or
  colour is struck through.
- **Fitting room.** A top and a bottom are stacked as an outfit and turn together, with a colour verdict.

### Adding a product (Admin → Products and stock)

- Upload a **front** and a **back** photo of the garment **on its own**: laid flat, on a hanger or on a
  mannequin. The garment is cut out of the photo in the browser and the 3D preview appears.
- If the shop photos have a model in them, keep them as shop photos and add garment-only photos in the
  two **3D** boxes. The 3D view uses the 3D boxes; the gallery shows the shop photos.
- **Another colour without new photos:** "Add this garment in another colour" dyes the cut-outs to any
  colour. Folds, prints and trims stay as photographed. It works best from a light or mid-tone garment.
- In this preview the browser cannot remove a person from a photo. The demo garments were separated
  from their models with a larger clothes model (`scripts/extract-garments.py`), which belongs on the
  server in the full build.

## Six things for the owner to try

The **Preview guide** button (bottom left of the shop) lists these with links.

1. **Turn a garment in 3D.** Open the track jacket, drag it round, change the colour, pick a size and
   press the ruler.
2. **Put an outfit together** in the 3D fitting room and read the colour verdict.
3. **Order with a practice bank slip.** At checkout choose bank transfer, then "Use a practice slip".
   Try the wrong-amount slip as well.
4. **Answer the order as the shop.** Open `/admin` in a second tab of the same browser. The bell rings,
   the slip has been read, approve or reject it, and watch the customer's page change.
5. **Add your own product photos** (see above).
6. **Change the season** in Admin → Seasons and offers, and put the shop's own photo on a season.

There is also **Admin → Slip reader**, where any slip picture can be tried without placing an order.

## Nothing on the site is drawn or generated

| What you see | Where it comes from |
|---|---|
| Shop logo | The shop's own logo, taken from the Nodemor POS settings (`public/brand`). |
| Hero and banner photographs | Real fashion photographs from the open Magento "Venia" sample store. |
| Product photographs | Real studio photographs from the open Magento "Luma" and "Venia" sample stores. **They are placeholders** until the shop uploads its own. |
| Garment-only pictures (3D) | The same photographs with the model removed, so only the cloth is left. For a colour that has no back photograph, the product's one back photograph is dyed to that colour. |
| Season photographs | Real photographs from Unsplash. The shop can replace each one with its own (its Vesak lanterns, its Avurudu table). |
| Icons | The Lucide icon set; brand marks (WhatsApp, Visa …) from Simple Icons. |
| Typeface | Poppins for English, Noto Sans Sinhala for Sinhala. |
| Snow, floating lights, fireworks, confetti, sliders | Published libraries: react-snowfall, fireworks-js, canvas-confetti, Swiper. |

## What is real in this preview, and what is simulated

| Part | In this preview |
|---|---|
| 3D view, size stretch, measuring lines, fitting room | Real. Built from two flat photographs, so it is a relief of the garment, not a tailor's 3D scan. |
| Cut-out of an uploaded garment photo, dyed colours | Real, done in the browser (U²-Net small model). It finds the main object in the photo; it does not remove a person. |
| Size advisor, colour matching, live stock display | Real. Size-chart figures are examples in `src/lib/sizing.js`; replace them with the shop's measurements. |
| Bank slip reading | Real, in the browser (Tesseract OCR). It checks the amount, the shop account, the date, the reference number and whether the slip was used before. **The owner always makes the final decision**; the reader cannot see the bank account. |
| Orders, accounts, stock, settings | Work fully, but are saved in the browser (localStorage / IndexedDB). Tabs of one browser update each other live; another device starts fresh. Uploaded photos are saved the same way, so keep it to a handful in the preview. |
| Live stock from the POS | Simulated. A "counter sale" happens every so often so the live stock display can be seen. Admin → POS link explains it. |
| Card payments | A switch in Settings shows the option at checkout. Taking money needs a payment gateway account. |
| Customer passwords, admin sign-in | Preview only. They are checked in the browser and must move to the server before going live. |

## Where things are

```
src/config/shop.js         shop details and preview admin sign-in (edit this first)
src/data/catalogue.mjs     demo catalogue, laid out like the POS (product → size and colour variants)
src/data/photos.json       which photograph and which garment cut-out belong to which product colour
src/lib/store.js           all data and actions (bag, orders, stock, accounts, admin); swaps to an API later
src/lib/seasons.js         the seasons: dates, colours, photograph, animation, welcome offer
src/lib/sizing.js          size charts and the size advisor
src/lib/garment.js         builds the 3D shape from a cut-out; dyes a cut-out to another colour
src/lib/cutout.js          cuts the garment out of an uploaded photo
src/lib/slipcheck.js       bank slip reader and checks
src/components/three/      the 3D stage (GarmentStage) and the viewer with sizes and measuring lines (Viewer3D)
src/components/Season.jsx  season effects and the offer pop-up
src/app/                   shop pages
src/app/admin/             back office: today, orders, products, seasons and offers, customers, slip reader, POS link, settings
public/products            demo studio photographs      public/cutouts   garment-only front and back pictures
public/banners, season     fashion and season photographs
scripts/                   how the demo photographs were prepared (not needed to run the site)
```

## Credits and licences

- Product and banner photographs: Magento "Luma" and "Venia" sample data, © Magento / Adobe, Open
  Software License 3.0 and Academic Free License 3.0 (github.com/magento/magento2-sample-data,
  github.com/PMET-public/sample-data-media-venia). Texts in `licences/`. Replace them with the shop's
  own photographs before the shop goes live.
- Season photographs: Unsplash (see `licences/season-photos-unsplash.txt`).
- Cut-out model in the browser: U²-Net small, Qin et al., Apache-2.0, as packaged by the rembg project;
  run with ONNX Runtime Web (MIT). Demo preparation used the U²-Net clothes model from the same project.
- Slip reading: Tesseract.js and Tesseract OCR (Apache-2.0).
- Icons: Lucide (ISC), Simple Icons (CC0). Fonts: Poppins and Noto Sans Sinhala (SIL Open Font License).
- Libraries: Next.js, React, three.js, react-three-fiber, Swiper, react-snowfall, fireworks-js,
  canvas-confetti, framer-motion, zustand, Recharts, JsBarcode (MIT or similar).

## Build phase, after the owner says yes

- A server and database for products, orders, photos and accounts, so every device sees the same shop.
- Removing the model from uploaded photos on the server, so any shop photo can become a 3D garment.
- The live POS link: a read-only stock and price feed from the Nodemor POS sync service, and web orders
  written back as bills. `src/lib/store.js` is the only file the pages talk to, so the pages stay as they are.
- SMS or WhatsApp messages to the customer when an order is confirmed and sent.
- A payment gateway, if the shop wants card payments.
- Sinhala and Tamil versions of the shop pages.
