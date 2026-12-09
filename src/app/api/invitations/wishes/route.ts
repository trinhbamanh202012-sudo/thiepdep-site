import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const invId = Number(params.id);
  const body = await req.json();
  const author = String(body.author_name || '').trim().slice(0, 120);
  const emoji = String(body.emoji || '💐').slice(0, 16);
  const message = String(body.message || '').trim().slice(0, 1000);

  if (!author || !message) {
    return NextResponse.json({ ok: false, error: 'Vui lòng nhập tên và lời chúc.' }, { status: 422 });
  }

  const sb = getSupabaseAdmin();
  await sb.from('guestbook_wishes').insert({
    invitation_id: invId,
    author_name: author,
    emoji,
    message,
    status: 'approved',
  });

  return NextResponse.json({ ok: true, wish: { author_name: author, emoji, message } });
}
