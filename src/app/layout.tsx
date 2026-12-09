import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'THIEPDEP – Nền Tảng Tạo Thiệp Cưới Online Chuyên Nghiệp',
  description: 'Tạo thiệp cưới online miễn phí, sang trọng với hiệu ứng 3D, hoa rơi, thiệp mời cá nhân hóa, VietQR và Google Maps.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Cormorant+Garamond:wght@600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
