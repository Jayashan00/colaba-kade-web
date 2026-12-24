'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Header, { MobileBar } from './Header';
import Footer from './Footer';
import SeasonLayer from './Season';
import { CartDrawer, SearchOverlay, AuthModal, Toasts, DemoGuide } from './Overlays';
import { QuickView } from './Product';
import { useStore, STORE_KEY, markStorageReady } from '@/lib/store';
import { useSeason } from '@/lib/hooks';

const VARS = ['tag', 'tag-ink', 'ribbon', 'ribbon-ink'];

export default function Shell({ children }) {
  const pathname = usePathname(); const admin = pathname.startsWith('/admin');
  const season = useSeason();

  // load what this browser has saved, then keep every open tab in step
  useEffect(() => {
    Promise.resolve(useStore.persist.rehydrate()).then(() => { markStorageReady(); useStore.setState({ hydrated: true }); useStore.getState().seedDemo(); });
    const onStorage = (e) => { if (e.key === STORE_KEY && e.newValue) useStore.persist.rehydrate(); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // dress the shop for the season
  useEffect(() => {
    const root = document.documentElement.style;
    VARS.forEach((v) => (season?.vars?.[v] && !admin ? root.setProperty('--' + v, season.vars[v]) : root.removeProperty('--' + v)));
  }, [season, admin]);

  // demo counter feed: a sale at the shop counter every so often, so live stock can be seen working
  useEffect(() => {
    const t = setInterval(() => {
      const s = useStore.getState();
      if (!s.hydrated || !s.settings.pos.demoFeed || document.hidden) return;
      if (Date.now() - (s.posLast || 0) > s.settings.pos.everySec * 1000) s.posEvent(Math.random() < 0.14 ? 'restock' : 'sale');
    }, 5000);
    return () => clearInterval(t);
  }, []);

  if (admin) return <>{children}<Toasts /></>;
  const quiet = pathname.startsWith('/checkout') || pathname.startsWith('/order');
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">Skip to content</a>
      <Header />
      <main id="main" className="min-h-[60vh]">{children}</main>
      <Footer />
      <MobileBar />
      <CartDrawer /><SearchOverlay /><AuthModal /><QuickView /><Toasts /><DemoGuide />
      <SeasonLayer quiet={quiet} />
    </>
  );
}
