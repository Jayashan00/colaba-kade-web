import '@fontsource/poppins/300.css';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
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
  description: 'Clothing for the whole family. See garments in 3D, check what is in stock at the shop right now, and pay cash on delivery or by bank slip.',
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
