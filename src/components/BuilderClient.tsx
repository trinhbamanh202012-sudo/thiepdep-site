'use client';
import { useState } from 'react';
import Link from 'next/link';
import { VIETQR_BANKS } from '@/lib/vietqr';
import PublicInvitationClient from './PublicInvitationClient';

const STEPS = [
  '1. Thông tin chung',
  '2. Nhà trai',
  '3. Nhà gái',
  '4. Ngày & Giờ cưới',
  '5. Lời mời & AI',
  '6. Địa điểm & Maps',
  '7. Mừng cưới VietQR',
  '8. Album, Video & Nhạc',
  '9. Hiệu ứng & Xuất bản',
];

export default function BuilderClient({ initialInv }: { initialInv: any }) {
  const [step, setStep] = useState(0);
  const [inv, setInv] = useState<any>({
    ...initialInv,
    effects_json: initialInv.effects_json || { effect: 'petals', effect_3d: true, density: 24 },
    theme_json: initialInv.theme_json || { primary_color: '#7A1C33', secondary_color: '#D4AF37', bg_color: '#FAF7F2' },
    sections_json: initialInv.sections_json || { story: true, countdown: true, maps: true, gift: true, rsvp: true, wishes: true },
    locations_json: Array.isArray(initialInv.locations_json) ? initialInv.locations_json : [],
    banks_json: Array.isArray(initialInv.banks_json) ? initialInv.banks_json : [],
    gallery_json: Array.isArray(initialInv.gallery_json) ? initialInv.gallery_json : [],
  });
  const [saveStatus, setSaveStatus] = useState('');
  const [pubStatus, setPubStatus] = useState(initialInv.status);
  const [previewMode, setPreviewMode] = useState<'none' | 'mobile' | 'desktop'>('none');
  const [uploading, setUploading] = useState(false);

  async function save(nextInv = inv) {
    setSaveStatus('Đang lưu...');
    const res = await fetch(`/api/invitations/${inv.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nextInv),
    });
    const json = await res.json();
    setSaveStatus(json.ok ? `Đã lưu lúc ${json.saved_at}` : `Lỗi: ${json.error}`);
  }

  async function publish() {
    await save();
    const res = await fetch(`/api/invitations/${inv.id}/publish`, { method: 'POST' });
    const json = await res.json();
    if (json.ok) {
      setPubStatus('published');
      setSaveStatus('Đã XUẤT BẢN thiệp công khai!');
    }
  }

  async function askAi(type: 'invitation' | 'story') {
    setSaveStatus('Đang gợi ý nội dung...');
    const res = await fetch('/api/ai/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ groom_name: inv.groom_name, bride_name: inv.bride_name, type }),
    });
    const json = await res.json();
    if (json.ok) {
      if (type === 'invitation') setInv({ ...inv, invitation_message: json.text });
      else setInv({ ...inv, love_story: json.text });
      setSaveStatus('Đã điền gợi ý từ AI!');
    }
  }

  async function uploadPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    const json = await res.json();
    setUploading(false);
    if (json.ok) {
      const next = { ...inv, gallery_json: [...inv.gallery_json, json.url] };
      setInv(next);
      await save(next);
    } else {
      setSaveStatus(`Lỗi upload: ${json.error}`);
    }
  }

  function addLocation() {
    setInv({ ...inv, locations_json: [...inv.locations_json, { name: 'Nhà hàng Tiệc cưới', address: '' }] });
  }

  function addBank() {
    setInv({ ...inv, banks_json: [...inv.banks_json, { bank_code: 'VCB', account_number: '', account_holder: '' }] });
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', paddingBottom: 60 }}>
      <header className="site-header">
        <div className="container header-inner">
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Link href="/dashboard" className="btn btn-outline btn-sm">← Dashboard</Link>
            <strong className="font-serif" style={{ color: 'var(--wine)' }}>{inv.title}</strong>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            {saveStatus && <small style={{ color: 'var(--muted)' }}>{saveStatus}</small>}
            <button onClick={() => setPreviewMode('mobile')} className="btn btn-outline btn-sm">📱 Xem Mobile</button>
            <button onClick={() => setPreviewMode('desktop')} className="btn btn-outline btn-sm">💻 Xem PC</button>
            <button onClick={() => save()} className="btn btn-outline btn-sm">Lưu nháp</button>
            <button onClick={publish} className="btn btn-primary btn-sm">Xuất bản</button>
            {pubStatus === 'published' && (
              <Link href={`/w/${inv.slug}`} target="_blank" className="btn btn-gold btn-sm">Link ↗</Link>
            )}
          </div>
        </div>
      </header>

      {previewMode !== 'none' && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 120, background: 'rgba(0,0,0,0.75)', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 16 }}>
          <div style={{ marginBottom: 10, display: 'flex', gap: 10 }}>
            <button onClick={() => setPreviewMode('mobile')} className={`btn btn-sm ${previewMode === 'mobile' ? 'btn-gold' : 'btn-outline'}`} style={{ color: '#fff', borderColor: '#fff' }}>📱 Điện thoại</button>
            <button onClick={() => setPreviewMode('desktop')} className={`btn btn-sm ${previewMode === 'desktop' ? 'btn-gold' : 'btn-outline'}`} style={{ color: '#fff', borderColor: '#fff' }}>💻 Máy tính</button>
            <button onClick={() => setPreviewMode('none')} className="btn btn-primary btn-sm">Đóng Preview</button>
          </div>
          <div style={{ width: previewMode === 'mobile' ? 390 : 'min(960px, 95vw)', height: '85vh', overflowY: 'auto', borderRadius: 18, background: '#fff', border: '4px solid #D4AF37' }}>
            <PublicInvitationClient inv={inv} initialWishes={[]} />
          </div>
        </div>
      )}

      <div className="container" style={{ paddingTop: 24 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
          {STEPS.map((label, idx) => (
            <button
              key={label}
              onClick={() => setStep(idx)}
              className={`btn btn-sm ${step === idx ? 'btn-primary' : 'btn-outline'}`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="card">
          {step === 0 && (
            <div style={{ display: 'grid', gap: 12 }}>
              <h2 style={{ marginTop: 0, color: 'var(--wine)' }}>1. Thông tin chung</h2>
              <label>Tiêu đề thiệp</label>
              <input className="form-control" value={inv.title || ''} onChange={(e) => setInv({ ...inv, title: e.target.value })} />
              <div className="grid-2">
                <div>
                  <label>Tên chú rể</label>
                  <input className="form-control" value={inv.groom_name || ''} onChange={(e) => setInv({ ...inv, groom_name: e.target.value })} />
                </div>
                <div>
                  <label>Tên cô dâu</label>
                  <input className="form-control" value={inv.bride_name || ''} onChange={(e) => setInv({ ...inv, bride_name: e.target.value })} />
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div style={{ display: 'grid', gap: 12 }}>
              <h2 style={{ marginTop: 0, color: 'var(--wine)' }}>2. Gia đình Nhà trai</h2>
              <input className="form-control" placeholder="Họ tên Bố chú rể" value={inv.groom_father || ''} onChange={(e) => setInv({ ...inv, groom_father: e.target.value })} />
              <input className="form-control" placeholder="Họ tên Mẹ chú rể" value={inv.groom_mother || ''} onChange={(e) => setInv({ ...inv, groom_mother: e.target.value })} />
              <input className="form-control" placeholder="Địa chỉ nhà trai" value={inv.groom_address || ''} onChange={(e) => setInv({ ...inv, groom_address: e.target.value })} />
            </div>
          )}

          {step === 2 && (
            <div style={{ display: 'grid', gap: 12 }}>
              <h2 style={{ marginTop: 0, color: 'var(--wine)' }}>3. Gia đình Nhà gái</h2>
              <input className="form-control" placeholder="Họ tên Bố cô dâu" value={inv.bride_father || ''} onChange={(e) => setInv({ ...inv, bride_father: e.target.value })} />
              <input className="form-control" placeholder="Họ tên Mẹ cô dâu" value={inv.bride_mother || ''} onChange={(e) => setInv({ ...inv, bride_mother: e.target.value })} />
              <input className="form-control" placeholder="Địa chỉ nhà gái" value={inv.bride_address || ''} onChange={(e) => setInv({ ...inv, bride_address: e.target.value })} />
            </div>
          )}

          {step === 3 && (
            <div style={{ display: 'grid', gap: 12 }}>
              <h2 style={{ marginTop: 0, color: 'var(--wine)' }}>4. Ngày &amp; Giờ tổ chức</h2>
              <div className="grid-3">
                <div>
                  <label>Ngày dương lịch</label>
                  <input type="date" className="form-control" value={inv.wedding_date || ''} onChange={(e) => setInv({ ...inv, wedding_date: e.target.value })} />
                </div>
                <div>
                  <label>Giờ đón khách</label>
                  <input className="form-control" placeholder="11:00" value={inv.wedding_time || ''} onChange={(e) => setInv({ ...inv, wedding_time: e.target.value })} />
                </div>
                <div>
                  <label>Ngày âm lịch</label>
                  <input className="form-control" placeholder="vd: 15/09 Bính Ngọ" value={inv.wedding_lunar_date || ''} onChange={(e) => setInv({ ...inv, wedding_lunar_date: e.target.value })} />
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div style={{ display: 'grid', gap: 12 }}>
              <h2 style={{ marginTop: 0, color: 'var(--wine)' }}>5. Lời mời &amp; Câu chuyện (Hỗ trợ AI)</h2>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label>Lời ngỏ mời cưới</label>
                <button type="button" onClick={() => askAi('invitation')} className="btn btn-gold btn-sm">✨ AI Gợi ý lời mời</button>
              </div>
              <textarea className="form-control" rows={3} value={inv.invitation_message || ''} onChange={(e) => setInv({ ...inv, invitation_message: e.target.value })} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label>Câu chuyện tình yêu</label>
                <button type="button" onClick={() => askAi('story')} className="btn btn-gold btn-sm">✨ AI Viết câu chuyện</button>
              </div>
              <textarea className="form-control" rows={4} value={inv.love_story || ''} onChange={(e) => setInv({ ...inv, love_story: e.target.value })} />
            </div>
          )}

          {step === 5 && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h2 style={{ margin: 0, color: 'var(--wine)' }}>6. Địa điểm &amp; Google Maps</h2>
                <button onClick={addLocation} className="btn btn-outline btn-sm">+ Thêm địa điểm</button>
              </div>
              {inv.locations_json.map((l: any, idx: number) => (
                <div key={idx} style={{ padding: 12, background: 'var(--cream)', borderRadius: 12, marginBottom: 10, display: 'grid', gap: 8 }}>
                  <input
                    className="form-control"
                    placeholder="Tên địa điểm (vd: Lễ Thành Hôn)"
                    value={l.name || ''}
                    onChange={(e) => {
                      const next = [...inv.locations_json];
                      next[idx] = { ...l, name: e.target.value };
                      setInv({ ...inv, locations_json: next });
                    }}
                  />
                  <input
                    className="form-control"
                    placeholder="Địa chỉ chi tiết"
                    value={l.address || ''}
                    onChange={(e) => {
                      const next = [...inv.locations_json];
                      next[idx] = { ...l, address: e.target.value };
                      setInv({ ...inv, locations_json: next });
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {step === 6 && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h2 style={{ margin: 0, color: 'var(--wine)' }}>7. Thẻ mừng cưới VietQR</h2>
                <button onClick={addBank} className="btn btn-outline btn-sm">+ Thêm tài khoản</button>
              </div>
              {inv.banks_json.map((b: any, idx: number) => (
                <div key={idx} style={{ padding: 12, background: 'var(--cream)', borderRadius: 12, marginBottom: 10, display: 'grid', gap: 8 }}>
                  <select
                    className="form-control"
                    value={b.bank_code || 'VCB'}
                    onChange={(e) => {
                      const next = [...inv.banks_json];
                      next[idx] = { ...b, bank_code: e.target.value };
                      setInv({ ...inv, banks_json: next });
                    }}
                  >
                    {VIETQR_BANKS.map((bank) => (
                      <option key={bank.code} value={bank.code}>{bank.name} ({bank.code})</option>
                    ))}
                  </select>
                  <input
                    className="form-control"
                    placeholder="Số tài khoản"
                    value={b.account_number || ''}
                    onChange={(e) => {
                      const next = [...inv.banks_json];
                      next[idx] = { ...b, account_number: e.target.value };
                      setInv({ ...inv, banks_json: next });
                    }}
                  />
                  <input
                    className="form-control"
                    placeholder="Tên chủ tài khoản (IN HOA KHÔNG DẤU)"
                    value={b.account_holder || ''}
                    onChange={(e) => {
                      const next = [...inv.banks_json];
                      next[idx] = { ...b, account_holder: e.target.value };
                      setInv({ ...inv, banks_json: next });
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {step === 7 && (
            <div style={{ display: 'grid', gap: 14 }}>
              <h2 style={{ marginTop: 0, color: 'var(--wine)' }}>8. Album ảnh, Video &amp; Nhạc nền</h2>
              <div>
                <label style={{ fontWeight: 600 }}>Tải ảnh cưới lên Supabase Storage (tối đa 5MB/ảnh)</label>
                <input type="file" accept="image/*" onChange={uploadPhoto} className="form-control" style={{ marginTop: 6 }} />
                {uploading && <small>Đang tải ảnh lên...</small>}
                <div className="grid-4" style={{ marginTop: 12 }}>
                  {inv.gallery_json.map((url: string, idx: number) => (
                    <div key={idx} style={{ position: 'relative' }}>
                      <img src={url} alt="Gallery" style={{ width: '100%', height: 100, objectFit: 'cover', borderRadius: 10 }} />
                      <button
                        type="button"
                        onClick={() => setInv({ ...inv, gallery_json: inv.gallery_json.filter((_: any, i: number) => i !== idx) })}
                        className="btn btn-sm"
                        style={{ position: 'absolute', top: 4, right: 4, background: '#fff', padding: '2px 8px' }}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <label style={{ fontWeight: 600 }}>Link Video YouTube kỷ niệm</label>
                <input className="form-control" placeholder="https://www.youtube.com/watch?v=..." value={inv.video_url || ''} onChange={(e) => setInv({ ...inv, video_url: e.target.value })} />
              </div>
              <div>
                <label style={{ fontWeight: 600 }}>Link Nhạc nền MP3</label>
                <input className="form-control" placeholder="https://.../wedding-song.mp3" value={inv.music_url || ''} onChange={(e) => setInv({ ...inv, music_url: e.target.value })} />
              </div>
            </div>
          )}

          {step === 8 && (
            <div style={{ display: 'grid', gap: 12 }}>
              <h2 style={{ marginTop: 0, color: 'var(--wine)' }}>9. Hiệu ứng, Bảng màu &amp; Xuất bản</h2>
              <label>
                <input
                  type="checkbox"
                  checked={Boolean(inv.effects_json.effect_3d)}
                  onChange={(e) => setInv({ ...inv, effects_json: { ...inv.effects_json, effect_3d: e.target.checked } })}
                />{' '}
                Bật hiệu ứng mở phong bì 3D khi khách mở thiệp
              </label>
              <label>Hiệu ứng rơi nền thiệp</label>
              <select
                className="form-control"
                value={inv.effects_json.effect || 'petals'}
                onChange={(e) => setInv({ ...inv, effects_json: { ...inv.effects_json, effect: e.target.value } })}
              >
                <option value="petals">Cánh hoa rơi</option>
                <option value="hearts">Trái tim bay</option>
                <option value="snow">Tuyết / Nhũ vàng</option>
                <option value="none">Tắt hiệu ứng</option>
              </select>
              <div className="grid-3">
                <div>
                  <label>Màu chủ đạo</label>
                  <input type="color" className="form-control" value={inv.theme_json.primary_color || '#7A1C33'} onChange={(e) => setInv({ ...inv, theme_json: { ...inv.theme_json, primary_color: e.target.value } })} />
                </div>
                <div>
                  <label>Màu nhấn</label>
                  <input type="color" className="form-control" value={inv.theme_json.secondary_color || '#D4AF37'} onChange={(e) => setInv({ ...inv, theme_json: { ...inv.theme_json, secondary_color: e.target.value } })} />
                </div>
                <div>
                  <label>Màu nền</label>
                  <input type="color" className="form-control" value={inv.theme_json.bg_color || '#FAF7F2'} onChange={(e) => setInv({ ...inv, theme_json: { ...inv.theme_json, bg_color: e.target.value } })} />
                </div>
              </div>
              <div style={{ marginTop: 12, display: 'flex', gap: 10 }}>
                <button onClick={() => save()} className="btn btn-outline">Lưu tất cả thay đổi</button>
                <button onClick={publish} className="btn btn-primary">Xuất bản thiệp ngay</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
