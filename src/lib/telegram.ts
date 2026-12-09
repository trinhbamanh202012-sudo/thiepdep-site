import { getSupabaseAdmin } from './supabase';

export async function sendTelegramMessage(text: string): Promise<{ ok: boolean; error?: string }> {
  const token = process.env.TELEGRAM_BOT_TOKEN || '';
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID || '';
  if (!token || !chatId) {
    return { ok: false, error: 'Chưa cấu hình TELEGRAM_BOT_TOKEN hoặc TELEGRAM_ADMIN_CHAT_ID.' };
  }
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      return { ok: false, error: json.description || 'Telegram API error' };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: String(e) };
  }
}

export async function notifyNewRegistration(userId: number): Promise<void> {
  if (process.env.TELEGRAM_REGISTER_NOTIFICATION_ENABLED === 'false') return;
  const sb = getSupabaseAdmin();
  const { data: user } = await sb
    .from('users')
    .select('id, username, created_ip, created_at, plan_code, telegram_notified_at')
    .eq('id', userId)
    .single();
  if (!user || user.telegram_notified_at) return;

  const formattedDate = new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date(user.created_at));

  const text =
    `🎉 THIEPDEP – CÓ THÀNH VIÊN MỚI\n\n` +
    `👤 Username: ${user.username}\n` +
    `🌐 IP: ${user.created_ip || 'N/A'}\n` +
    `📅 Ngày tạo: ${formattedDate}\n` +
    `💎 Gói: ${user.plan_code || 'FREE'}\n` +
    `🔗 Website: thiepdep.site`;

  const res = await sendTelegramMessage(text);
  if (res.ok) {
    await sb.from('users').update({ telegram_notified_at: new Date().toISOString() }).eq('id', userId);
  }
}
