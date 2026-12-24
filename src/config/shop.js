// ─────────────────────────────────────────────────────────────────────────────
//  SHOP DETAILS — edit this file before sending the link to the shop owner.
//  Everything marked PLACEHOLDER is a stand-in; put the shop's real details here.
//  (The same fields can be changed later in Admin → Settings.)
// ─────────────────────────────────────────────────────────────────────────────
export const SHOP = {
  name: 'Kolamba Kade',
  nameSi: 'කොළඹ කඩේ',
  line: 'Clothing and textiles for the whole family',
  phone: '011 000 0000',                 // PLACEHOLDER
  whatsapp: '94700000000',               // PLACEHOLDER (country code, no +)
  email: 'hello@kolambakade.example',    // PLACEHOLDER
  address: ['Shop address line', 'Colombo'], // PLACEHOLDER
  hours: 'Open every day, 9.00 am to 8.00 pm', // PLACEHOLDER
  social: { facebook: '', instagram: '', tiktok: '' },
  posUrl: 'https://pos.nodemor.io/app',
};

export const DEFAULT_SETTINGS = {
  shop: SHOP,
  // bank accounts shown at checkout for slip payments — PLACEHOLDER
  banks: [{ id: 'b1', bank: 'Bank name', branch: 'Branch', holder: 'Kolamba Kade', account: '0012 3456 7890' }],
  payments: { cod: true, bank: true, card: false },
  confirmMinutes: 10,
  delivery: { A: { fee: 350, days: [1, 2] }, B: { fee: 400, days: [2, 3] }, C: { fee: 480, days: [3, 5] }, freeOver: 10000, pickup: true },
  loyalty: { enabled: true, rsPerPoint: 100 },
  sound: true,
  pos: { demoFeed: true, everySec: 35 },
  demo: true, // shows the sample-slip buttons and the demo guide; switch off when the shop goes live
};

// Demo admin sign-in. The real admin accounts move to the server in the build phase.
export const DEMO_ADMIN = { email: 'owner@kolambakade.lk', password: 'kade2026' };
