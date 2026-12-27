// Everything on the home page that the owner can change in Admin → Home page: announcement, film, banners,
// tiles, the moving words, the brand strip and the welcome offer. Photographs are placeholders (see README).
// A picture or film the owner uploads is kept in the browser's database and referred to as "idb:<key>" (see media.js).
export const DEFAULT_SITE = {
  announce: { on: true, text: 'FREE DELIVERY ON EVERY ORDER OVER Rs 5,000' },
  hero: { on: true, video: '/video/hero.mp4', poster: '/video/hero-poster.webp', title: 'Dressed for every day', sub: 'New tops, trousers, bags and more, on the shelf at the shop right now.', cta: 'Shop new arrivals', href: '/shop?sort=new' },
  slides: [
    { id: 's1', img: '/hero/slide-1.webp', pos: '72% 20%', style: 'serif', tone: 'dark', kicker: 'The', title: 'WEEKDAY EDIT', sub: 'EASY. SMART. EVERY DAY.', cta: '', href: '/shop?dept=women' },
    { id: 's2', img: '/hero/slide-2.webp', pos: '80% 30%', style: 'bold', tone: 'dark', kicker: 'Kolamba Kade', title: 'HAS GREAT', accent: 'BASICS', sub: 'TEES, HOODIES AND JOGGERS IN EVERY SIZE', cta: '', href: '/shop?dept=men' },
    { id: 's3', img: '/hero/slide-6.webp', pos: '78% 50%', style: 'script', tone: 'dark', kicker: 'EXCLUSIVE', title: 'BAGS & SHOES', accent: 'Collection', sub: '', cta: '', href: '/shop?dept=accessories' },
    { id: 's4', img: '/hero/slide-5.webp', pos: '50% 30%', side: 'right', style: 'classic', tone: 'light', kicker: 'Evening', title: 'SMART STYLE', sub: 'REFINED LOOKS FOR A NIGHT OUT', cta: 'EXPLORE THE COLLECTION', href: '/shop?cat=outer' },
    { id: 's5', img: '/hero/slide-3.webp', pos: '70% 30%', style: 'serif', tone: 'dark', kicker: 'The', title: 'ESSENTIALS', sub: 'FITTED TEES. EASY TROUSERS.', cta: '', href: '/shop?cat=tops' },
    { id: 's6', img: '/hero/slide-4.webp', pos: '66% 40%', style: 'bold', tone: 'dark', kicker: 'Street ready', title: 'LAYER UP', accent: 'JACKETS', sub: 'RAIN, TRACK AND FLEECE', cta: '', href: '/shop?cat=outer' },
    { id: 's7', img: '/hero/slide-7.webp', pos: '74% 20%', style: 'script', tone: 'dark', kicker: 'NEW IN', title: 'LADIES TOPS', accent: 'Collection', sub: '', cta: '', href: '/shop?cat=tops' },
    { id: 's8', img: '/hero/slide-8.webp', pos: '60% 20%', style: 'classic', tone: 'dark', kicker: 'Soft', title: 'KNITS & LAYERS', sub: 'SWEATSHIRTS AND KNITWEAR, JUST IN', cta: 'EXPLORE THE COLLECTION', href: '/shop?cat=knitwear' },
  ],
  mosaic: {
    marquee: 'EXPLORE KOLAMBA KADE WOMEN COLLECTIONS',
    main: { img: '/tiles/mosaic-main.webp', title: 'Shop the Latest', href: '/shop?sort=new' },
    a: { img: '/tiles/mosaic-women.webp', title: "Women's Collection", href: '/shop?dept=women' },
    b: { img: '/tiles/mosaic-men.webp', title: "Men's Collections", href: '/shop?dept=men' },
  },
  categories: [
    { id: 'c1', img: '/tiles/cat-women.webp', title: 'WOMENS', href: '/shop?dept=women' },
    { id: 'c2', img: '/tiles/cat-men.webp', title: 'MENS', href: '/shop?dept=men' },
    { id: 'c3', img: '/tiles/cat-kids.webp', title: 'KIDS', href: '/shop?dept=kids' },
    { id: 'c4', img: '/tiles/cat-dresses.webp', title: 'DRESSES', href: '/shop?cat=frocks' },
    { id: 'c5', img: '/tiles/cat-bags.webp', title: 'BAGS & SHOES', href: '/shop?dept=accessories' },
    { id: 'c6', img: '/tiles/cat-accessories.webp', title: 'ACCESSORIES', href: '/shop?cat=accessories' },
  ],
  collections: [
    { id: 'k1', kind: 'new', title: 'New Arrivals', href: '/shop?sort=new' },
    { id: 'k2', kind: 'sale', title: 'Sale', href: '/shop?offer=1' },
    { id: 'k3', kind: 'gift', title: 'Gift Vouchers', href: '/gift-cards' },
    { id: 'k4', kind: 'photo', img: '/tiles/col-office.webp', title: 'Office Wear', href: '/shop?dept=women' },
    { id: 'k5', kind: 'photo', img: '/tiles/col-casual.webp', title: 'Weekend Casual', href: '/shop?cat=tops' },
    { id: 'k6', kind: 'photo', img: '/tiles/col-smart.webp', title: 'Smart Menswear', href: '/shop?dept=men' },
    { id: 'k7', kind: 'photo', img: '/tiles/col-denim.webp', title: 'Jackets & Layers', href: '/shop?cat=outer' },
  ],
  trending: { word: 'TRENDING', img: '/tiles/trending-model.webp' },
  mens: { img: '/tiles/mens-block.webp', title: "From Kolamba Kade Men's Collection", sub: "Branded men's choice", href: '/shop?dept=men' },
  wide: { img: '/hero/wide-1.webp', pos: '30% 40%', script: 'The art of dressing well', href: '/shop' },
  brands: [
    { id: 'b1', name: 'KADE', font: 'heavy', logo: '' }, { id: 'b2', name: 'Kade Basics', font: 'type', logo: '' },
    { id: 'b3', name: 'Kade Woman', font: 'script', logo: '' }, { id: 'b4', name: 'KOLAMBA ACTIVE', font: 'cond', logo: '' },
    { id: 'b5', name: 'Little Kade', font: 'serif', logo: '' }, { id: 'b6', name: 'KADE CARRY', font: 'sans', logo: '' },
  ],
  popup: { on: true, img: '/tiles/popup.webp', title: 'Welcome to Kolamba Kade', body: 'Take Rs 500 off your first order over Rs 7,500 with this code.', code: 'KADE500', href: '/shop?sort=new' },
  menu: { women: '/tiles/menu-women.webp', men: '/tiles/menu-men.webp', kids: '/tiles/menu-kids.webp', accessories: '/tiles/menu-accessories.webp' },
  fx: { snow: true },
};
export const mergeSite = (saved = {}) => { const out = { ...DEFAULT_SITE }; for (const k of Object.keys(saved || {})) { const d = DEFAULT_SITE[k], v = saved[k]; out[k] = d && !Array.isArray(d) && typeof d === 'object' && v && typeof v === 'object' ? { ...d, ...v } : v; } return out; };
export const BRAND_FONT = { heavy: 'font-heavy tracking-tight', type: 'font-type', script: 'font-script text-[1.5em] leading-none', cond: 'font-cond tracking-[.08em] text-[1.25em]', serif: 'font-serif italic', sans: 'font-sans font-extrabold tracking-[.22em]' };
