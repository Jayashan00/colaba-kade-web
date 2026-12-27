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
  delivery: { A: { fee: 350, days: [1, 2] }, B: { fee: 400, days: [2, 3] }, C: { fee: 480, days: [3, 5] }, freeOver: 5000, pickup: true },
  // one point for every Rs 100 spent; one point takes Rs 1 off a later order
  loyalty: { enabled: true, rsPerPoint: 100 },
  // "pay in 3" lines under each price. Switch a partner on only when the shop has a merchant account with it.
  instalments: [
    { id: 'koko', name: 'KOKO', parts: 3, style: 'pay', on: true, logo: '', color: '#7b61ff', info: 'Split the price into 3 interest-free payments with KOKO. Choose KOKO at checkout once the shop has it switched on.' },
    { id: 'mintpay', name: 'mintpay', parts: 3, style: 'cashback', cashback: 3, on: true, logo: '', color: '#0f1f3d', info: 'Pay in 3 interest-free parts with Mintpay, or pay in full and get cashback.' },
    { id: 'payzy', name: 'PayZy', parts: 4, style: 'upto', on: true, logo: '', color: '#1d8fe1', info: 'Spread the price over up to 4 monthly payments with PayZy.' },
  ],
  currency: { usd: true, rate: 300 },   // rupees to one US dollar, for visitors who switch the price display
  chat: true, rewardsButton: true,
  sound: true,
  pos: { demoFeed: true, everySec: 35 },
  demo: true, // shows the sample-slip buttons and the demo guide; switch off when the shop goes live
};

// Demo admin sign-in. The real admin accounts move to the server in the build phase.
export const DEMO_ADMIN = { email: 'owner@kolambakade.lk', password: 'kade2026' };
