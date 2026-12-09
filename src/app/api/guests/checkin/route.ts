import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  const body = await req.json();
  const qrToken = String(body.qr_token || '').trim();
  const guestId = Number(body.guest_id || 0);

  const sb = getSupabaseAdmin();
  let query = sb.from('guests').select('*').eq('user_id', user.id).is('deleted_at', null);
  query = qrToken ? query.eq('qr_code_token', qrToken) : query.eq('id', guestId);
  const { data: guest } = await query.single();

  if (!guest) return NextResponse.json({ ok: false, error: 'Mã QR không hợp lệ.' }, { status: 404 });
  if (guest.checked_in_at) {
    return NextResponse.json({ ok: false, error: `${guest.salutation} ${guest.full_name} đã check-in trước đó!` }, { status: 409 });
  }

  await sb.from('guests').update({ checked_in_at: new Date().toISOString() }).eq('id', guest.id);
  return NextResponse.json({ ok: true, message: `Check-in thành công: ${guest.salutation} ${guest.full_name}` });
}
