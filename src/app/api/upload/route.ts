import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getSessionUser } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  const formData = await req.formData();
  const file = formData.get('file') as File | null;
  if (!file) return NextResponse.json({ ok: false, error: 'Chưa chọn tệp để tải lên.' }, { status: 400 });
  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json({ ok: false, error: 'Tệp vượt quá giới hạn 5MB.' }, { status: 400 });
  }

  const sb = getSupabaseAdmin();
  const bucket = 'thiepdep-media';
  await sb.storage.createBucket(bucket, { public: true }).catch(() => null);

  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const fileName = `u${user.id}/${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error } = await sb.storage.from(bucket).upload(fileName, buffer, {
    contentType: file.type || 'image/jpeg',
    upsert: false,
  });

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 });

  const { data } = sb.storage.from(bucket).getPublicUrl(fileName);
  return NextResponse.json({ ok: true, url: data.publicUrl });
}
