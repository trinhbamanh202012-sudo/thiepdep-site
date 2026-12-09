import type { Metadata } from 'next';
import { Be_Vietnam_Pro, Cormorant_Garamond } from 'next/font/google';
import Link from 'next/link';
import './globals.css';

const fontBody = Be_Vietnam_Pro({ subsets: ['vietnamese', 'latin'], weight: ['400', '500', '600', '700'], variable: '--font-body' });
const fontSerif = Cormorant_Garamond({ subsets: ['vietnamese', 'latin'], weight: ['600', '700'], variable: '--font-serif' });

export const metadata: Metadata = {
  title: 'THIEPDEP – Nền Tảng Tạo Thiệp Cưới Online Chuyên Nghiệp',
  description: 'Tạo thiệp cưới online miễn phí, sang trọng với hiệu ứng 3D, hoa rơi, thiệp mời cá nhân hóa, VietQR và Google Maps.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${fontBody.variable} ${fontSerif.variable}`}>
      <body>
        <header className="site-header">
          <div className="container header-inner">
            <Link href="/" className="brand-logo">● THIEPDEP</Link>
            <nav className="nav-links">
              <Link href="/">Trang chủ</Link>
              <Link href="/mau-thiep">Mẫu thiệp</Link>
              <Link href="/dashboard">Dashboard</Link>
              <Link href="/khoi-phuc-tai-khoan">Hỗ trợ tài khoản</Link>
            </nav>
            <div style={{ display: 'flex', gap: 10 }}>
              <Link href="/dang-nhap" className="btn btn-outline btn-sm">Đăng nhập</Link>
              <Link href="/dang-ky" className="btn btn-outline btn-sm">Đăng ký</Link>
              <Link href="/dashboard/create" className="btn btn-primary btn-sm">Tạo thiệp ngay</Link>
            </div>
          </div>
        </header>

        <main>{children}</main>

        <footer className="site-footer">
          <div className="container" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <strong style={{ fontSize: '1.2rem' }}>THIEPDEP</strong>
              <p style={{ margin: '6px 0 0', opacity: 0.8, fontSize: '0.88rem' }}>THIEPDEP – Nơi lưu giữ khoảnh khắc ngày chung đôi.</p>
            </div>
            <div style={{ fontSize: '0.86rem', textAlign: 'right' }}>
              <div>THIEPDEP © 2026. All rights reserved.</div>
              <strong>By Trịnh Bá Mạnh</strong>
            </div>
          </div>
        </footer>

        <a href="https://zalo.me/0900000000" target="_blank" rel="noopener noreferrer" className="zalo-float">
          💬 Zalo Hỗ trợ (06:00 – 00:00)
        </a>
      </body>
    </html>
  );
}
