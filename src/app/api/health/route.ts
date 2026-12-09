import { NextResponse } from 'next/server';
import { isSupabaseConfigured, getSupabaseAdmin } from '@/lib/supabase';

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      ok: true,
      service: 'THIEPDEP Vercel API',
      database: 'not_configured',
      note: 'Vui lòng cấu hình NEXT_PUBLIC_SUPABASE_URL và SUPABASE_SERVICE_ROLE_KEY trên Vercel.',
    });
  }
  const sb = getSupabaseAdmin();
  const { error } = await sb.from('website_settings').select('setting_key').limit(1);
  return NextResponse.json({
    ok: !error,
    service: 'THIEPDEP Vercel API',
    database: error ? 'error' : 'connected',
    timestamp: new Date().toISOString(),
  }, { status: error ? 500 : 200 });
}
