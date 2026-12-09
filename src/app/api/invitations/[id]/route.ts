import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase';

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  const id = Number(params.id);
  const body = await req.json();
  const sb = getSupabaseAdmin();

  const { error } = await sb
    .from('invitations')
    .update({
      title: body.title,
      groom_name: body.groom_name,
      groom_father: body.groom_father,
      groom_mother: body.groom_mother,
      groom_address: body.groom_address,
      bride_name: body.bride_name,
      bride_father: body.bride_father,
      bride_mother: body.bride_mother,
      bride_address: body.bride_address,
      wedding_date: body.wedding_date || null,
      wedding_lunar_date: body.wedding_lunar_date,
      wedding_time: body.wedding_time,
      ceremony_vuquy_place: body.ceremony_vuquy_place,
      party_place: body.party_place,
      invitation_message: body.invitation_message,
      love_story: body.love_story,
      thank_you_note: body.thank_you_note,
      music_url: body.music_url || null,
      video_url: body.video_url || null,
      gallery_json: Array.isArray(body.gallery_json) ? body.gallery_json : [],
      effects_json: body.effects_json,
      theme_json: body.theme_json,
      sections_json: body.sections_json,
      locations_json: body.locations_json,
      banks_json: body.banks_json,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('user_id', user.id);

  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, saved_at: new Date().toLocaleTimeString('vi-VN') });
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  const sb = getSupabaseAdmin();
  // Xóa thiệp KHÔNG hoàn lại total_invitations_created
  await sb.from('invitations').delete().eq('id', Number(params.id)).eq('user_id', user.id);
  return NextResponse.json({ ok: true });
}
