'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function AdminClient({
  users: initialUsers,
  heroSection,
  recoveries: initialRecoveries,
  templates: initialTemplates,
  tickets: initialTickets,
}: {
  users: any[];
  heroSection: any;
  recoveries: any[];
  templates: any[];
  tickets: any[];
}) {
  const [users, setUsers] = useState(initialUsers);
  const [templates, setTemplates] = useState(initialTemplates);
  const [tickets, setTickets] = useState(initialTickets);
  const [recoveries, setRecoveries] = useState(initialRecoveries);
  const [hero, setHero] = useState(
    heroSection?.draft_content_json || {
      badge: 'THIỆP CƯỚI ONLINE CAO CẤP 2026',
      heading: 'Tạo thiệp cưới online miễn phí',
      subheading: 'THIEPDEP – Nơi lưu giữ khoảnh khắc ngày chung đôi.',
      cta_primary_text: 'Bắt đầu tạo thiệp',
      cta_secondary_text: 'Khám phá mẫu thiệp',
    }
  );
  const [msg, setMsg] = useState('');

  async function userAction(userId: number, action: string) {
    setMsg('');
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, action }),
    });
    const json = await res.json();
    if (json.ok) {
      setUsers(
        users.map((u) => {
          if (u.id !== userId) return u;
          if (action === 'set_vip') return { ...u, plan_code: 'VIP' };
          if (action === 'set_pro') return { ...u, plan_code: 'PRO' };
          if (action === 'set_free') return { ...u, plan_code: 'FREE' };
          if (action === 'lock') return { ...u, status: 'locked' };
          if (action === 'unlock') return { ...u, status: 'active' };
          return u;
        })
      );
      setMsg('Đã cập nhật tài khoản thành công.');
    } else {
      setMsg(json.error || 'Không có quyền thực hiện.');
    }
  }

  async function saveCms(action: 'save_draft' | 'publish') {
    setMsg('');
    const res = await fetch('/api/admin/cms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ section_key: 'hero', action, content: hero }),
    });
    const json = await res.json();
    setMsg(json.message || json.error);
  }

  async function testTelegram() {
    setMsg('');
    const res = await fetch('/api/admin/telegram-test', { method: 'POST' });
    const json = await res.json();
    setMsg(json.ok ? 'Đã gửi tin nhắn test Telegram thành công!' : `Lỗi Telegram: ${json.error}`);
  }

  async function toggleTemplate(t: any) {
    const res = await fetch('/api/admin/manage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'template_toggle', id: t.id, is_active: !t.is_active, is_featured: t.is_featured }),
    });
    const json = await res.json();
    if (json.ok) {
      setTemplates(templates.map((x) => (x.id === t.id ? { ...x, is_active: !t.is_active } : x)));
      setMsg('Đã cập nhật trạng thái mẫu thiệp.');
    }
  }

  async function resolveTicket(id: number) {
    const res = await fetch('/api/admin/manage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'ticket_reply', id, admin_reply: 'Đã tiếp nhận và xử lý xong.', status: 'resolved' }),
    });
    const json = await res.json();
    if (json.ok) {
      setTickets(tickets.map((t) => (t.id === id ? { ...t, status: 'resolved' } : t)));
      setMsg('Đã đóng ticket hỗ trợ.');
    }
  }

  async function resolveRecovery(id: number) {
    const res = await fetch('/api/admin/manage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'recovery_resolve', id }),
    });
    const json = await res.json();
    if (json.ok) {
      setRecoveries(recoveries.map((r) => (r.id === id ? { ...r, status: 'resolved' } : r)));
      setMsg('Đã đánh dấu xử lý yêu cầu khôi phục.');
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', padding: '28px 20px 60px' }}>
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
          <h1 style={{ color: 'var(--wine)', margin: 0 }}>Admin Console – THIEPDEP</h1>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={testTelegram} className="btn btn-gold btn-sm">Test Telegram Bot</button>
            <Link href="/dashboard" className="btn btn-outline btn-sm">← Dashboard</Link>
          </div>
        </div>

        {msg && (
          <div style={{ background: '#E6F7ED', color: '#146C3B', padding: 12, borderRadius: 10, marginBottom: 16, fontWeight: 600 }}>
            {msg}
          </div>
        )}

        <div className="card" style={{ marginBottom: 24 }}>
          <h2 style={{ color: 'var(--wine)', marginTop: 0 }}>CMS Trang chủ (Real-time Publish)</h2>
          <div style={{ display: 'grid', gap: 10 }}>
            <input className="form-control" value={hero.badge || ''} onChange={(e) => setHero({ ...hero, badge: e.target.value })} placeholder="Badge" />
            <input className="form-control" value={hero.heading || ''} onChange={(e) => setHero({ ...hero, heading: e.target.value })} placeholder="Tiêu đề chính" />
            <textarea className="form-control" rows={2} value={hero.subheading || ''} onChange={(e) => setHero({ ...hero, subheading: e.target.value })} placeholder="Mô tả" />
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => saveCms('save_draft')} className="btn btn-outline btn-sm">Lưu nháp</button>
              <button onClick={() => saveCms('publish')} className="btn btn-primary btn-sm">Xuất bản ra Trang chủ</button>
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 24 }}>
          <h2 style={{ color: 'var(--wine)', marginTop: 0 }}>Quản lý thành viên &amp; Gói FREE / VIP / PRO ({users.length})</h2>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: 8 }}>User</th>
                  <th style={{ padding: 8 }}>Role</th>
                  <th style={{ padding: 8 }}>Gói</th>
                  <th style={{ padding: 8 }}>Thiệp</th>
                  <th style={{ padding: 8 }}>Trạng thái</th>
                  <th style={{ padding: 8 }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: 8 }}>
                      <strong>{u.username}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{u.email}</div>
                    </td>
                    <td style={{ padding: 8 }}>{u.role}</td>
                    <td style={{ padding: 8 }}><span className="badge">{u.plan_code}</span></td>
                    <td style={{ padding: 8 }}>{u.total_invitations_created}</td>
                    <td style={{ padding: 8 }}>{u.status}</td>
                    <td style={{ padding: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button onClick={() => userAction(u.id, 'set_vip')} className="btn btn-outline btn-sm">VIP</button>
                      <button onClick={() => userAction(u.id, 'set_pro')} className="btn btn-gold btn-sm">PRO</button>
                      <button onClick={() => userAction(u.id, 'set_free')} className="btn btn-outline btn-sm">FREE</button>
                      {u.status === 'active' ? (
                        <button onClick={() => userAction(u.id, 'lock')} className="btn btn-outline btn-sm">Khóa</button>
                      ) : (
                        <button onClick={() => userAction(u.id, 'unlock')} className="btn btn-primary btn-sm">Mở</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid-2" style={{ marginBottom: 24 }}>
          <div className="card">
            <h2 style={{ color: 'var(--wine)', marginTop: 0 }}>Quản lý Mẫu thiệp ({templates.length})</h2>
            {templates.map((t) => (
              <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <span><strong>{t.name}</strong> <small className="badge">{t.category}</small></span>
                <button onClick={() => toggleTemplate(t)} className={`btn btn-sm ${t.is_active ? 'btn-primary' : 'btn-outline'}`}>
                  {t.is_active ? 'Đang bật' : 'Đã ẩn'}
                </button>
              </div>
            ))}
          </div>

          <div className="card">
            <h2 style={{ color: 'var(--wine)', marginTop: 0 }}>Ticket hỗ trợ ({tickets.length})</h2>
            {tickets.map((t) => (
              <div key={t.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <div>
                  <strong>[{t.ticket_code}] {t.subject}</strong> <span className="badge">{t.status}</span>
                  <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{t.message}</div>
                </div>
                {t.status !== 'resolved' && (
                  <button onClick={() => resolveTicket(t.id)} className="btn btn-primary btn-sm">Xử lý xong</button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 style={{ color: 'var(--wine)', marginTop: 0 }}>Yêu cầu khôi phục tài khoản ({recoveries.length})</h2>
          {recoveries.map((r) => (
            <div key={r.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <div>
                <strong>[{r.request_code}] {r.request_type}</strong> <span className="badge">{r.status}</span> • User: {r.username_hint || '—'} • Liên hệ mới: {r.new_contact}
                <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--muted)' }}>{r.description}</p>
              </div>
              {r.status !== 'resolved' && (
                <button onClick={() => resolveRecovery(r.id)} className="btn btn-primary btn-sm">Đã xử lý</button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
