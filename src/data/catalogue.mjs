// Demo catalogue for Kolamba Kade, laid out the way the shop's POS keeps it:
// category → product → one variant per size and colour.
// The photographs are placeholders from the open Magento "Luma" sample store (see README for the licence).
// The shop replaces them with its own photos in Admin → Products and stock.
import PHOTOS from './photos.json';

export const kebab = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// The POS category list. The shop shows a category once it has products in it.
export const CATEGORIES = [
  { id: 'tshirts', name: 'T-shirts', si: 'ටී ෂර්ට්', color: '#3D4C92' },
  { id: 'outer', name: 'Hoodies & jackets', si: 'හුඩි සහ ජැකට්', color: '#1F2A5C' },
  { id: 'bottoms', name: 'Trousers & shorts', si: 'කලිසම්', color: '#2D3A79' },
  { id: 'tops', name: 'Ladies tops', si: 'හැට්ට සහ ටොප්', color: '#C4840C' },
  { id: 'leggings', name: 'Leggings & pants', si: 'ලෙගින්ස්', color: '#B02A4C' },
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
const ROWS = [
  ['ms01', 'crew-neck-t-shirt', 'Crew neck T-shirt', 'රවුම් බෙල්ල ටී ෂර්ට්', 'tshirts', 'men', 1290, 1490, [...TOPS, 'XXL'], 'mens-top', 'top', 'Cotton', 'An everyday cotton tee with a collar that keeps its shape. Pre-shrunk, so it fits the same after washing.', ['featured']],
  ['ms06', 'quick-dry-t-shirt', 'Quick-dry T-shirt', 'ඉක්මනින් වේලෙන ටී ෂර්ට්', 'tshirts', 'men', 1650, 0, TOPS, 'mens-top', 'top', 'Polyester knit', 'Light fabric that dries fast. Good for the gym, a match, or a hot day in town.', ['new']],
  ['ms07', 'long-sleeve-t-shirt', 'Long sleeve T-shirt', 'දිගු අත් ටී ෂර්ට්', 'tshirts', 'men', 1990, 0, TOPS, 'mens-top', 'top', 'Cotton blend', 'A long-sleeve tee with contrast stitching. Warm enough for air-conditioned offices.', []],
  ['ms11', 'v-neck-t-shirt', 'V-neck T-shirt', 'වී බෙල්ල ටී ෂර්ට්', 'tshirts', 'men', 1390, 0, TOPS, 'mens-top', 'top', 'Cotton', 'Soft cotton with a neat V neck. Sits close without being tight.', []],
  ['mh01', 'henley-hoodie', 'Henley hoodie', 'හෙන්ලි හුඩි', 'outer', 'men', 3450, 3950, TOPS, 'mens-top', 'top', 'Cotton jersey', 'A light hooded henley with a chest pocket and contrast sleeves. Thin enough to wear all year.', ['featured']],
  ['mh09', 'pullover-hoodie', 'Pullover hoodie', 'පුල්ඕවර් හුඩි', 'outer', 'men', 3850, 0, TOPS, 'mens-top', 'top', 'Fleece', 'Brushed fleece hoodie with a front pocket. Made for up-country mornings.', ['new', 'featured']],
  ['mh12', 'striped-zip-hoodie', 'Striped zip hoodie', 'ඉරි සහිත සිප් හුඩි', 'outer', 'men', 4250, 0, TOPS, 'mens-top', 'top', 'Cotton fleece', 'Full-zip hoodie in a soft stripe, lined in the hood.', []],
  ['mh04', 'crew-sweatshirt', 'Crew sweatshirt', 'ක්‍රූ ස්වෙට්ෂර්ට්', 'outer', 'men', 3250, 0, TOPS, 'mens-top', 'top', 'Cotton terry', 'A plain crew-neck sweatshirt. Easy over a shirt or a tee.', []],
  ['mj01', 'rain-jacket', 'Rain jacket', 'වැහි ජැකට්', 'outer', 'men', 5950, 0, TOPS, 'mens-top', 'top', 'Water-resistant nylon', 'A light hooded jacket that keeps the monsoon off and folds into a bag.', ['featured']],
  ['mj06', 'track-jacket', 'Track jacket', 'ට්‍රැක් ජැකට්', 'outer', 'men', 4750, 0, TOPS, 'mens-top', 'top', 'Polyester', 'Zip-through track jacket with a stand collar and two pockets.', ['new']],
  ['mj08', 'fleece-jacket', 'Fleece jacket', 'ෆ්ලීස් ජැකට්', 'outer', 'men', 5450, 0, TOPS, 'mens-top', 'top', 'Polar fleece', 'Warm, soft fleece for hill-country trips and early starts.', []],
  ['mp02', 'jogger-trousers', 'Jogger trousers', 'ජොගර් කලිසම', 'bottoms', 'men', 2950, 0, WAIST, 'waist', 'bottom', 'Polyester knit', 'Straight-leg joggers with deep pockets and a drawstring waist.', ['featured']],
  ['mp11', 'cotton-trousers', 'Cotton trousers', 'කපු කලිසම', 'bottoms', 'men', 3450, 3950, [...WAIST, '38'], 'waist', 'bottom', 'Cotton twill', 'Flat-front cotton trousers. Smart enough for work, easy enough for the weekend.', []],
  ['mp08', 'track-pants', 'Track pants', 'ට්‍රැක් කලිසම', 'bottoms', 'men', 2650, 0, WAIST, 'waist', 'bottom', 'Polyester', 'Light track pants with a zip pocket at the back.', []],
  ['msh06', 'sports-shorts', 'Sports shorts', 'ක්‍රීඩා කොට කලිසම', 'bottoms', 'men', 1690, 0, WAIST, 'waist', 'bottom', 'Polyester', 'Knee-length shorts with an elastic waist and side pockets.', []],
  ['msh10', 'cotton-shorts', 'Cotton shorts', 'කපු කොට කලිසම', 'bottoms', 'men', 1890, 0, WAIST, 'waist', 'bottom', 'Cotton', 'Soft cotton shorts for home and the beach.', ['new']],
  ['ws01', 'ladies-classic-t-shirt', 'Ladies classic T-shirt', 'කාන්තා ටී ෂර්ට්', 'tops', 'women', 1190, 1390, TOPS, 'womens', 'top', 'Cotton', 'A fitted cotton tee with a round neck. The one to buy in every colour.', ['featured']],
  ['ws03', 'gathered-t-shirt', 'Gathered T-shirt', 'රැලි සහිත ටී ෂර්ට්', 'tops', 'women', 1590, 0, TOPS, 'womens', 'top', 'Cotton blend', 'Side gathers give this tee a little shape. Cap sleeves, V neck.', ['new']],
  ['ws10', 'scoop-neck-t-shirt', 'Scoop neck T-shirt', 'ස්කූප් බෙල්ල ටී ෂර්ට්', 'tops', 'women', 1290, 0, TOPS, 'womens', 'top', 'Cotton', 'Light cotton with a wide neck. Cool to wear in the heat.', []],
  ['ws11', 'ladies-v-neck-t-shirt', 'Ladies V-neck T-shirt', 'කාන්තා වී බෙල්ල ටී ෂර්ට්', 'tops', 'women', 1350, 0, TOPS, 'womens', 'top', 'Cotton', 'A relaxed V-neck tee that sits well tucked in or left out.', []],
  ['wh01', 'drape-neck-top', 'Drape neck top', 'ඩ්‍රේප් බෙල්ල ටොප්', 'tops', 'women', 2290, 0, TOPS, 'womens', 'top', 'Viscose jersey', 'A long-sleeve top with a soft draped neck. Dresses up with trousers.', ['featured']],
  ['wh02', 'long-sleeve-top', 'Long sleeve top', 'දිගු අත් ටොප්', 'tops', 'women', 2150, 0, TOPS, 'womens', 'top', 'Cotton jersey', 'A plain long-sleeve top that layers under a jacket.', []],
  ['wh09', 'raglan-sweatshirt', 'Raglan sweatshirt', 'රැග්ලන් ස්වෙට්ෂර්ට්', 'outer', 'women', 2950, 0, TOPS, 'womens', 'top', 'Cotton terry', 'Two-tone sweatshirt with raglan sleeves.', ['new']],
  ['wj01', 'ruched-zip-jacket', 'Ruched zip jacket', 'සිප් ජැකට්', 'outer', 'women', 4950, 0, TOPS, 'womens', 'top', 'Stretch polyester', 'A fitted zip jacket with gathered detail down the front.', []],
  ['wj06', 'quilted-jacket', 'Quilted jacket', 'ක්විල්ටඩ් ජැකට්', 'outer', 'women', 6450, 6950, TOPS, 'womens', 'top', 'Quilted nylon', 'A light hooded quilted jacket. Warm without the weight.', ['featured']],
  ['wj07', 'soft-shell-jacket', 'Soft shell jacket', 'සොෆ්ට් ෂෙල් ජැකට්', 'outer', 'women', 5250, 0, TOPS, 'womens', 'top', 'Soft shell', 'Wind-resistant jacket with a high collar and zip pockets.', []],
  ['wj09', 'half-zip-pullover', 'Half-zip pullover', 'අඩ සිප් පුල්ඕවර්', 'outer', 'women', 3650, 0, TOPS, 'womens', 'top', 'Brushed knit', 'A half-zip pullover with thumb holes in the cuffs.', []],
  ['wp03', 'jogger-pants', 'Jogger pants', 'ජොගර් කලිසම', 'leggings', 'women', 2450, 0, TOPS, 'womens-bottom', 'bottom', 'Cotton blend', 'Loose joggers with a drawstring waist and cuffed ankles.', []],
  ['wp05', 'full-length-leggings', 'Full-length leggings', 'දිග ලෙගින්ස්', 'leggings', 'women', 1650, 0, TOPS, 'womens-bottom', 'bottom', 'Cotton lycra', 'Stretch leggings with a wide waistband that stays put.', ['featured']],
  ['wp13', 'capri-joggers', 'Capri joggers', 'කැප්රි කලිසම', 'leggings', 'women', 1950, 0, TOPS, 'womens-bottom', 'bottom', 'Cotton terry', 'Cropped joggers that end below the knee. Soft and easy.', ['new']],
];
export const PRODUCTS = ROWS.map(([code, slug, name, si, cat, dept, price, mrp, sizes, chart, fit, material, desc, tags]) => ({ id: 'p-' + slug, code, slug, name, si, cat, dept, price, mrp, sizes, chart, fit, material, desc, tags, unit: 'pcs', brand: 'Kolamba Kade', colors: PHOTOS[code] || [] })).filter((p) => p.colors.length);
