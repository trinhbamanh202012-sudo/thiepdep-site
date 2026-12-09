'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function DashboardShell({
  user,
  active,
  children,
}: {
  user: any;
  active: string;
  children: React.ReactNode;
}) {
  const router = useRouter();

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  }

  const nav = [
    { key: 'overview', href: '/dashboard', label: 'Thiệp của tôi' },
    { key: 'create', href: '/dashboard/create', label: '+ Tạo thiệp mới' },
    { key: 'guests', href: '/dashboard/guests', label: 'Khách mời & Link' },
    { key: 'checkin', href: '/dashboard/checkin', label: 'Check-in QR' },
    { key: 'billing', href: '/dashboard/billing', label: 'Gói dịch vụ' },
    { key: 'tickets', href: '/dashboard/tickets', label: 'Hỗ trợ' },
    { key: 'settings', href: '/dashboard/settings', label: 'Cài đặt' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)' }}>
      <header className="site-header">
        <div className="container header-inner">
          <Link href="/" className="brand-logo">♥ THIEPDEP</Link>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <span className="badge">
              {user.username} • {user.plan_code}
            </span>
            {['support', 'content', 'moderator', 'admin', 'super_admin'].includes(user.role) && (
              <Link href="/admin" className="btn btn-gold btn-sm">Admin</Link>
            )}
            <button onClick={logout} className="btn btn-outline btn-sm">Đăng xuất</button>
          </div>
        </div>
      </header>

      <div className="container" style={{ padding: '24px 20px' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 22 }}>
          {nav.map((n) => (
            <Link
              key={n.key}
              href={n.href}
              className={`btn btn-sm ${active === n.key ? 'btn-primary' : 'btn-outline'}`}
            >
              {n.label}
            </Link>
          ))}
        </div>
        {children}
      </div>
    </div>
  );
}
