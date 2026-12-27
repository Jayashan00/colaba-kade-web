'use client';
import Link from 'next/link';
import { Box } from 'lucide-react';
import { Rack, Orbit, Lineup, ShelfWall, Looks, SHOW_FILTERS } from '@/components/showcase/Showcases';

// The 3D showroom: five ways to look at the shop's clothes. All five are filled from the live product list.
export default function ShowroomPage() {
  return (
    <>
      <header className="wrap pb-8 pt-6 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[.34em] text-mute">Kolamba Kade</p>
        <h1 className="mt-2 font-heavy text-[clamp(34px,6vw,76px)] uppercase leading-none">3D showroom</h1>
        <p className="mx-auto mt-4 max-w-[60ch] text-[16px] text-[#444]">Turn a garment on its hanger, spin the collection, walk the lineup, pick from the shelf or take a whole outfit. Every piece here is in stock at the shop right now.</p>
        <p className="mt-5"><Link href="/fitting-room" className="btn-line rounded-full"><Box className="h-4 w-4" />Build an outfit in the 3D fitting room</Link></p>
      </header>
      <Rack />
      <Orbit title="The collection" filter={SHOW_FILTERS.layers} />
      <Looks />
      <Lineup title="The lineup" filter={SHOW_FILTERS.tops} />
      <ShelfWall filter={SHOW_FILTERS.carry} />
      <Lineup title="Trousers and skirts" filter={SHOW_FILTERS.bottoms} />
    </>
  );
}
