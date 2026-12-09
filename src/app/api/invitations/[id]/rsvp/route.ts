import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const invId = Number(params.id);
  const body = await req.json();
  const sb = getSupabaseAdmin();

  const { data: inv } = await sb.from('invitations').select('id, user_id, status').eq('id', invId).eq('status', 'published').single();
  if (!inv) return NextResponse.json({ ok: false, error: 'Thiệp chưa được xuất bản.' }, { status: 404 });

  const status = body.rsvp_status === 'declined' ? 'declined' : 'attending';
  const count = Math.max(0, Number(body.guests_count || 1));
  const inviteSlug = String(body.invite_slug || '').trim();

  if (inviteSlug) {
    const { data: guest } = await sb
      .from('guests')
      .select('*')
      .eq('invite_slug', inviteSlug)
      .eq('invitation_id', invId)
      .eq('link_status', 'active')
      .is('deleted_at', null)
      .single();

    if (!guest) return NextResponse.json({ ok: false, error: 'Liên kết mời không hợp lệ.' }, { status: 404 });
    if (status === 'attending' && count > guest.max_guests) {
      return NextResponse.json({ ok: false, error: `Số người đi cùng vượt quá giới hạn tối đa (${guest.max_guests} người).` }, { status: 422 });
    }

    await sb
      .from('guests')
      .update({
        rsvp_status: status,
        rsvp_guests_count: status === 'declined' ? 0 : Math.max(1, count),
        rsvp_vegetarian: Boolean(body.vegetarian),
        rsvp_shuttle: Boolean(body.shuttle),
        rsvp_message: String(body.message || '').slice(0, 1000),
        send_status: status === 'attending' ? 'confirmed' : 'declined',
      })
      .eq('id', guest.id);

    return NextResponse.json({ ok: true, message: `Cảm ơn ${guest.salutation} ${guest.full_name} đã xác nhận!` });
  }

  const guestName = String(body.guest_name || '').trim();
  if (!guestName) return NextResponse.json({ ok: false, error: 'Vui lòng nhập họ tên.' }, { status: 422 });

  const rand = crypto.randomBytes(3).toString('hex');
  await sb.from('guests').insert({
    invitation_id: invId,
    user_id: inv.user_id,
    full_name: guestName,
    salutation: 'Bạn',
    guest_group: 'Khách tự xác nhận',
    max_guests: 10,
    invite_slug: `guest-${rand}-${Date.now()}`,
    qr_code_token: crypto.randomBytes(16).toString('hex'),
    send_status: status === 'attending' ? 'confirmed' : 'declined',
    rsvp_status: status,
    rsvp_guests_count: status === 'declined' ? 0 : Math.min(10, Math.max(1, count)),
    rsvp_vegetarian: Boolean(body.vegetarian),
    rsvp_shuttle: Boolean(body.shuttle),
    rsvp_message: String(body.message || '').slice(0, 1000),
  });

  return NextResponse.json({ ok: true, message: 'Đã ghi nhận xác nhận tham dự của bạn!' });
}
