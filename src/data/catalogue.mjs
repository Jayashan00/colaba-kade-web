// Demo catalogue for Kolamba Kade, laid out the way the shop's POS keeps it:
// category → product → one variant per size and colour.
// The photographs are placeholders from the open Magento "Luma" and "Venia" sample stores and from open store templates
// published on GitHub (see README for the sources and licences).
// The shop replaces them with its own photos in Admin → Products and stock.
import PHOTOS from './photos.json';

export const kebab = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// The POS category list. The shop shows a category once it has products in it.
export const CATEGORIES = [
  { id: 'tshirts', name: 'T-shirts', si: 'ටී ෂර්ට්', color: '#3D4C92' },
  { id: 'outer', name: 'Hoodies & jackets', si: 'හුඩි සහ ජැකට්', color: '#1F2A5C' },
  { id: 'knitwear', name: 'Sweatshirts & knitwear', si: 'ස්වෙටර්', color: '#3C6543' },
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
  { id: 'bags', name: 'Bags', si: 'බෑග්', color: '#2A3050' },
  { id: 'shoes', name: 'Footwear', si: 'පාවහන්', color: '#503F39' },
  { id: 'accessories', name: 'Accessories', si: 'උපාංග', color: '#846E55' },
];
export const DEPTS = [
  { id: 'women', name: 'Women', si: 'කාන්තා' },
  { id: 'men', name: 'Men', si: 'පිරිමි' },
  { id: 'kids', name: 'Kids & baby', si: 'ළමා' },
  { id: 'accessories', name: 'Accessories', si: 'බෑග් සහ උපාංග' },
  { id: 'home', name: 'Fabric & home', si: 'රෙදි සහ නිවස' },
];

const TOPS = ['S', 'M', 'L', 'XL'], WAIST = ['30', '32', '34', '36'], ONE = ['One size'], SHOE = ['6', '7', '8', '9', '10'], KID = ['4Y', '6Y', '8Y', '10Y'], DRESS = ['S', 'M', 'L', 'XL', 'XXL'];
// [photo code, slug, name, sinhala, category, dept, price, marked price, sizes, chart, worn as, fabric, description, flags]
const SK = 'skirt', WB = 'womens-bottom';
const ROWS = [
  ['ms01', 'crew-neck-t-shirt', 'Crew neck T-shirt', 'රවුම් බෙල්ල ටී ෂර්ට්', 'tshirts', 'men', 1290, 1490, [...TOPS, 'XXL'], 'mens-top', 'top', 'Cotton', 'An everyday cotton tee with a collar that keeps its shape. Pre-shrunk, so it fits the same after washing.', ['featured']],
  ['ms06', 'quick-dry-t-shirt', 'Quick-dry T-shirt', 'ඉක්මනින් වේලෙන ටී ෂර්ට්', 'tshirts', 'men', 1650, 0, TOPS, 'mens-top', 'top', 'Polyester knit', 'Light fabric that dries fast. Good for the gym, a match, or a hot day in town.', ['new']],
  ['ms07', 'long-sleeve-t-shirt', 'Long sleeve T-shirt', 'දිගු අත් ටී ෂර්ට්', 'tshirts', 'men', 1990, 0, TOPS, 'mens-top', 'top', 'Cotton blend', 'A long-sleeve tee with contrast stitching. Warm enough for air-conditioned offices.', []],
  ['ms11', 'v-neck-t-shirt', 'V-neck T-shirt', 'වී බෙල්ල ටී ෂර්ට්', 'tshirts', 'men', 1390, 0, TOPS, 'mens-top', 'top', 'Cotton', 'Soft cotton with a neat V neck. Sits close without being tight.', []],
  ['mh04', 'crew-sweatshirt', 'Crew sweatshirt', 'ක්‍රූ ස්වෙට්ෂර්ට්', 'outer', 'men', 3250, 0, TOPS, 'mens-top', 'top', 'Cotton terry', 'A plain crew-neck sweatshirt. Easy over a shirt or a tee.', []],
  ['mh12', 'striped-zip-hoodie', 'Striped zip hoodie', 'ඉරි සහිත සිප් හුඩි', 'outer', 'men', 4250, 0, TOPS, 'mens-top', 'top', 'Cotton fleece', 'Full-zip hoodie in a soft stripe, lined in the hood.', ['new']],
  ['mj01', 'rain-jacket', 'Rain jacket', 'වැහි ජැකට්', 'outer', 'men', 5950, 0, TOPS, 'mens-top', 'top', 'Water-resistant nylon', 'A light hooded jacket that keeps the monsoon off and folds into a bag.', ['featured', 'trending']],
  ['mj06', 'track-jacket', 'Track jacket', 'ට්‍රැක් ජැකට්', 'outer', 'men', 4750, 0, TOPS, 'mens-top', 'top', 'Polyester', 'Zip-through track jacket with a stand collar and two pockets.', ['new', 'featured', 'trending']],
  ['mj08', 'fleece-jacket', 'Fleece jacket', 'ෆ්ලීස් ජැකට්', 'outer', 'men', 5450, 0, TOPS, 'mens-top', 'top', 'Polar fleece', 'Warm, soft fleece for hill-country trips and early starts.', []],
  ['mp02', 'jogger-trousers', 'Jogger trousers', 'ජොගර් කලිසම', 'bottoms', 'men', 2950, 0, WAIST, 'waist', 'bottom', 'Polyester knit', 'Straight-leg joggers with deep pockets and a drawstring waist.', ['featured']],
  ['mp11', 'cargo-trousers', 'Cargo trousers', 'කාගෝ කලිසම', 'bottoms', 'men', 3450, 3950, [...WAIST, '38'], 'waist', 'bottom', 'Cotton twill', 'Cotton cargo trousers with side pockets. Smart enough for work, easy enough for the weekend.', []],
  ['msh06', 'sports-shorts', 'Sports shorts', 'ක්‍රීඩා කොට කලිසම', 'bottoms', 'men', 1690, 0, WAIST, 'waist', 'bottom', 'Polyester', 'Knee-length shorts with an elastic waist and side pockets.', []],
  ['ws09', 'ladies-fitted-t-shirt', 'Ladies fitted T-shirt', 'කාන්තා ටී ෂර්ට්', 'tops', 'women', 1190, 1390, TOPS, 'womens', 'top', 'Cotton', 'A fitted cotton tee with a round neck. The one to buy in every colour.', ['featured']],
  ['ws10', 'scoop-neck-t-shirt', 'Scoop neck T-shirt', 'ස්කූප් බෙල්ල ටී ෂර්ට්', 'tops', 'women', 1290, 0, TOPS, 'womens', 'top', 'Cotton', 'Light cotton with a wide neck. Cool to wear in the heat.', []],
  ['ws12', 'boat-neck-t-shirt', 'Boat neck T-shirt', 'බෝට් බෙල්ල ටී ෂර්ට්', 'tops', 'women', 1350, 0, TOPS, 'womens', 'top', 'Cotton blend', 'A relaxed tee with a wide boat neck and turned sleeves.', ['new']],
  ['wt01', 'ladies-tank-top', 'Ladies tank top', 'කාන්තා ටෑන්ක් ටොප්', 'tops', 'women', 990, 0, TOPS, 'womens', 'top', 'Cotton lycra', 'A plain stretch tank for layering or for the heat.', []],
  ['wt03', 'long-tank-top', 'Long tank top', 'දිග ටෑන්ක් ටොප්', 'tops', 'women', 1090, 0, TOPS, 'womens', 'top', 'Cotton lycra', 'A longer tank that sits over the hip. Soft and stretchy.', []],
  ['vt08', 'sleeveless-pocket-blouse', 'Sleeveless pocket blouse', 'අත් නැති බ්ලවුසය', 'tops', 'women', 2450, 2850, TOPS, 'womens', 'top', 'Viscose', 'A light sleeveless blouse with two chest pockets and a longer back hem.', ['featured', 'new', 'trending']],
  ['wh11', 'ladies-pullover-hoodie', 'Ladies pullover hoodie', 'කාන්තා හුඩි', 'outer', 'women', 3250, 0, TOPS, 'womens', 'top', 'Cotton jersey', 'A light hooded pullover with a front pocket.', ['featured']],
  ['wh07', 'ladies-zip-hoodie', 'Ladies zip hoodie', 'කාන්තා සිප් හුඩි', 'outer', 'women', 3850, 0, TOPS, 'womens', 'top', 'Cotton fleece', 'Full-zip hoodie with a contrast zip and two pockets.', []],
  ['wh06', 'hooded-zip-jacket', 'Hooded zip jacket', 'හුඩ් සහිත ජැකට්', 'outer', 'women', 4450, 0, TOPS, 'womens', 'top', 'Stretch polyester', 'A fitted hooded jacket with a contrast zip.', ['new']],
  ['wj02', 'cowl-neck-jacket', 'Cowl neck jacket', 'කව්ල් බෙල්ල ජැකට්', 'outer', 'women', 4950, 0, TOPS, 'womens', 'top', 'Brushed knit', 'A soft jacket with a high wrap collar that buttons at the side.', []],
  ['wp03', 'jogger-pants', 'Jogger pants', 'ජොගර් කලිසම', 'leggings', 'women', 2450, 0, TOPS, WB, 'bottom', 'Cotton blend', 'Loose joggers with a drawstring waist and cuffed ankles.', []],
  ['wp05', 'full-length-leggings', 'Full-length leggings', 'දිග ලෙගින්ස්', 'leggings', 'women', 1650, 0, TOPS, WB, 'bottom', 'Cotton lycra', 'Stretch leggings with a wide waistband that stays put.', ['featured']],
  ['wp13', 'capri-joggers', 'Capri joggers', 'කැප්රි කලිසම', 'leggings', 'women', 1950, 0, TOPS, WB, 'bottom', 'Cotton terry', 'Cropped joggers that end below the knee. Soft and easy.', ['new']],
  ['vp04', 'wide-leg-trousers', 'Wide-leg trousers', 'පළල් කකුල් කලිසම', 'leggings', 'women', 3250, 0, TOPS, WB, 'bottom', 'Viscose crepe', 'Flowing wide-leg trousers with a flat fold-over waist.', ['featured', 'trending']],
  ['vp06', 'drawstring-trousers', 'Drawstring trousers', 'නූල් ගැට කලිසම', 'leggings', 'women', 2950, 3350, TOPS, WB, 'bottom', 'Linen blend', 'Straight linen-blend trousers with a drawstring waist and side pockets.', []],
  ['vp08', 'printed-slim-trousers', 'Printed slim trousers', 'මුද්‍රිත කලිසම', 'leggings', 'women', 3450, 0, TOPS, WB, 'bottom', 'Cotton', 'Slim ankle-length trousers in a small all-over print.', ['new']],
  ['vp12', 'lace-shorts', 'Lace shorts', 'ලේස් කොට කලිසම', 'leggings', 'women', 2250, 0, TOPS, WB, 'bottom', 'Cotton lace', 'Lined lace shorts with a flat front.', []],
  ['vsk01', 'fold-over-maxi-skirt', 'Fold-over maxi skirt', 'දිග සාය', 'skirts', 'women', 2850, 0, TOPS, SK, 'bottom', 'Viscose jersey', 'A soft jersey maxi skirt with a fold-over waist. Falls straight to the ankle.', ['featured']],
  ['vsk02', 'flared-maxi-skirt', 'Flared maxi skirt', 'පුළුල් දිග සාය', 'skirts', 'women', 3150, 0, TOPS, SK, 'bottom', 'Viscose jersey', 'A maxi skirt that opens into a wide flare at the hem.', ['new']],
  ['vsk03', 'straight-maxi-skirt', 'Straight maxi skirt', 'කෙළින් දිග සාය', 'skirts', 'women', 2650, 2950, TOPS, SK, 'bottom', 'Cotton jersey', 'A plain, straight maxi skirt with a deep waistband.', []],
  ['vsk04', 'lace-midi-skirt', 'Lace midi skirt', 'ලේස් සාය', 'skirts', 'women', 3650, 0, TOPS, 'skirt-midi', 'bottom', 'Cotton lace', 'A lined lace skirt that ends below the knee.', ['featured', 'trending']],
  ['vsk06', 'a-line-maxi-skirt', 'A-line maxi skirt', 'ඒ-ලයින් දිග සාය', 'skirts', 'women', 2850, 0, TOPS, SK, 'bottom', 'Viscose jersey', 'An easy A-line maxi with a gathered fold-over waist.', []],
  ['vsk10', 'marled-maxi-skirt', 'Marled maxi skirt', 'මිශ්‍ර වර්ණ දිග සාය', 'skirts', 'women', 3350, 0, TOPS, SK, 'bottom', 'Knit jersey', 'A slim maxi skirt in a marled two-tone knit.', []],
  // sweatshirts and knitwear (front photograph only: they turn part of the way round in 3D)
  ['kn01', 'college-sweatshirt', 'College sweatshirt', 'කොලේජ් ස්වෙට්ෂර්ට්', 'knitwear', 'women', 3450, 0, TOPS, 'womens', 'top', 'Cotton fleece', 'A cropped fleece sweatshirt with a college print across the chest.', ['new', 'trending']],
  ['kn02', 'balloon-sleeve-jumper', 'Balloon sleeve jumper', 'බැලූන් අත් ජම්පරය', 'knitwear', 'women', 3950, 0, TOPS, 'womens', 'top', 'Cotton knit', 'A chunky knit jumper with full sleeves and a round neck.', ['featured', 'trending']],
  ['kn03', 'washed-crew-sweatshirt', 'Washed crew sweatshirt', 'සේදූ ස්වෙට්ෂර්ට්', 'knitwear', 'men', 3250, 3650, TOPS, 'mens-top', 'top', 'Cotton terry', 'A crew-neck sweatshirt washed for a soft, worn-in feel.', ['new']],
  ['kn04', 'denim-blazer', 'Denim blazer', 'ඩෙනිම් බ්ලේසරය', 'outer', 'men', 6450, 0, TOPS, 'mens-top', 'top', 'Washed denim', 'A light washed-denim blazer with two buttons and patch pockets.', ['trending']],
  ['kn05', 'check-shorts', 'Check shorts', 'කොටු කොට කලිසම', 'bottoms', 'men', 1890, 0, WAIST, 'waist', 'bottom', 'Cotton', 'Soft cotton check shorts with a drawstring waist.', ['new']],
  // dresses and kids wear (worn in the photographs, so they are shown as photographs only)
  ['dr01', 'tie-waist-dress', 'Tie-waist dress', 'ඉණ ගැට ගවුම', 'frocks', 'women', 3950, 0, DRESS, 'womens', 'dress', 'Viscose crepe', 'A short dress with wide sleeves and a tie at the waist.', ['new', 'trending']],
  ['dr02', 'button-front-midi-dress', 'Button-front midi dress', 'බොත්තම් මිඩි ගවුම', 'frocks', 'women', 4450, 0, DRESS, 'womens', 'dress', 'Linen blend', 'A sleeveless midi dress that buttons down the front, with a belt.', ['featured']],
  ['dr03', 'long-sleeve-shift-dress', 'Long sleeve shift dress', 'දිගු අත් ගවුම', 'frocks', 'women', 3650, 0, DRESS, 'womens', 'dress', 'Crepe', 'A simple shift dress with long sleeves.', []],
  ['dr04', 'pinstripe-one-shoulder-dress', 'Pinstripe one-shoulder dress', 'ඉරි ගවුම', 'frocks', 'women', 4950, 5450, DRESS, 'womens', 'dress', 'Stretch suiting', 'A fitted one-shoulder dress in a fine pinstripe.', ['trending']],
  ['dr05', 'floral-slip-dress', 'Floral slip dress', 'මල් මෝස්තර ගවුම', 'frocks', 'women', 2950, 0, DRESS, 'womens', 'dress', 'Viscose', 'A light floral slip dress with thin straps.', ['new']],
  ['dr06', 'wrap-t-shirt-dress', 'Wrap T-shirt dress', 'රැප් ටී ෂර්ට් ගවුම', 'frocks', 'women', 3250, 0, DRESS, 'womens', 'dress', 'Cotton jersey', 'A relaxed T-shirt dress with a wrap front.', []],
  ['dr07', 'high-neck-mini-dress', 'High-neck mini dress', 'උස් බෙල්ල ගවුම', 'frocks', 'women', 3450, 0, DRESS, 'womens', 'dress', 'Ponte knit', 'A short-sleeved mini dress with a high neck.', []],
  ['kd01', 'boys-denim-jacket', "Boys' denim jacket", 'පිරිමි ළමා ඩෙනිම් ජැකට්', 'kids', 'kids', 3250, 0, KID, '', 'kids', 'Denim', 'A washed denim jacket with patches, made tough for play.', ['new']],
  ['kd02', 'girls-print-t-shirt', "Girls' print T-shirt", 'ගැහැණු ළමා ටී ෂර්ට්', 'kids', 'kids', 1190, 0, KID, '', 'kids', 'Cotton', 'A soft cotton tee with an all-over print.', ['featured']],
  ['kd03', 'boys-short-sleeve-shirt', "Boys' short sleeve shirt", 'පිරිමි ළමා කමිසය', 'kids', 'kids', 1450, 1650, KID, '', 'kids', 'Cotton', 'A light cotton shirt with short sleeves for school days and outings.', []],
  // bags, shoes and accessories
  ['bg01', 'yoga-tote-bag', 'Yoga tote bag', 'ටෝට් බෑගය', 'bags', 'accessories', 3450, 0, ONE, '', 'accessory', 'Canvas', 'A tall canvas tote with a strap for a mat and a zip pocket inside.', ['featured']],
  ['bg02', 'day-backpack', 'Day backpack', 'බැක්පැක් බෑගය', 'bags', 'accessories', 4250, 0, ONE, '', 'accessory', 'Nylon', 'A light backpack with padded straps and two main pockets.', ['new', 'trending']],
  ['bg03', 'messenger-bag', 'Messenger bag', 'මැසෙන්ජර් බෑගය', 'bags', 'accessories', 4950, 0, ONE, '', 'accessory', 'Nylon', 'A wide messenger bag with clip buckles and a padded strap.', []],
  ['bg04', 'weekend-duffle', 'Weekend duffle', 'ඩෆල් බෑගය', 'bags', 'accessories', 5450, 5950, ONE, '', 'accessory', 'Cotton canvas', 'A soft canvas duffle that holds two days of clothes.', ['featured']],
  ['bg05', 'gym-duffle-bag', 'Gym duffle bag', 'ජිම් බෑගය', 'bags', 'accessories', 3950, 0, ONE, '', 'accessory', 'Polyester', 'A barrel duffle with a shoulder strap and a wide zip opening.', []],
  ['bg06', 'sling-pack', 'Sling pack', 'ස්ලිං බෑගය', 'bags', 'accessories', 2950, 0, ONE, '', 'accessory', 'Nylon', 'A one-strap pack that sits close to the back.', ['new']],
  ['bg07', 'tassel-handbag', 'Tassel handbag', 'අත් බෑගය', 'bags', 'accessories', 5950, 0, ONE, '', 'accessory', 'Faux leather', 'A structured handbag with two handles and a tassel.', ['featured', 'trending']],
  ['sh01', 'two-tone-sneakers', 'Two-tone sneakers', 'ස්නීකර්ස්', 'shoes', 'accessories', 5450, 0, SHOE, '', 'accessory', 'Leather upper', 'Plain white sneakers with a black heel panel.', ['new', 'trending']],
  ['sh03', 'canvas-sneakers', 'Canvas sneakers', 'කැන්වස් සපත්තු', 'shoes', 'accessories', 4450, 4950, SHOE, '', 'accessory', 'Canvas', 'Low canvas sneakers with a tan heel tab.', []],
  ['ac01', 'plain-cap', 'Plain cap', 'තොප්පිය', 'accessories', 'accessories', 1250, 0, ONE, '', 'accessory', 'Cotton twill', 'A six-panel cap with an adjustable strap.', ['featured']],
  ['ac02', 'leather-belt', 'Leather belt', 'සම් පටිය', 'accessories', 'accessories', 1950, 0, ['32', '34', '36', '38'], '', 'accessory', 'Leather', 'A brown leather belt with a brushed metal buckle.', []],
  ['ac03', 'round-sunglasses', 'Round sunglasses', 'අව් කණ්ණාඩි', 'accessories', 'accessories', 2450, 0, ONE, '', 'accessory', 'Metal frame', 'Round metal-frame sunglasses with amber lenses.', ['new']],
];
// the shop's house labels (placeholders: replace them with the real brands in Admin → Home page → Brands)
const brandOf = (cat, dept) => (dept === 'kids' ? 'Little Kade' : ['bags', 'shoes', 'accessories'].includes(cat) ? 'KADE CARRY' : dept === 'women' ? 'Kade Woman' : ['tshirts'].includes(cat) ? 'Kade Basics' : ['bottoms'].includes(cat) ? 'KOLAMBA ACTIVE' : 'KADE');
export const PRODUCTS = ROWS.map(([code, slug, name, si, cat, dept, price, mrp, sizes, chart, fit, material, desc, tags], i) => ({ id: 'p-' + slug, code, ref: 'KK ' + (6001 + i * 7), slug, name, si, cat, dept, price, mrp, sizes, chart, fit, material, desc, tags, unit: 'pcs', brand: brandOf(cat, dept), colors: PHOTOS[code] || [] })).filter((p) => p.colors.length);
