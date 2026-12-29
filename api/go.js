// Join बटन यहाँ आता है: /go/<client>
// हर विज़िटर के लिए उस क्लाइंट के बॉट से नया इनवाइट लिंक बनाकर Telegram पर भेजता है।
import { redis, tg, istDay, cleanCampaign, sendMetaEvent, sha256 } from '../lib/util.js';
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

  // बटन दबाने का इवेंट (जैसे Contact) Meta को — ताकि शुरू में ऐड ज़्यादा इवेंट पर सीखे।
  // एक विज़िटर का एक दिन में एक ही बार जाता है, ताकि बार-बार दबाने से गिनती न फूले।
  const clickJob = (async () => {
    const ev = c.clickEvent === undefined ? 'Contact' : c.clickEvent;
    if (!ev || !c.pixelId || !c.capiToken) return;
    const who = sha256(fbp || `${ip}|${ua}`);
    const fresh = await redis(['SET', `ce:${c.slug}:${who}`, '1', 'NX', 'EX', '86400']);
    if (fresh !== 'OK') return;
    const userData = { external_id: [who] };
    if (fbc) userData.fbc = fbc;
    if (fbp) userData.fbp = fbp;
    if (ip) userData.client_ip_address = ip;
    if (ua) userData.client_user_agent = ua;
    const eid = String(q.eid || '').replace(/[^\w-]/g, '').slice(0, 64) || `click_${who.slice(0, 16)}_${now}`;
    await sendMetaEvent(c.pixelId, c.capiToken, {
      event_name: ev,
      event_time: Math.floor(now / 1000),
      event_id: eid,
      action_source: 'website',
      event_source_url: `${c.baseUrl}/c/${c.slug}`,
      user_data: userData,
      custom_data: { campaign, source: 'join_click' },
    }, c.testEventCode);
    await redis(['HINCRBY', `stats:${c.slug}:${istDay(now)}`, 'all|clickevents', '1']);
  })().catch(async (e) => {
    console.error(`click event error [${c.slug}]:`, e.message);
    await redis(['SET', `lasterror:${c.slug}`, `${new Date().toISOString()} ${e.message}`, 'EX', String(7 * 86400)]).catch(() => {});
  });
  // इवेंट को 2.5 सेकंड से ज़्यादा इंतज़ार नहीं कराते, विज़िटर तुरंत Telegram पहुँचे
  const clickWait = Promise.race([clickJob, new Promise((r) => setTimeout(r, 2500))]);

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
    await clickWait;
    res.writeHead(302, { Location: link.invite_link });
    return res.end();
  } catch (e) {
    console.error(`go error [${c.slug}]:`, e.message);
    await clickWait;
    res.writeHead(302, { Location: c.fallbackLink || 'https://t.me' });
    return res.end();
  }
}
