import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getSessionUser } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  const sb = getSupabaseAdmin();
  const { data } = await sb.from('invitations').select('*').eq('user_id', user.id).order('updated_at', { ascending: false });
  return NextResponse.json({ ok: true, data: data || [] });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const templateId = Number(body.template_id || 1);
  const groom = String(body.groom_name || 'Chú Rể').trim();
  const bride = String(body.bride_name || 'Cô Dâu').trim();
  const title = String(body.title || `Lễ Thành Hôn ${groom} & ${bride}`).trim();
  const slugBase = `${bride}-${groom}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'thiep-cuoi';
  const slug = `${slugBase}-${crypto.randomBytes(2).toString('hex')}`;

  const sb = getSupabaseAdmin();
  const { data: newId, error } = await sb.rpc('create_invitation_atomic', {
    p_user_id: user.id,
    p_template_id: templateId,
    p_slug: slug,
    p_title: title,
    p_groom: groom,
    p_bride: bride,
  });

  if (error) {
    const msg = error.message.includes('QUOTA_EXCEEDED')
      ? 'Bạn đã dùng hết 3 lượt tạo thiệp của gói FREE. Vui lòng nâng cấp VIP/PRO hoặc liên hệ ADMIN.'
      : error.message;
    return NextResponse.json({ ok: false, error: msg }, { status: 403 });
  }

  return NextResponse.json({ ok: true, id: newId });
}
