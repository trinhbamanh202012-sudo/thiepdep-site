import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase';
import { createSessionToken, setSessionCookie } from '@/lib/auth';

export async function POST(req: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: false, error: 'Chưa cấu hình Supabase trên Vercel.' }, { status: 500 });
  }
  const body = await req.json();
  const loginId = String(body.email || '').trim();
  const password = String(body.password || '');

  const sb = getSupabaseAdmin();
  const { data: user } = await sb
    .from('users')
    .select('*')
    .or(`email.eq.${loginId},username.eq.${loginId}`)
    .limit(1)
    .single();

  if (!user || !user.password_hash || !(await bcrypt.compare(password, user.password_hash))) {
    return NextResponse.json({ ok: false, error: 'Email/tên đăng nhập hoặc mật khẩu không đúng.' }, { status: 401 });
  }
  if (user.status !== 'active') {
    return NextResponse.json({ ok: false, error: 'Tài khoản hiện đang bị khóa.' }, { status: 403 });
  }

  await sb.from('users').update({ last_login_at: new Date().toISOString() }).eq('id', user.id);
  const token = await createSessionToken(user.id, user.role);
  await setSessionCookie(token);

  return NextResponse.json({ ok: true, role: user.role });
}
