// Join बटन यहाँ आता है: /go/<client>
// हर विज़िटर के लिए उस क्लाइंट के बॉट से नया इनवाइट लिंक बनाकर Telegram पर भेजता है।
import { redis, tg, istDay, cleanCampaign } from '../lib/util.js';
import { getClient } from '../lib/store.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const q = req.query || {};
  const c = await getClient(String(q.slug || '')).catch(() => null);
  if (!c) return res.status(404).send('Not found');

  const cookies = req.cookies || {};
  const now = Date.now();
  let fbc = cookies._fbc || q.fbc || '';
  if (!fbc && q.fbclid) fbc = `fb.1.${now}.${q.fbclid}`;
  const fbp = cookies._fbp || q.fbp || '';
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const ua = String(req.headers['user-agent'] || '');
  const campaign = cleanCampaign(q.utm_campaign || q.c);

  try {
    const link = await tg(c.botToken, 'createChatInviteLink', {
      chat_id: c.channelId,
      name: campaign,
      expire_date: Math.floor(now / 1000) + 2 * 86400,
      member_limit: 1,
    });
    await redis([
      'SET', `inv:${link.invite_link}`,
      JSON.stringify({ slug: c.slug, fbc, fbp, ip, ua, campaign, t: now }),
      'EX', String(7 * 86400),
    ]);
    await redis(['HINCRBY', `stats:${c.slug}:${istDay(now)}`, `${campaign}|clicks`, '1']);
    res.writeHead(302, { Location: link.invite_link });
    return res.end();
  } catch (e) {
    console.error(`go error [${c.slug}]:`, e.message);
    res.writeHead(302, { Location: c.fallbackLink || 'https://t.me' });
    return res.end();
  }
}
