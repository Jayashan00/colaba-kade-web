import '@fontsource-variable/inter/index.css';
import '@fontsource/playfair-display/400.css';
import '@fontsource/playfair-display/400-italic.css';
import '@fontsource/playfair-display/700.css';
import '@fontsource/bebas-neue/400.css';
import '@fontsource/allura/400.css';
import '@fontsource/archivo-black/400.css';
import '@fontsource/special-elite/400.css';
import '@fontsource-variable/noto-sans-sinhala/index.css';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';
import 'swiper/css/effect-coverflow';
import './globals.css';
import Shell from '@/components/Shell';

export const metadata = {
  title: { default: 'Kolamba Kade | කොළඹ කඩේ', template: '%s | Kolamba Kade' },
  description: 'Clothing for the whole family. Turn every garment in 3D, check your size and what is in stock at the shop right now, and pay cash on delivery or by bank slip.',
  icons: { icon: '/brand/logo.png' },
};
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#111111' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
