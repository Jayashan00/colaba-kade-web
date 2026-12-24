// Sends a small copy of the product picture flying into the bag, so it is clear where the item went.
export function flyToBag(src, fromEl) {
  if (typeof window === 'undefined' || !fromEl || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const bag = [document.getElementById('bag-btn'), document.getElementById('bag-tab')].find((el) => el && el.offsetParent !== null);
  if (!bag) return;
  const a = fromEl.getBoundingClientRect(), b = bag.getBoundingClientRect();
  const s = Math.min(a.width, a.height, 260), x0 = a.left + (a.width - s) / 2, y0 = a.top + (a.height - s) / 2;
  const img = document.createElement('img'); img.src = src; img.alt = '';
  Object.assign(img.style, { position: 'fixed', left: x0 + 'px', top: y0 + 'px', width: s + 'px', height: s + 'px', objectFit: 'contain', zIndex: 95, pointerEvents: 'none' });
  document.body.appendChild(img);
  const dx = b.left + b.width / 2 - (x0 + s / 2), dy = b.top + b.height / 2 - (y0 + s / 2);
  img.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx * 0.55}px, ${dy * 0.5 - 70}px) scale(.45) rotate(10deg)`, opacity: 1, offset: 0.55 }, { transform: `translate(${dx}px, ${dy}px) scale(.06) rotate(24deg)`, opacity: 0.4 }], { duration: 760, easing: 'cubic-bezier(.4,0,.2,1)' }).onfinish = () => { img.remove(); bag.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 340 }); };
}
