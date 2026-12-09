import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { cookies } from 'next/headers';

export async function GET(req: Request) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin).replace(/\/$/, '');

  if (!clientId || !process.env.GOOGLE_CLIENT_SECRET) {
    return NextResponse.redirect(
      `${siteUrl}/dang-nhap?error=${encodeURIComponent('Google OAuth chưa được cấu hình trên Vercel (thiếu GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET).')}`
    );
  }

  const reqUrl = new URL(req.url);
  const nextPath = reqUrl.searchParams.get('next') || '/dashboard';
  const state = crypto.randomBytes(16).toString('hex');

  const store = await cookies();
  store.set('oauth_state', `${state}:${nextPath}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 600,
  });

  const redirectUri = `${siteUrl}/api/auth/google/callback`;
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    prompt: 'select_account',
  });

  return NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
}
