'use client';
import { useEffect, useRef, useState } from 'react';
import FallingEffects from './FallingEffects';
import { buildVietQRUrl } from '@/lib/vietqr';

function getYoutubeEmbed(url: string): string {
  const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : '';
}

export default function PublicInvitationClient({
  inv,
  guest,
  initialWishes,
}: {
  inv: any;
  guest?: any;
  initialWishes: any[];
}) {
  const effects = inv.effects_json || { effect: 'petals', effect_3d: true, density: 24 };
  const theme = inv.theme_json || { primary_color: '#7A1C33', secondary_color: '#D4AF37', bg_color: '#FAF7F2' };
  const sections = inv.sections_json || { story: true, countdown: true, maps: true, gift: true, rsvp: true, wishes: true };
  const banks: any[] = Array.isArray(inv.banks_json) ? inv.banks_json : [];
  const locations: any[] = Array.isArray(inv.locations_json) ? inv.locations_json : [];
  const gallery: string[] = Array.isArray(inv.gallery_json) ? inv.gallery_json : [];

  const [opened, setOpened] = useState(!effects.effect_3d);
  const [wishes, setWishes] = useState<any[]>(initialWishes || []);
  const [rsvpMsg, setRsvpMsg] = useState('');
  const [wishMsg, setWishMsg] = useState('');
  const [playing, setPlaying] = useState(false);
  const [zoomQr, setZoomQr] = useState<string | null>(null);
  const [copiedAcc, setCopiedAcc] = useState('');
  const [countdown, setCountdown] = useState<{ d: number; h: number; m: number; s: number } | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!inv.wedding_date) return;
    const target = new Date(`${inv.wedding_date}T${inv.wedding_time || '11:00'}:00`).getTime();
    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        setCountdown({ d: 0, h: 0, m: 0, s: 0 });
        return;
      }
      setCountdown({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff / 3600000) % 24),
        m: Math.floor((diff / 60000) % 60),
        s: Math.floor((diff / 1000) % 60),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [inv.wedding_date, inv.wedding_time]);

  function toggleMusic() {
    if (!inv.music_url) return;
    if (!audioRef.current) {
      audioRef.current = new Audio(inv.music_url);
      audioRef.current.loop = true;
    }
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  }

  function handleOpenEnvelope() {
    setOpened(true);
    if (inv.music_url && !playing) {
      if (!audioRef.current) {
        audioRef.current = new Audio(inv.music_url);
        audioRef.current.loop = true;
      }
      audioRef.current.play().then(() => setPlaying(true)).catch(() => null);
    }
  }

  async function handleRsvp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      invite_slug: guest?.invite_slug || '',
      guest_name: fd.get('guest_name'),
      rsvp_status: fd.get('rsvp_status'),
      guests_count: Number(fd.get('guests_count') || 1),
      vegetarian: Boolean(fd.get('vegetarian')),
      shuttle: Boolean(fd.get('shuttle')),
      message: fd.get('message'),
    };
    const res = await fetch(`/api/invitations/${inv.id}/rsvp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    setRsvpMsg(json.ok ? json.message : json.error);
  }

  async function handleWish(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const res = await fetch(`/api/invitations/${inv.id}/wishes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        author_name: fd.get('author_name'),
        emoji: fd.get('emoji'),
        message: fd.get('message'),
      }),
    });
    const json = await res.json();
    if (json.ok) {
      setWishes([json.wish, ...wishes]);
      setWishMsg('Đã gửi lời chúc thành công!');
      form.reset();
    } else {
      setWishMsg(json.error || 'Lỗi gửi lời chúc');
    }
  }

  const ytEmbed = inv.video_url ? getYoutubeEmbed(inv.video_url) : '';

  return (
    <div style={{ background: theme.bg_color || '#FAF7F2', minHeight: '100vh', padding: '32px 16px 80px', position: 'relative' }}>
      <FallingEffects effect={effects.effect} density={effects.density} />

      {inv.music_url && (
        <button
          onClick={toggleMusic}
          style={{
            position: 'fixed', left: 20, bottom: 20, zIndex: 90,
            background: theme.primary_color, color: '#fff', border: '2px solid #D4AF37',
            borderRadius: 999, padding: '10px 16px', cursor: 'pointer', fontWeight: 600,
            boxShadow: '0 8px 20px rgba(0,0,0,0.2)',
          }}
        >
          {playing ? '🔊 Tạm dừng nhạc' : '🎵 Phát nhạc nền'}
        </button>
      )}

      {zoomQr && (
        <div
          onClick={() => setZoomQr(null)}
          style={{
            position: 'fixed', inset: 0, zIndex: 120, background: 'rgba(0,0,0,0.75)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
          }}
        >
          <div style={{ background: '#fff', padding: 20, borderRadius: 16, textAlign: 'center', maxWidth: 360 }}>
            <img src={zoomQr} alt="VietQR Zoom" style={{ width: '100%', borderRadius: 10 }} />
            <button onClick={() => setZoomQr(null)} className="btn btn-primary btn-sm" style={{ marginTop: 12 }}>Đóng</button>
          </div>
        </div>
      )}

      {!opened && (
        <div
          onClick={handleOpenEnvelope}
          style={{
            position: 'fixed', inset: 0, zIndex: 100,
            background: 'radial-gradient(circle, rgba(122,28,51,0.95), #240B12)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#FAF7F2', cursor: 'pointer', padding: 20, textAlign: 'center',
          }}
        >
          <div style={{ width: 310, background: '#FAF7F2', color: '#581123', border: '2px solid #D4AF37', borderRadius: 16, padding: 26 }}>
            <div style={{ fontSize: '2rem', color: '#D4AF37' }}>♥</div>
            <h2 style={{ margin: '6px 0' }}>{inv.groom_name} &amp; {inv.bride_name}</h2>
            {guest && <p style={{ fontWeight: 600 }}>Kính mời: {guest.salutation} {guest.full_name}</p>}
            <span className="btn btn-primary btn-sm" style={{ marginTop: 10 }}>Chạm để mở thiệp ✨</span>
          </div>
        </div>
      )}

      <div style={{ maxWidth: 760, margin: '0 auto', position: 'relative', zIndex: 10 }}>
        <div className="card" style={{ textAlign: 'center', marginBottom: 22 }}>
          <div style={{ letterSpacing: '0.2em', fontSize: '0.78rem', color: theme.secondary_color, fontWeight: 700 }}>SAVE THE DATE</div>
          <h1 style={{ fontSize: 'clamp(2.2rem,5vw,3.3rem)', color: theme.primary_color, margin: '8px 0' }}>
            {inv.groom_name} &amp; {inv.bride_name}
          </h1>

          {(inv.groom_father || inv.bride_father) && (
            <div className="grid-2" style={{ margin: '14px 0', fontSize: '0.88rem', color: 'var(--muted)' }}>
              <div>
                <strong>NHÀ TRAI</strong>
                <div>Ông: {inv.groom_father || '—'}</div>
                <div>Bà: {inv.groom_mother || '—'}</div>
                <div>{inv.groom_address}</div>
              </div>
              <div>
                <strong>NHÀ GÁI</strong>
                <div>Ông: {inv.bride_father || '—'}</div>
                <div>Bà: {inv.bride_mother || '—'}</div>
                <div>{inv.bride_address}</div>
              </div>
            </div>
          )}

          {guest && (
            <div style={{ background: 'rgba(212,175,55,0.14)', border: `1px solid ${theme.secondary_color}`, borderRadius: 12, padding: 14, margin: '14px auto', maxWidth: 500 }}>
              <div style={{ fontSize: '0.8rem', color: theme.primary_color }}>THIỆP MỜI TRÂN TRỌNG GỬI TỚI</div>
              <strong className="font-serif" style={{ fontSize: '1.5rem' }}>
                {guest.custom_greeting || `Trân trọng kính mời ${guest.salutation} ${guest.full_name}`}
              </strong>
              <div style={{ marginTop: 10, fontSize: '0.8rem', color: 'var(--muted)' }}>
                Mã Check-in tại sảnh: <code>{guest.qr_code_token}</code>
              </div>
            </div>
          )}

          <p style={{ color: 'var(--muted)' }}>{inv.invitation_message}</p>
          {inv.wedding_date && (
            <div>
              <strong style={{ color: theme.primary_color }}>📅 {inv.wedding_time || '11:00'} • {inv.wedding_date}</strong>
              {inv.wedding_lunar_date && <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>(Âm lịch: {inv.wedding_lunar_date})</div>}
            </div>
          )}

          {sections.countdown !== false && countdown && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 16, flexWrap: 'wrap' }}>
              {[
                { val: countdown.d, lbl: 'Ngày' },
                { val: countdown.h, lbl: 'Giờ' },
                { val: countdown.m, lbl: 'Phút' },
                { val: countdown.s, lbl: 'Giây' },
              ].map((c) => (
                <div key={c.lbl} style={{ minWidth: 64, padding: '8px 12px', borderRadius: 10, background: 'var(--cream)', border: `1px solid ${theme.secondary_color}` }}>
                  <div className="font-serif" style={{ fontSize: '1.4rem', fontWeight: 700, color: theme.primary_color }}>{c.val}</div>
                  <small style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{c.lbl}</small>
                </div>
              ))}
            </div>
          )}
        </div>

        {sections.story !== false && inv.love_story && (
          <div className="card" style={{ marginBottom: 22, textAlign: 'center' }}>
            <h2 style={{ color: theme.primary_color, marginTop: 0 }}>Câu chuyện tình yêu</h2>
            <p>{inv.love_story}</p>
          </div>
        )}

        {gallery.length > 0 && (
          <div className="card" style={{ marginBottom: 22 }}>
            <h2 style={{ color: theme.primary_color, marginTop: 0, textAlign: 'center' }}>Album ảnh cưới</h2>
            <div className="grid-2">
              {gallery.map((url, idx) => (
                <img key={idx} src={url} alt={`Wedding ${idx + 1}`} style={{ width: '100%', height: 220, objectFit: 'cover', borderRadius: 12 }} />
              ))}
            </div>
          </div>
        )}

        {ytEmbed && (
          <div className="card" style={{ marginBottom: 22 }}>
            <h2 style={{ color: theme.primary_color, marginTop: 0, textAlign: 'center' }}>Video Kỷ Niệm</h2>
            <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden', borderRadius: 12 }}>
              <iframe src={ytEmbed} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }} allowFullScreen />
            </div>
          </div>
        )}

        {sections.maps !== false && locations.length > 0 && (
          <div className="card" style={{ marginBottom: 22 }}>
            <h2 style={{ color: theme.primary_color, marginTop: 0, textAlign: 'center' }}>Địa điểm &amp; Google Maps</h2>
            {locations.map((l, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, padding: 12, background: 'var(--cream)', borderRadius: 12, marginBottom: 8 }}>
                <div><strong>📍 {l.name}</strong><div style={{ fontSize: '0.86rem', color: 'var(--muted)' }}>{l.address}</div></div>
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(l.address || l.name)}`} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">Chỉ đường ↗</a>
              </div>
            ))}
          </div>
        )}

        {sections.gift !== false && banks.length > 0 && (
          <div className="card" style={{ marginBottom: 22, textAlign: 'center' }}>
            <h2 style={{ color: theme.primary_color, marginTop: 0 }}>🧧 Gửi lời chúc &amp; Mừng cưới VietQR</h2>
            <div className="grid-2">
              {banks.map((b, idx) => {
                const qr = buildVietQRUrl(b.bank_code, b.account_number, b.account_holder);
                return (
                  <div key={idx} style={{ border: '1px solid #D4AF37', borderRadius: 14, padding: 14, background: '#FFFDF9' }}>
                    <strong>{b.bank_code}</strong>
                    {qr && (
                      <img
                        src={qr}
                        alt="VietQR"
                        onClick={() => setZoomQr(qr)}
                        style={{ width: 170, height: 170, display: 'block', margin: '10px auto', borderRadius: 8, cursor: 'zoom-in' }}
                      />
                    )}
                    <div><strong>{b.account_number}</strong></div>
                    <div style={{ fontSize: '0.86rem', marginBottom: 10 }}>{b.account_holder}</div>
                    <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => {
                          navigator.clipboard?.writeText(b.account_number || '');
                          setCopiedAcc(b.account_number);
                        }}
                      >
                        {copiedAcc === b.account_number ? 'Đã chép!' : 'Sao chép STK'}
                      </button>
                      {qr && (
                        <>
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => setZoomQr(qr)}>Phóng to</button>
                          <a href={qr} target="_blank" rel="noopener noreferrer" download="vietqr.png" className="btn btn-gold btn-sm">Tải QR</a>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {sections.rsvp !== false && (
          <div className="card" style={{ marginBottom: 22 }}>
            <h2 style={{ color: theme.primary_color, marginTop: 0, textAlign: 'center' }}>Xác nhận tham dự (RSVP)</h2>
            {rsvpMsg && <div style={{ padding: 10, background: '#DCFCE7', borderRadius: 10, marginBottom: 12, textAlign: 'center' }}>{rsvpMsg}</div>}
            <form onSubmit={handleRsvp} style={{ maxWidth: 460, margin: '0 auto', display: 'grid', gap: 10 }}>
              {!guest && <input name="guest_name" className="form-control" placeholder="Họ tên của bạn *" required />}
              <div className="grid-2">
                <select name="rsvp_status" className="form-control">
                  <option value="attending">✅ Tôi sẽ tham dự</option>
                  <option value="declined">💐 Không thể tham dự</option>
                </select>
                <input name="guests_count" type="number" min={1} max={guest?.max_guests || 10} defaultValue={1} className="form-control" />
              </div>
              <div style={{ display: 'flex', gap: 16, fontSize: '0.86rem' }}>
                <label><input type="checkbox" name="vegetarian" /> Ăn chay</label>
                <label><input type="checkbox" name="shuttle" /> Xe đưa đón</label>
              </div>
              <textarea name="message" rows={2} className="form-control" placeholder="Lời nhắn gửi cô dâu chú rể..." />
              <button type="submit" className="btn btn-primary">Gửi xác nhận</button>
            </form>
          </div>
        )}

        {sections.wishes !== false && (
          <div className="card">
            <h2 style={{ color: theme.primary_color, marginTop: 0, textAlign: 'center' }}>Sổ lưu bút &amp; Lời chúc</h2>
            {wishMsg && <div style={{ padding: 8, background: '#DCFCE7', borderRadius: 8, marginBottom: 10, textAlign: 'center' }}>{wishMsg}</div>}
            <form onSubmit={handleWish} style={{ maxWidth: 460, margin: '0 auto 18px', display: 'grid', gap: 8 }}>
              <div className="grid-2">
                <input name="author_name" className="form-control" placeholder="Tên của bạn *" defaultValue={guest ? `${guest.salutation} ${guest.full_name}` : ''} required />
                <select name="emoji" className="form-control"><option value="💐">💐 Chúc mừng</option><option value="🥂">🥂 Nâng ly</option><option value="❤️">❤️ Yêu thương</option></select>
              </div>
              <textarea name="message" rows={2} className="form-control" placeholder="Viết lời chúc..." required />
              <button type="submit" className="btn btn-gold btn-sm">Gửi lời chúc</button>
            </form>
            {wishes.map((w, i) => (
              <div key={i} style={{ padding: 10, background: 'var(--cream)', borderRadius: 10, marginBottom: 8 }}>
                <strong>{w.emoji} {w.author_name}</strong>
                <div>{w.message}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
