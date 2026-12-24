// Delivery zones: A = Colombo, B = neighbouring districts, C = the rest of the island.
export const DISTRICTS = [
  ['Colombo', 'A'], ['Gampaha', 'B'], ['Kalutara', 'B'], ['Kandy', 'C'], ['Matale', 'C'], ['Nuwara Eliya', 'C'], ['Galle', 'C'], ['Matara', 'C'], ['Hambantota', 'C'],
  ['Jaffna', 'C'], ['Kilinochchi', 'C'], ['Mannar', 'C'], ['Vavuniya', 'C'], ['Mullaitivu', 'C'], ['Batticaloa', 'C'], ['Ampara', 'C'], ['Trincomalee', 'C'],
  ['Kurunegala', 'C'], ['Puttalam', 'C'], ['Anuradhapura', 'C'], ['Polonnaruwa', 'C'], ['Badulla', 'C'], ['Monaragala', 'C'], ['Ratnapura', 'C'], ['Kegalle', 'C'],
].map(([name, zone]) => ({ name, zone }));
export const zoneOf = (district) => DISTRICTS.find((d) => d.name === district)?.zone || 'C';

// Couriers do not deliver on Sundays.
export function addWorkingDays(from, n) { const d = new Date(from); let left = n; while (left > 0) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) left--; } return d.getTime(); }
export function etaFor(settings, district, from = Date.now()) { const z = settings.delivery[zoneOf(district)]; return { from: addWorkingDays(from, z.days[0]), to: addWorkingDays(from, z.days[1]) }; }
export function deliveryFee(settings, district, method, subtotal) { if (method === 'pickup') return 0; if (settings.delivery.freeOver && subtotal >= settings.delivery.freeOver) return 0; return settings.delivery[zoneOf(district)].fee; }
