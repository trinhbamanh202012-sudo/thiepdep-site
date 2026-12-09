import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  const sb = getSupabaseAdmin();
  const { data, error } = await sb
    .from('invitations')
    .update({ status: 'published', published_at: new Date().toISOString() })
    .eq('id', Number(params.id))
    .eq('user_id', user.id)
    .select('slug')
    .single();
  if (error || !data) return NextResponse.json({ ok: false, error: 'Không thể xuất bản thiệp.' }, { status: 400 });
  return NextResponse.json({ ok: true, slug: data.slug });
}
