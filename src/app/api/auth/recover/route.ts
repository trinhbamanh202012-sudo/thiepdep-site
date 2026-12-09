import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase';

export async function POST(req: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: false, error: 'Chưa cấu hình Supabase.' }, { status: 500 });
  }
  const body = await req.json();
  const description = String(body.description || '').trim();
  if (!description) {
    return NextResponse.json({ ok: false, error: 'Vui lòng mô tả vấn đề.' }, { status: 422 });
  }
  const sb = getSupabaseAdmin();
  const code = 'REC-' + crypto.randomBytes(3).toString('hex').toUpperCase();
  const hint = String(body.username_hint || '').trim();
  let userId: number | null = null;
  if (hint) {
    const { data } = await sb.from('users').select('id').or(`username.eq.${hint},email.eq.${hint}`).limit(1).single();
    if (data) userId = data.id;
  }

  await sb.from('account_recovery_requests').insert({
    request_code: code,
    user_id: userId,
    request_type: String(body.request_type || 'other'),
    username_hint: hint || null,
    old_contact_hint: String(body.old_contact_hint || '').trim() || null,
    new_contact: String(body.new_contact || '').trim() || null,
    description,
    status: 'new',
  });

  return NextResponse.json({ ok: true, request_code: code });
}
