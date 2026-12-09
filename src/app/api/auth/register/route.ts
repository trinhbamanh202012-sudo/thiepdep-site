import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase';
import { createSessionToken, setSessionCookie } from '@/lib/auth';
import { notifyNewRegistration } from '@/lib/telegram';

export async function POST(req: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: false, error: 'Chưa cấu hình Supabase trên Vercel.' }, { status: 500 });
  }
  const body = await req.json();
  const fullName = String(body.full_name || '').trim();
  const username = String(body.username || '').trim().toLowerCase();
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');

  if (!fullName || !username || !email || password.length < 6) {
    return NextResponse.json({ ok: false, error: 'Vui lòng nhập đầy đủ thông tin (mật khẩu >= 6 ký tự).' }, { status: 422 });
  }

  const sb = getSupabaseAdmin();
  const { data: exists } = await sb
    .from('users')
    .select('id')
    .or(`email.eq.${email},username.eq.${username}`)
    .limit(1);

  if (exists && exists.length > 0) {
    return NextResponse.json({ ok: false, error: 'Email hoặc username đã tồn tại.' }, { status: 409 });
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '0.0.0.0';
  const passwordHash = await bcrypt.hash(password, 10);

  const { data: created, error } = await sb
    .from('users')
    .insert({
      username,
      full_name: fullName,
      email,
      password_hash: passwordHash,
      role: 'user',
      status: 'active',
      plan_code: 'FREE',
      created_ip: ip,
    })
    .select('*')
    .single();

  if (error || !created) {
    return NextResponse.json({ ok: false, error: error?.message || 'Không thể tạo tài khoản.' }, { status: 500 });
  }

  // Thông báo Telegram không làm hỏng đăng ký
  notifyNewRegistration(created.id).catch(() => {});

  const token = await createSessionToken(created.id, created.role);
  await setSessionCookie(token);
  return NextResponse.json({ ok: true, user: { id: created.id, username: created.username } });
}
