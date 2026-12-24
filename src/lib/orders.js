// One vocabulary for order states, used by the customer's tracking page and the admin panel alike.
export const STEPS = ['awaiting', 'confirmed', 'packing', 'ready', 'shipped', 'delivered'];
export const STATUS = {
  awaiting: { label: 'Waiting for confirmation', short: 'To confirm', tone: 'tag' },
  confirmed: { label: 'Confirmed', short: 'Confirmed', tone: 'ink' },
  packing: { label: 'Being packed', short: 'Packing', tone: 'ink' },
  ready: { label: 'Packed and ready', short: 'Ready', tone: 'ink' },
  shipped: { label: 'Out for delivery', short: 'On the way', tone: 'ink' },
  delivered: { label: 'Delivered', short: 'Delivered', tone: 'live' },
  rejected: { label: 'Payment not accepted', short: 'Slip rejected', tone: 'alert' },
  cancelled: { label: 'Cancelled', short: 'Cancelled', tone: 'mute' },
};
export const statusLabel = (o) => {
  if (o.method === 'pickup' && o.status === 'ready') return 'Ready to collect';
  if (o.method === 'pickup' && o.status === 'delivered') return 'Collected';
  return STATUS[o.status]?.label || o.status;
};
export const nextStep = (o) => {
  const i = STEPS.indexOf(o.status);
  if (i < 1 || i >= STEPS.length - 1) return null;
  let n = STEPS[i + 1];
  if (o.method === 'pickup' && n === 'shipped') n = 'delivered';
  return n;
};
export const NEXT_LABEL = { packing: 'Start packing', ready: 'Mark as packed', shipped: 'Hand to courier', delivered: 'Mark as delivered' };
export const PAY_LABEL = { cod: 'Cash on delivery', bank: 'Bank transfer', card: 'Card' };
export const stepsFor = (o) => (o.method === 'pickup' ? ['awaiting', 'confirmed', 'packing', 'ready', 'delivered'] : STEPS);
