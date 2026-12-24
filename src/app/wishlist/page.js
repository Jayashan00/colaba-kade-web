'use client';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { ProductCard } from '@/components/Product';
import { Empty } from '@/components/ui';
import { useStore } from '@/lib/store';
import { useHydrated } from '@/lib/hooks';

export default function WishlistPage() {
  const ids = useStore((s) => s.wishlist), products = useStore((s) => s.products); const hydrated = useHydrated();
  const list = hydrated ? ids.map((id) => products.find((p) => p.id === id)).filter(Boolean) : [];
  return (
    <div className="wrap pb-10 pt-8 lg:pt-12">
      <h1 className="display border-b border-line pb-5 text-[26px] sm:text-[32px]">Saved for later</h1>
      {hydrated && list.length === 0 ? <Empty icon={Heart} title="Nothing saved yet">Tap the heart on anything you like and it will wait here. <Link href="/shop" className="link font-semibold text-ink">Browse the shop</Link>.</Empty>
        : <div className="grid grid-cols-2 gap-x-2.5 gap-y-9 pt-7 md:grid-cols-4">{list.map((p) => <ProductCard key={p.id} product={p} />)}</div>}
    </div>
  );
}
