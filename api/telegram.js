// हर क्लाइंट के बॉट का webhook: /api/telegram?c=<client>
// असली जॉइन होने पर उसी क्लाइंट के पिक्सल पर Meta को Lead भेजता है।
import { redis, sendMetaEvent, sha256, istDay } from '../lib/util.js';
import { getClient } from '../lib/store.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(200).send('ok');
  const c = await getClient(String((req.query || {}).c || '')).catch(() => null);
  if (!c) return res.status(200).send('ok');
  if (req.headers['x-telegram-bot-api-secret-token'] !== c.webhookSecret) {
    return res.status(401).send('unauthorized');
  }

  try {
    const u = (req.body || {}).chat_member;
    if (!u) return res.status(200).send('ok');

    const before = u.old_chat_member?.status;
    const after = u.new_chat_member?.status;
    const wasOut = before === 'left' || before === 'kicked';
    const isIn = after === 'member' || (after === 'restricted' && u.new_chat_member?.is_member);
    const key = `stats:${c.slug}:${istDay(u.date * 1000)}`;

    if (!wasOut && (after === 'left' || after === 'kicked')) {
      await redis(['HINCRBY', key, 'all|leaves', '1']);
      return res.status(200).send('ok');
    }
    if (!wasOut || !isIn) return res.status(200).send('ok');

    const link = u.invite_link?.invite_link;
    const raw = link ? await redis(['GETDEL', `inv:${link}`]) : null;
    const v = raw ? JSON.parse(raw) : null;
    if (!v || v.slug !== c.slug) {
      await redis(['HINCRBY', key, 'other|joins', '1']);
      return res.status(200).send('ok');
    }

    await redis(['HINCRBY', key, `${v.campaign}|joins`, '1']);

    if (c.pixelId && c.capiToken) {
      const userId = u.new_chat_member.user.id;
      const userData = { external_id: [sha256(userId)] };
      if (v.fbc) userData.fbc = v.fbc;
      if (v.fbp) userData.fbp = v.fbp;
      if (v.ip) userData.client_ip_address = v.ip;
      if (v.ua) userData.client_user_agent = v.ua;
      await sendMetaEvent(c.pixelId, c.capiToken, {
        event_name: c.eventName || 'Lead',
        event_time: u.date,
        event_id: `tgjoin_${u.chat.id}_${userId}`,
        action_source: 'website',
        event_source_url: `${c.baseUrl}/c/${c.slug}`,
        user_data: userData,
        custom_data: { campaign: v.campaign, source: 'telegram_join' },
      }, c.testEventCode);
    }
  } catch (e) {
    console.error(`telegram webhook error [${c.slug}]:`, e.message);
    await redis(['SET', `lasterror:${c.slug}`, `${new Date().toISOString()} ${e.message}`, 'EX', String(7 * 86400)]).catch(() => {});
  }
  return res.status(200).send('ok');
}
