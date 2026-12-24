// Demo catalogue for Kolamba Kade, laid out the way the shop's POS keeps it:
// category → product → one variant per size and colour.
// The photographs are placeholders from the open Magento "Luma" and "Venia" sample stores (see README for the licences).
// The shop replaces them with its own photos in Admin → Products and stock.
import PHOTOS from './photos.json';

export const kebab = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// The POS category list. The shop shows a category once it has products in it.
export const CATEGORIES = [
  { id: 'tshirts', name: 'T-shirts', si: 'ටී ෂර්ට්', color: '#3D4C92' },
  { id: 'outer', name: 'Hoodies & jackets', si: 'හුඩි සහ ජැකට්', color: '#1F2A5C' },
  { id: 'bottoms', name: 'Trousers & shorts', si: 'කලිසම්', color: '#2D3A79' },
  { id: 'tops', name: 'Ladies tops', si: 'හැට්ට සහ ටොප්', color: '#C4840C' },
  { id: 'leggings', name: 'Ladies trousers & leggings', si: 'කාන්තා කලිසම්', color: '#B02A4C' },
  { id: 'skirts', name: 'Skirts', si: 'සායවල්', color: '#8C1C3A' },
  { id: 'sarees', name: 'Sarees', si: 'සාරි', color: '#8C1C3A' },
  { id: 'shirts', name: 'Gents shirts', si: 'පිරිමි කමිස', color: '#1F2A5C' },
  { id: 'frocks', name: 'Frocks & dresses', si: 'ගවුම්', color: '#B02A4C' },
  { id: 'sarongs', name: 'Sarongs', si: 'සරම්', color: '#744B0E' },
  { id: 'kids', name: 'Kids wear', si: 'ළමා ඇඳුම්', color: '#138A6C' },
  { id: 'baby', name: 'Baby wear', si: 'ළදරු ඇඳුම්', color: '#0E7058' },
  { id: 'school', name: 'School uniforms', si: 'පාසල් නිල ඇඳුම්', color: '#5E6DAF' },
  { id: 'fabric', name: 'Fabric by the metre', si: 'රෙදි (මීටර්)', color: '#9A640C' },
  { id: 'home', name: 'Home textiles', si: 'නිවාස රෙදිපිළි', color: '#0B5A47' },
];
export const DEPTS = [
  { id: 'women', name: 'Women', si: 'කාන්තා' },
  { id: 'men', name: 'Men', si: 'පිරිමි' },
  { id: 'kids', name: 'Kids & baby', si: 'ළමා' },
  { id: 'home', name: 'Fabric & home', si: 'රෙදි සහ නිවස' },
];

const TOPS = ['S', 'M', 'L', 'XL'], WAIST = ['30', '32', '34', '36'];
// [photo code, slug, name, sinhala, category, dept, price, marked price, sizes, chart, worn as, fabric, description, flags]
const SK = 'skirt', WB = 'womens-bottom';
const ROWS = [
  ['ms01', 'crew-neck-t-shirt', 'Crew neck T-shirt', 'රවුම් බෙල්ල ටී ෂර්ට්', 'tshirts', 'men', 1290, 1490, [...TOPS, 'XXL'], 'mens-top', 'top', 'Cotton', 'An everyday cotton tee with a collar that keeps its shape. Pre-shrunk, so it fits the same after washing.', ['featured']],
  ['ms06', 'quick-dry-t-shirt', 'Quick-dry T-shirt', 'ඉක්මනින් වේලෙන ටී ෂර්ට්', 'tshirts', 'men', 1650, 0, TOPS, 'mens-top', 'top', 'Polyester knit', 'Light fabric that dries fast. Good for the gym, a match, or a hot day in town.', ['new']],
  ['ms07', 'long-sleeve-t-shirt', 'Long sleeve T-shirt', 'දිගු අත් ටී ෂර්ට්', 'tshirts', 'men', 1990, 0, TOPS, 'mens-top', 'top', 'Cotton blend', 'A long-sleeve tee with contrast stitching. Warm enough for air-conditioned offices.', []],
  ['ms11', 'v-neck-t-shirt', 'V-neck T-shirt', 'වී බෙල්ල ටී ෂර්ට්', 'tshirts', 'men', 1390, 0, TOPS, 'mens-top', 'top', 'Cotton', 'Soft cotton with a neat V neck. Sits close without being tight.', []],
  ['mh04', 'crew-sweatshirt', 'Crew sweatshirt', 'ක්‍රූ ස්වෙට්ෂර්ට්', 'outer', 'men', 3250, 0, TOPS, 'mens-top', 'top', 'Cotton terry', 'A plain crew-neck sweatshirt. Easy over a shirt or a tee.', []],
  ['mh12', 'striped-zip-hoodie', 'Striped zip hoodie', 'ඉරි සහිත සිප් හුඩි', 'outer', 'men', 4250, 0, TOPS, 'mens-top', 'top', 'Cotton fleece', 'Full-zip hoodie in a soft stripe, lined in the hood.', ['new']],
  ['mj01', 'rain-jacket', 'Rain jacket', 'වැහි ජැකට්', 'outer', 'men', 5950, 0, TOPS, 'mens-top', 'top', 'Water-resistant nylon', 'A light hooded jacket that keeps the monsoon off and folds into a bag.', ['featured']],
  ['mj06', 'track-jacket', 'Track jacket', 'ට්‍රැක් ජැකට්', 'outer', 'men', 4750, 0, TOPS, 'mens-top', 'top', 'Polyester', 'Zip-through track jacket with a stand collar and two pockets.', ['new', 'featured']],
  ['mj08', 'fleece-jacket', 'Fleece jacket', 'ෆ්ලීස් ජැකට්', 'outer', 'men', 5450, 0, TOPS, 'mens-top', 'top', 'Polar fleece', 'Warm, soft fleece for hill-country trips and early starts.', []],
  ['mp02', 'jogger-trousers', 'Jogger trousers', 'ජොගර් කලිසම', 'bottoms', 'men', 2950, 0, WAIST, 'waist', 'bottom', 'Polyester knit', 'Straight-leg joggers with deep pockets and a drawstring waist.', ['featured']],
  ['mp11', 'cargo-trousers', 'Cargo trousers', 'කාගෝ කලිසම', 'bottoms', 'men', 3450, 3950, [...WAIST, '38'], 'waist', 'bottom', 'Cotton twill', 'Cotton cargo trousers with side pockets. Smart enough for work, easy enough for the weekend.', []],
  ['msh06', 'sports-shorts', 'Sports shorts', 'ක්‍රීඩා කොට කලිසම', 'bottoms', 'men', 1690, 0, WAIST, 'waist', 'bottom', 'Polyester', 'Knee-length shorts with an elastic waist and side pockets.', []],
  ['ws09', 'ladies-fitted-t-shirt', 'Ladies fitted T-shirt', 'කාන්තා ටී ෂර්ට්', 'tops', 'women', 1190, 1390, TOPS, 'womens', 'top', 'Cotton', 'A fitted cotton tee with a round neck. The one to buy in every colour.', ['featured']],
  ['ws10', 'scoop-neck-t-shirt', 'Scoop neck T-shirt', 'ස්කූප් බෙල්ල ටී ෂර්ට්', 'tops', 'women', 1290, 0, TOPS, 'womens', 'top', 'Cotton', 'Light cotton with a wide neck. Cool to wear in the heat.', []],
  ['ws12', 'boat-neck-t-shirt', 'Boat neck T-shirt', 'බෝට් බෙල්ල ටී ෂර්ට්', 'tops', 'women', 1350, 0, TOPS, 'womens', 'top', 'Cotton blend', 'A relaxed tee with a wide boat neck and turned sleeves.', ['new']],
  ['wt01', 'ladies-tank-top', 'Ladies tank top', 'කාන්තා ටෑන්ක් ටොප්', 'tops', 'women', 990, 0, TOPS, 'womens', 'top', 'Cotton lycra', 'A plain stretch tank for layering or for the heat.', []],
  ['wt03', 'long-tank-top', 'Long tank top', 'දිග ටෑන්ක් ටොප්', 'tops', 'women', 1090, 0, TOPS, 'womens', 'top', 'Cotton lycra', 'A longer tank that sits over the hip. Soft and stretchy.', []],
  ['vt08', 'sleeveless-pocket-blouse', 'Sleeveless pocket blouse', 'අත් නැති බ්ලවුසය', 'tops', 'women', 2450, 2850, TOPS, 'womens', 'top', 'Viscose', 'A light sleeveless blouse with two chest pockets and a longer back hem.', ['featured', 'new']],
  ['wh11', 'ladies-pullover-hoodie', 'Ladies pullover hoodie', 'කාන්තා හුඩි', 'outer', 'women', 3250, 0, TOPS, 'womens', 'top', 'Cotton jersey', 'A light hooded pullover with a front pocket.', ['featured']],
  ['wh07', 'ladies-zip-hoodie', 'Ladies zip hoodie', 'කාන්තා සිප් හුඩි', 'outer', 'women', 3850, 0, TOPS, 'womens', 'top', 'Cotton fleece', 'Full-zip hoodie with a contrast zip and two pockets.', []],
  ['wh06', 'hooded-zip-jacket', 'Hooded zip jacket', 'හුඩ් සහිත ජැකට්', 'outer', 'women', 4450, 0, TOPS, 'womens', 'top', 'Stretch polyester', 'A fitted hooded jacket with a contrast zip.', ['new']],
  ['wj02', 'cowl-neck-jacket', 'Cowl neck jacket', 'කව්ල් බෙල්ල ජැකට්', 'outer', 'women', 4950, 0, TOPS, 'womens', 'top', 'Brushed knit', 'A soft jacket with a high wrap collar that buttons at the side.', []],
  ['wp03', 'jogger-pants', 'Jogger pants', 'ජොගර් කලිසම', 'leggings', 'women', 2450, 0, TOPS, WB, 'bottom', 'Cotton blend', 'Loose joggers with a drawstring waist and cuffed ankles.', []],
  ['wp05', 'full-length-leggings', 'Full-length leggings', 'දිග ලෙගින්ස්', 'leggings', 'women', 1650, 0, TOPS, WB, 'bottom', 'Cotton lycra', 'Stretch leggings with a wide waistband that stays put.', ['featured']],
  ['wp13', 'capri-joggers', 'Capri joggers', 'කැප්රි කලිසම', 'leggings', 'women', 1950, 0, TOPS, WB, 'bottom', 'Cotton terry', 'Cropped joggers that end below the knee. Soft and easy.', ['new']],
  ['vp04', 'wide-leg-trousers', 'Wide-leg trousers', 'පළල් කකුල් කලිසම', 'leggings', 'women', 3250, 0, TOPS, WB, 'bottom', 'Viscose crepe', 'Flowing wide-leg trousers with a flat fold-over waist.', ['featured']],
  ['vp06', 'drawstring-trousers', 'Drawstring trousers', 'නූල් ගැට කලිසම', 'leggings', 'women', 2950, 3350, TOPS, WB, 'bottom', 'Linen blend', 'Straight linen-blend trousers with a drawstring waist and side pockets.', []],
  ['vp08', 'printed-slim-trousers', 'Printed slim trousers', 'මුද්‍රිත කලිසම', 'leggings', 'women', 3450, 0, TOPS, WB, 'bottom', 'Cotton', 'Slim ankle-length trousers in a small all-over print.', ['new']],
  ['vp12', 'lace-shorts', 'Lace shorts', 'ලේස් කොට කලිසම', 'leggings', 'women', 2250, 0, TOPS, WB, 'bottom', 'Cotton lace', 'Lined lace shorts with a flat front.', []],
  ['vsk01', 'fold-over-maxi-skirt', 'Fold-over maxi skirt', 'දිග සාය', 'skirts', 'women', 2850, 0, TOPS, SK, 'bottom', 'Viscose jersey', 'A soft jersey maxi skirt with a fold-over waist. Falls straight to the ankle.', ['featured']],
  ['vsk02', 'flared-maxi-skirt', 'Flared maxi skirt', 'පුළුල් දිග සාය', 'skirts', 'women', 3150, 0, TOPS, SK, 'bottom', 'Viscose jersey', 'A maxi skirt that opens into a wide flare at the hem.', ['new']],
  ['vsk03', 'straight-maxi-skirt', 'Straight maxi skirt', 'කෙළින් දිග සාය', 'skirts', 'women', 2650, 2950, TOPS, SK, 'bottom', 'Cotton jersey', 'A plain, straight maxi skirt with a deep waistband.', []],
  ['vsk04', 'lace-midi-skirt', 'Lace midi skirt', 'ලේස් සාය', 'skirts', 'women', 3650, 0, TOPS, 'skirt-midi', 'bottom', 'Cotton lace', 'A lined lace skirt that ends below the knee.', ['featured']],
  ['vsk06', 'a-line-maxi-skirt', 'A-line maxi skirt', 'ඒ-ලයින් දිග සාය', 'skirts', 'women', 2850, 0, TOPS, SK, 'bottom', 'Viscose jersey', 'An easy A-line maxi with a gathered fold-over waist.', []],
  ['vsk10', 'marled-maxi-skirt', 'Marled maxi skirt', 'මිශ්‍ර වර්ණ දිග සාය', 'skirts', 'women', 3350, 0, TOPS, SK, 'bottom', 'Knit jersey', 'A slim maxi skirt in a marled two-tone knit.', []],
];
export const PRODUCTS = ROWS.map(([code, slug, name, si, cat, dept, price, mrp, sizes, chart, fit, material, desc, tags]) => ({ id: 'p-' + slug, code, slug, name, si, cat, dept, price, mrp, sizes, chart, fit, material, desc, tags, unit: 'pcs', brand: 'Kolamba Kade', colors: PHOTOS[code] || [] })).filter((p) => p.colors.length);
