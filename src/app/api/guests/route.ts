import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getSessionUser } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  const invId = Number(new URL(req.url).searchParams.get('invitation_id') || 0);
  const sb = getSupabaseAdmin();
  let query = sb.from('guests').select('*').eq('user_id', user.id).is('deleted_at', null).order('id', { ascending: false });
  if (invId > 0) query = query.eq('invitation_id', invId);
  const { data } = await query;
  return NextResponse.json({ ok: true, data: data || [] });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  const body = await req.json();
  const invId = Number(body.invitation_id || 0);
  const fullName = String(body.full_name || '').trim();
  const salutation = String(body.salutation || 'Bạn').trim();
  if (!invId || !fullName) return NextResponse.json({ ok: false, error: 'Thiếu thông tin.' }, { status: 422 });

  const sb = getSupabaseAdmin();
  const { data: own } = await sb.from('invitations').select('id').eq('id', invId).eq('user_id', user.id).single();
  if (!own) return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });

  const slugBase = `${salutation}-${fullName}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'khach';
  const inviteSlug = `${slugBase}-${crypto.randomBytes(3).toString('hex')}`;
  const qrToken = crypto.randomBytes(16).toString('hex');

  const { data, error } = await sb
    .from('guests')
    .insert({
      invitation_id: invId,
      user_id: user.id,
      full_name: fullName,
      salutation,
      phone: body.phone || null,
      guest_group: body.guest_group || 'Bạn bè',
      max_guests: Math.min(20, Math.max(1, Number(body.max_guests || 2))),
      custom_greeting: body.custom_greeting || null,
      invite_slug: inviteSlug,
      qr_code_token: qrToken,
    })
    .select('*')
    .single();

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, guest: data });
}
