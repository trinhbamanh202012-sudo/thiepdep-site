import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  const body = await req.json();
  const fullName = String(body.full_name || '').trim();
  const phone = String(body.phone || '').trim();
  if (!fullName) return NextResponse.json({ ok: false, error: 'Họ tên không được để trống.' }, { status: 422 });

  const sb = getSupabaseAdmin();
  const { error } = await sb
    .from('users')
    .update({ full_name: fullName, phone: phone || null, updated_at: new Date().toISOString() })
    .eq('id', user.id);

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, message: 'Đã cập nhật thông tin cá nhân.' });
}
