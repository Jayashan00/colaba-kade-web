import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="wrap py-24 text-center">
      <p className="display text-[64px] sm:text-[96px]">404</p>
      <h1 className="mt-2 text-3xl font-semibold">That page is not on our shelves.</h1>
      <p className="mt-2 text-mute">The link may be old, or the item may have sold out.</p>
      <Link href="/shop" className="btn-ink mt-7">Go to the shop</Link>
    </div>
  );
}
