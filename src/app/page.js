'use client';
import { HeroFilm, BannerSlider, Mosaic, CategoryTiles, Collections, Trending, ProductRow, MensBlock, WideBanner, BrandStrip, ServiceStrip, useShelf } from '@/components/home/Sections';
import { Rack, Orbit, Lineup, ShelfWall, Looks, SHOW_FILTERS } from '@/components/showcase/Showcases';

// The home page. Every block reads its pictures and words from Admin → Home page, and its products from the live
// product list, so nothing here needs editing when the shop adds stock or changes a banner.
export default function HomePage() {
  const shelf = useShelf();
  return (
    <>
      <HeroFilm />
      <BannerSlider />
      <CategoryTiles />
      <ProductRow centre id="best-h" title="Best Selling" blurb="Our Most Loved Looks" href="/shop?sort=popular" products={shelf.best} />
      <Mosaic />
      <Trending />
      <Orbit title="The collection" filter={SHOW_FILTERS.layers} />
      <Collections />
      <ProductRow id="women-h" title="Women's wear" blurb="Tops, trousers, skirts and dresses, new on the shelf this week." href="/shop?dept=women" products={shelf.dept('women')} />
      <ProductRow id="men-h" title="Men's wear" blurb="Tees, hoodies, jackets and trousers in every size." href="/shop?dept=men" products={shelf.dept('men')} />
      <Lineup title="The lineup" filter={SHOW_FILTERS.tops} />
      <ShelfWall filter={SHOW_FILTERS.carry} />
      <MensBlock />
      <WideBanner />
      <div id="try-3d"><Rack /></div>
      <Looks />
      <ProductRow id="kids-h" title="Kids" blurb="Tough, soft clothes for school days and play." href="/shop?dept=kids" products={shelf.dept('kids')} />
      <ProductRow id="acc-h" title="Bags, shoes and accessories" blurb="The pieces that finish the outfit." href="/shop?dept=accessories" products={shelf.dept('accessories')} />
      <BrandStrip />
      <ServiceStrip />
    </>
  );
}
