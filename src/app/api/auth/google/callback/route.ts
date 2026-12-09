import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getSupabaseAdmin } from '@/lib/supabase';
import { createSessionToken, setSessionCookie } from '@/lib/auth';
import { notifyNewRegistration } from '@/lib/telegram';

export async function GET(req: Request) {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin).replace(/\/$/, '');
  const reqUrl = new URL(req.url);
  const code = reqUrl.searchParams.get('code');
  const state = reqUrl.searchParams.get('state');

  const store = await cookies();
  const saved = store.get('oauth_state')?.value || '';
  const [savedState, nextPath] = saved.split(':');
  store.delete('oauth_state');

  if (!code || !state || state !== savedState) {
    return NextResponse.redirect(`${siteUrl}/dang-nhap?error=${encodeURIComponent('Xác thực Google không hợp lệ hoặc đã hết hạn.')}`);
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID || '',
        client_secret: process.env.GOOGLE_CLIENT_SECRET || '',
        redirect_uri: `${siteUrl}/api/auth/google/callback`,
        grant_type: 'authorization_code',
      }),
    });
    const tokenJson = await tokenRes.json();
    if (!tokenJson.access_token) {
      return NextResponse.redirect(`${siteUrl}/dang-nhap?error=${encodeURIComponent('Không lấy được token từ Google.')}`);
    }

    const profileRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
    });
    const profile = await profileRes.json();
    const email = String(profile.email || '').toLowerCase();
    const googleId = String(profile.id || '');
    const fullName = String(profile.name || email.split('@')[0]);

    if (!email || !googleId) {
      return NextResponse.redirect(`${siteUrl}/dang-nhap?error=${encodeURIComponent('Google không trả về email hợp lệ.')}`);
    }

    const sb = getSupabaseAdmin();
    let { data: user } = await sb
      .from('users')
      .select('*')
      .or(`google_id.eq.${googleId},email.eq.${email}`)
      .maybeSingle();

    if (!user) {
      const baseUsername = email.split('@')[0].replace(/[^a-zA-Z0-9_]/g, '').slice(0, 20) || 'user';
      const username = `${baseUsername}_${Math.floor(100 + Math.random() * 900)}`;
      const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '0.0.0.0';

      const { data: created, error } = await sb
        .from('users')
        .insert({
          username,
          full_name: fullName,
          email,
          google_id: googleId,
          role: 'user',
          status: 'active',
          plan_code: 'FREE',
          created_ip: ip,
        })
        .select('*')
        .single();

      if (error || !created) {
        return NextResponse.redirect(`${siteUrl}/dang-nhap?error=${encodeURIComponent('Lỗi tạo tài khoản Google.')}`);
      }
      user = created;

      notifyNewRegistration({ username: user.username, ip, planCode: 'FREE' }).then(async (sent) => {
        if (sent) {
          await sb.from('users').update({ telegram_notified_at: new Date().toISOString() }).eq('id', user.id);
        }
      });
    } else if (!user.google_id) {
      await sb.from('users').update({ google_id: googleId }).eq('id', user.id);
    }

    if (user.status !== 'active') {
      return NextResponse.redirect(`${siteUrl}/dang-nhap?error=${encodeURIComponent('Tài khoản của bạn đang bị khóa.')}`);
    }

    const token = await createSessionToken(user.id, user.role);
    await setSessionCookie(token);

    const safeNext = nextPath && nextPath.startsWith('/') ? nextPath : '/dashboard';
    return NextResponse.redirect(`${siteUrl}${safeNext}`);
  } catch {
    return NextResponse.redirect(`${siteUrl}/dang-nhap?error=${encodeURIComponent('Lỗi kết nối Google OAuth.')}`);
  }
}
