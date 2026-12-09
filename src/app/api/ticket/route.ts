import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getSessionUser } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  const sb = getSupabaseAdmin();
  const { data } = await sb.from('tickets').select('*').eq('user_id', user.id).order('id', { ascending: false });
  return NextResponse.json({ ok: true, data: data || [] });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  const body = await req.json();
  const subject = String(body.subject || '').trim();
  const message = String(body.message || '').trim();
  const category = String(body.category || 'Hỗ trợ kỹ thuật').trim();
  if (!subject || !message) return NextResponse.json({ ok: false, error: 'Vui lòng nhập tiêu đề và nội dung.' }, { status: 422 });

  const sb = getSupabaseAdmin();
  const code = `TK-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const { data, error } = await sb
    .from('tickets')
    .insert({ ticket_code: code, user_id: user.id, category, subject, message })
    .select('*')
    .single();
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, ticket: data });
}
