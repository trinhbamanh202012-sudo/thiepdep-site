import Link from 'next/link';
import { SiteHeader, SiteFooter } from '@/components/SiteChrome';
import { getSessionUser } from '@/lib/auth';
import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

const FALLBACK_HERO = {
  badge: 'THIỆP CƯỚI ONLINE CAO CẤP',
  heading: 'Tạo thiệp cưới online miễn phí',
  subheading: 'THIEPDEP – Nơi lưu giữ khoảnh khắc ngày chung đôi. Hiệu ứng mở phong bì 3D, quản lý khách mời, xác nhận RSVP, mừng cưới VietQR và chỉ đường Google Maps.',
  cta_primary_text: 'Bắt đầu tạo thiệp',
  cta_secondary_text: 'Khám phá mẫu thiệp',
};

const FALLBACK_TEMPLATES = [
  { slug: 'hoang-gia-do-ruou', name: 'Hoàng Gia Đỏ Rượu', category: 'Sang trọng', style_tag: 'Royal', primary_color: '#7A1C33', secondary_color: '#D4AF37', bg_color: '#FAF7F2', description: 'Tông đỏ rượu vang quyền quý kết hợp vàng champagne.' },
  { slug: 'hoa-hong-pastel', name: 'Hoa Hồng Pastel', category: 'Lãng mạn', style_tag: 'Floral', primary_color: '#B55D77', secondary_color: '#E5B8C4', bg_color: '#FFF9FA', description: 'Sắc hồng phấn dịu nhẹ cùng cánh hoa rơi 3D lãng mạn.' },
  { slug: 'toi-gian-bac-au', name: 'Tối Giản Bắc Âu', category: 'Hiện đại', style_tag: 'Minimal', primary_color: '#2D3A3A', secondary_color: '#C5A880', bg_color: '#F8F7F4', description: 'Typography tinh tế, thoáng đạt theo phong cách Nordic.' },
  { slug: 'thien-nhien-xanh-la', name: 'Vườn Xanh Sage', category: 'Ngoài trời', style_tag: 'Botanical', primary_color: '#3F5E4D', secondary_color: '#C9A96E', bg_color: '#F6F9F6', description: 'Phù hợp tiệc cưới sân vườn, gần gũi thiên nhiên.' },
];

export default async function HomePage() {
  const user = await getSessionUser();
  let hero = FALLBACK_HERO;
  let templates: any[] = FALLBACK_TEMPLATES;

  if (isSupabaseConfigured()) {
    try {
      const sb = getSupabaseAdmin();
      const [{ data: cms }, { data: tpl }] = await Promise.all([
        sb.from('cms_sections').select('published_content_json').eq('section_key', 'hero').single(),
        sb.from('templates').select('*').eq('is_active', true).eq('is_featured', true).order('sort_order', { ascending: true }).limit(8),
      ]);
      if (cms?.published_content_json) {
        hero = { ...FALLBACK_HERO, ...cms.published_content_json };
      }
      if (tpl && tpl.length > 0) {
        templates = tpl;
      }
    } catch {
      // Safe fallback
    }
  }

  return (
    <>
      <SiteHeader user={user} />
      <main>
        <section style={{ padding: '72px 0 56px', background: 'radial-gradient(circle at top right, rgba(246,214,222,0.55), transparent 55%)' }}>
          <div className="container" style={{ textAlign: 'center', maxWidth: 880 }}>
            <span className="badge" style={{ marginBottom: 14 }}>{hero.badge}</span>
            <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 3.6rem)', color: 'var(--wine)', margin: '8px 0 16px', lineHeight: 1.18 }}>
              {hero.heading}
            </h1>
            <p style={{ fontSize: '1.05rem', color: 'var(--muted)', maxWidth: 700, margin: '0 auto 28px' }}>
              {hero.subheading}
            </p>
            <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href={user ? '/dashboard/create' : '/dang-nhap?next=%2Fdashboard%2Fcreate'} className="btn btn-primary">
                {hero.cta_primary_text}
              </Link>
              <Link href="/mau-thiep" className="btn btn-outline">
                {hero.cta_secondary_text}
              </Link>
            </div>
          </div>
        </section>

        <section id="tinh-nang" style={{ padding: '32px 0' }}>
          <div className="container">
            <h2 style={{ fontSize: '2rem', color: 'var(--wine)', textAlign: 'center', marginBottom: 24 }}>
              Tính năng nổi bật
            </h2>
            <div className="grid-4">
              {[
                { icon: '💌', title: 'Hiệu ứng 3D & Hoa rơi', desc: 'Mở phong bì 3D lãng mạn, cánh hoa rơi Canvas, nhạc nền bật/tắt mượt mà.' },
                { icon: '👥', title: 'Khách mời & RSVP', desc: 'Tạo link riêng cho từng khách, giới hạn số người đi kèm và QR check-in.' },
                { icon: '🧧', title: 'Mừng cưới VietQR', desc: 'Tạo mã QR chuyển khoản chuẩn VietQR, phóng to, sao chép STK và tải ảnh QR.' },
                { icon: '📍', title: 'Google Maps & AI', desc: 'Chỉ đường Google Maps chính xác và AI hỗ trợ viết lời mời cưới tinh tế.' },
              ].map((f) => (
                <div key={f.title} className="card">
                  <div style={{ fontSize: '1.8rem', marginBottom: 8 }}>{f.icon}</div>
                  <h3 style={{ margin: '0 0 6px', fontSize: '1.1rem' }}>{f.title}</h3>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--muted)' }}>{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section style={{ padding: '32px 0 48px' }}>
          <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 22, flexWrap: 'wrap', gap: 10 }}>
              <h2 style={{ fontSize: '2rem', color: 'var(--wine)', margin: 0 }}>Thư viện mẫu thiệp</h2>
              <Link href="/mau-thiep" style={{ fontWeight: 600 }}>Xem tất cả mẫu →</Link>
            </div>
            <div className="grid-4">
              {templates.map((t) => (
                <div key={t.slug} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 18 }}>
                  <div>
                    <div
                      style={{
                        height: 150,
                        borderRadius: 12,
                        background: `linear-gradient(135deg, ${t.bg_color || '#FAF7F2'}, ${t.secondary_color || '#D4AF37'}33)`,
                        border: `1px solid ${t.primary_color || '#7A1C33'}22`,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: 14,
                        padding: 12,
                        textAlign: 'center',
                      }}
                    >
                      <span style={{ fontSize: '1.5rem', color: t.primary_color }}>♥</span>
                      <div className="font-serif" style={{ fontWeight: 700, color: t.primary_color, fontSize: '1.1rem' }}>
                        Minh Quân &amp; Thảo Vy
                      </div>
                      <small style={{ color: 'var(--muted)' }}>{t.style_tag}</small>
                    </div>
                    <span className="badge" style={{ marginBottom: 6 }}>{t.category}</span>
                    <h3 style={{ margin: '4px 0 6px', fontSize: '1.15rem' }}>{t.name}</h3>
                    <p style={{ margin: '0 0 14px', fontSize: '0.86rem', color: 'var(--muted)' }}>{t.description}</p>
                  </div>
                  <Link href={`/mau-thiep/${t.slug}`} className="btn btn-outline btn-sm" style={{ width: '100%' }}>
                    Xem thử tương tác
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="huong-dan" style={{ padding: '32px 0' }}>
          <div className="container">
            <h2 style={{ fontSize: '2rem', color: 'var(--wine)', textAlign: 'center', marginBottom: 24 }}>
              Quy trình 3 bước tạo thiệp
            </h2>
            <div className="grid-3">
              <div className="card">
                <span className="badge">Bước 1</span>
                <h3>Chọn mẫu &amp; Nhập thông tin</h3>
                <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>Chọn mẫu thiệp ưng ý, điền tên cô dâu chú rể, ngày giờ cưới, địa điểm Google Maps và tài khoản VietQR.</p>
              </div>
              <div className="card">
                <span className="badge">Bước 2</span>
                <h3>Tải ảnh, Nhạc &amp; Hiệu ứng</h3>
                <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>Tải album ảnh cưới, gắn video YouTube, bật hiệu ứng mở phong bì 3D và xem trước trên điện thoại / máy tính.</p>
              </div>
              <div className="card">
                <span className="badge">Bước 3</span>
                <h3>Xuất bản &amp; Gửi khách mời</h3>
                <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>Tạo link mời cá nhân hóa cho từng vị khách, theo dõi xác nhận RSVP và quét mã QR check-in tại sảnh.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="bang-gia" style={{ padding: '40px 0 48px' }}>
          <div className="container">
            <h2 style={{ fontSize: '2rem', color: 'var(--wine)', textAlign: 'center', marginBottom: 28 }}>
              Bảng giá dịch vụ minh bạch
            </h2>
            <div className="grid-3">
              <div className="card">
                <span className="badge">Khởi đầu</span>
                <h3 style={{ fontSize: '1.5rem', margin: '10px 0 4px' }}>Gói FREE</h3>
                <div className="font-serif" style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--wine)', marginBottom: 14 }}>
                  0đ <small style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>/ vĩnh viễn</small>
                </div>
                <ul style={{ paddingLeft: 18, color: 'var(--muted)', fontSize: '0.92rem' }}>
                  <li>Tạo tối đa <strong>3 thiệp</strong> trong vòng đời tài khoản</li>
                  <li>Mở phong bì 3D &amp; hiệu ứng rơi</li>
                  <li>RSVP, sổ lưu bút &amp; VietQR mừng cưới</li>
                  <li>Link cá nhân hóa &amp; QR check-in</li>
                </ul>
                <Link href="/dang-ky" className="btn btn-outline" style={{ width: '100%', marginTop: 12 }}>
                  Bắt đầu miễn phí
                </Link>
              </div>

              <div className="card" style={{ border: '2px solid var(--wine)' }}>
                <span className="badge" style={{ background: 'var(--wine)', color: '#fff' }}>Phổ biến nhất</span>
                <h3 style={{ fontSize: '1.5rem', margin: '10px 0 4px' }}>Gói VIP (1 tháng)</h3>
                <div className="font-serif" style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--wine)', marginBottom: 14 }}>
                  99.000đ <small style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>/ 30 ngày</small>
                </div>
                <ul style={{ paddingLeft: 18, color: 'var(--muted)', fontSize: '0.92rem' }}>
                  <li><strong>Không giới hạn</strong> số lượng thiệp cưới</li>
                  <li>Đầy đủ mẫu cao cấp &amp; hiệu ứng 3D</li>
                  <li>Quản lý khách mời &amp; check-in sự kiện</li>
                  <li>Tự động về FREE khi hết hạn</li>
                </ul>
                <Link href="/dang-ky" className="btn btn-primary" style={{ width: '100%', marginTop: 12 }}>
                  Chọn gói VIP
                </Link>
              </div>

              <div className="card" style={{ border: '2px solid var(--champagne)' }}>
                <span className="badge" style={{ background: 'var(--champagne)', color: '#2B1F24' }}>Trọn đời</span>
                <h3 style={{ fontSize: '1.5rem', margin: '10px 0 4px' }}>Gói PRO</h3>
                <div className="font-serif" style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--wine)', marginBottom: 14 }}>
                  299.000đ <small style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>/ vĩnh viễn</small>
                </div>
                <ul style={{ paddingLeft: 18, color: 'var(--muted)', fontSize: '0.92rem' }}>
                  <li><strong>Không giới hạn</strong> thiệp cưới vĩnh viễn</li>
                  <li>Ưu tiên hỗ trợ Zalo 06:00 – 00:00</li>
                  <li>Phù hợp Wedding Planner &amp; Studio</li>
                  <li>Không lo gia hạn hàng tháng</li>
                </ul>
                <Link href="/dang-ky" className="btn btn-gold" style={{ width: '100%', marginTop: 12 }}>
                  Chọn gói PRO
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section style={{ padding: '24px 0 56px' }}>
          <div className="container grid-2">
            <div className="card">
              <h3 style={{ color: 'var(--wine)', marginTop: 0 }}>Đánh giá từ các cặp đôi</h3>
              <p style={{ fontSize: '0.92rem', color: 'var(--muted)' }}>
                “Thiệp mở phong bì 3D rất sang trọng, bạn bè mình ai cũng khen. Tính năng link riêng từng người giúp mình thống kê khách dự tiệc cực kỳ chính xác.” — <strong>Hoàng Anh &amp; Ngọc Mai</strong>
              </p>
              <p style={{ fontSize: '0.92rem', color: 'var(--muted)', marginBottom: 0 }}>
                “Mừng cưới VietQR và chỉ đường Google Maps quá tiện cho khách ở xa.” — <strong>Đức Thịnh &amp; Thanh Hà</strong>
              </p>
            </div>
            <div className="card">
              <h3 style={{ color: 'var(--wine)', marginTop: 0 }}>Câu hỏi thường gặp (FAQ)</h3>
              <p style={{ fontSize: '0.9rem', margin: '0 0 8px' }}>
                <strong>Gói FREE tạo được mấy thiệp?</strong><br />
                <span style={{ color: 'var(--muted)' }}>Tối đa 3 thiệp trong vòng đời tài khoản (xóa thiệp không hoàn lượt).</span>
              </p>
              <p style={{ fontSize: '0.9rem', margin: 0 }}>
                <strong>Có dùng được ngay trên điện thoại không?</strong><br />
                <span style={{ color: 'var(--muted)' }}>Có, toàn bộ trình dựng thiệp và thiệp công khai đều tối ưu 100% cho điện thoại.</span>
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
      }
