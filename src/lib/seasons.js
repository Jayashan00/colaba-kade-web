// Seasons re-dress the shop: colours, the ribbon, the welcome offer and a light animation.
// The owner switches them on by calendar (automatic) or by hand in Admin → Seasons and offers.
// Artwork names refer to the Microsoft Fluent emoji pictures in /public/season (MIT licence).
// fx: fall = picture that drifts down the page, hang = pictures that hang under the menu,
//     flyby = Santa's sleigh crossing the page, fireworks = firework bursts.
export const SEASONS = [
  { id: 'christmas', name: 'Christmas', greet: 'Merry Christmas', local: 'සුබ නත්තලක් වේවා', from: '12-01', to: '12-26', art: 'christmas_tree',
    vars: { tag: '200 16 46', 'tag-ink': '255 255 255', ribbon: '11 61 44', 'ribbon-ink': '255 255 255' },
    fx: { fall: 'snowflake', flyby: 'santa', hang: ['wrapped_gift', 'bell', 'christmas_tree', 'bell', 'wrapped_gift'] },
    ribbon: 'Christmas week: 15% off hoodies and jackets', popup: { title: 'Christmas week at the Kade', body: 'Hoodies and jackets are 15% off until the 26th, and this code takes another 10% off your whole bag.', code: 'NATHTHAL', href: '/shop?offer=1' } },
  { id: 'newyear', name: 'New Year', greet: 'Happy New Year', local: 'සුබ නව වසරක් වේවා', from: '12-27', to: '01-01', art: 'party_popper',
    vars: { tag: '200 16 46', 'tag-ink': '255 255 255', ribbon: '0 0 0', 'ribbon-ink': '255 214 80' },
    fx: { fireworks: true },
    ribbon: 'Start the year in something new', popup: { title: 'A new year, a new look', body: 'Rs 500 off when you spend Rs 7,500 or more this week.', code: 'KADE500', href: '/shop?sort=new' } },
  { id: 'school', name: 'New school term', greet: 'Ready for the new term', local: 'නව පාසල් වාරයට සූදානම්', from: '01-02', to: '01-20', art: 'backpack',
    vars: { tag: '37 99 235', 'tag-ink': '255 255 255', ribbon: '18 44 104', 'ribbon-ink': '255 255 255' },
    fx: {},
    ribbon: 'New term: 10% off T-shirts', popup: { title: 'Ready for the first day', body: 'T-shirts are 10% off until the term begins.', code: '', href: '/shop?cat=tshirts' } },
  { id: 'valentine', name: "Valentine's", greet: "Happy Valentine's Day", local: 'ආදරණීය සුබ පැතුම්', from: '02-07', to: '02-14', art: 'heart_with_ribbon',
    vars: { tag: '224 36 94', 'tag-ink': '255 255 255', ribbon: '92 14 42', 'ribbon-ink': '255 235 240' },
    fx: { fall: 'red_heart' },
    ribbon: 'Something to wear on the 14th', popup: { title: 'Dressed for the 14th', body: 'Take 10% off your whole bag with this code.', code: 'LOVE10', href: '/shop?dept=women' } },
  { id: 'eid', name: 'Ramadan & Eid', greet: 'Eid Mubarak', local: 'ඊද් මුබාරක්', from: '03-01', to: '03-12', art: 'star_and_crescent',
    vars: { tag: '13 122 92', 'tag-ink': '255 255 255', ribbon: '13 77 59', 'ribbon-ink': '255 248 225' },
    fx: { fall: 'glowing_star', hang: ['crescent_moon', 'star', 'mosque', 'star', 'crescent_moon'] },
    ribbon: 'Eid collection: 10% off ladies tops, hoodies and jackets', popup: { title: 'Eid Mubarak', body: 'New clothes for the festival: ladies tops, hoodies and jackets are 10% off.', code: '', href: '/shop?offer=1' } },
  { id: 'avurudu', name: 'Sinhala & Tamil New Year', greet: 'Suba Aluth Avuruddak Wewa', local: 'සුබ අලුත් අවුරුද්දක් වේවා', from: '04-01', to: '04-16', art: 'sun',
    vars: { tag: '200 30 34', 'tag-ink': '255 255 255', ribbon: '160 22 26', 'ribbon-ink': '255 243 214' },
    fx: { fall: 'hibiscus', hang: ['firecracker', 'diya_lamp', 'sun', 'diya_lamp', 'firecracker'] },
    ribbon: 'Avurudu deals: 12% off T-shirts and ladies tops', popup: { title: 'Avurudu deals are in', body: 'New clothes for the new year. T-shirts and ladies tops are 12% off, and this code adds Rs 500 off over Rs 7,500.', code: 'AVURUDU', href: '/shop?offer=1' } },
  { id: 'vesak', name: 'Vesak', greet: 'Happy Vesak', local: 'සුබ වෙසක් මංගල්‍යයක් වේවා', from: '05-01', to: '05-25', art: 'lotus',
    vars: { tag: '196 132 12', 'tag-ink': '255 255 255', ribbon: '22 34 92', 'ribbon-ink': '255 250 230' },
    fx: { fall: 'lotus', hang: ['red_paper_lantern', 'candle', 'red_paper_lantern', 'candle', 'red_paper_lantern'] },
    ribbon: 'Vesak week: 10% off T-shirts', popup: { title: 'Vesak week', body: 'T-shirts are 10% off through Vesak week.', code: '', href: '/shop?offer=1' } },
  { id: 'deepavali', name: 'Deepavali', greet: 'Happy Deepavali', local: 'தீபாவளி நல்வாழ்த்துக்கள்', from: '10-25', to: '11-08', art: 'diya_lamp',
    vars: { tag: '233 30 99', 'tag-ink': '255 255 255', ribbon: '70 18 88', 'ribbon-ink': '255 236 200' },
    fx: { fall: 'sparkles', fireworks: true, hang: ['diya_lamp', 'sparkler', 'diya_lamp', 'sparkler', 'diya_lamp'] },
    ribbon: 'Deepavali: 10% off ladies tops', popup: { title: 'Festival of lights', body: 'Ladies tops are 10% off for Deepavali.', code: '', href: '/shop?cat=tops' } },
  { id: 'megasale', name: 'Mega sale', greet: 'Mega sale', local: 'මහා වට්ටම්', from: '11-09', to: '11-12', art: 'shopping_bags',
    vars: { tag: '215 38 46', 'tag-ink': '255 255 255', ribbon: '215 38 46', 'ribbon-ink': '255 255 255' },
    fx: { fall: 'label' },
    ribbon: '20% off everything, four days only', popup: { title: 'Four days. 20% off everything.', body: 'The whole shop is marked down until the 12th. No code needed.', code: '', href: '/shop?offer=1' } },
];

const md = (d) => String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const inWindow = (today, from, to) => (from <= to ? today >= from && today <= to : today >= from || today <= to);
const merge = (s, o = {}) => ({ ...s, ...o, fx: { ...s.fx, ...(o.fx || {}) }, popup: { ...s.popup, ...(o.popup || {}) }, enabled: o.enabled !== false });

// season = { mode: 'auto' | 'manual' | 'off', manual: id, overrides: { [id]: {...} } }
export function resolveSeason(season, now = new Date()) {
  if (!season || season.mode === 'off') return null;
  const all = SEASONS.map((s) => merge(s, season.overrides?.[s.id]));
  if (season.mode === 'manual') return all.find((s) => s.id === season.manual) || null;
  const today = md(now);
  return all.find((s) => s.enabled && inWindow(today, s.from, s.to)) || null;
}
export const seasonList = (season) => SEASONS.map((s) => merge(s, season?.overrides?.[s.id]));
export const seasonDefaults = (id) => SEASONS.find((s) => s.id === id);
