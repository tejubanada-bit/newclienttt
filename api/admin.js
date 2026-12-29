// एडमिन पैनल: /admin
// GET  -> पैनल का पेज
// POST -> पैनल की कार्रवाइयाँ (हेडर x-admin-key = एडमिन पासवर्ड)
import { tg, redis, randomKey, baseUrlOf, istDay, META_VERSION } from '../lib/util.js';
import { getClient, saveClient, deleteClient, listClients, slugify, lastDays, readDays, summarize } from '../lib/store.js';
import { ADMIN_HTML } from '../lib/admin-html.js';
import { needsSetup, checkAdmin, setupAdmin } from '../lib/auth.js';

function urls(c) {
  return {
    landing: `${c.baseUrl}/c/${c.slug}`,
    dashboard: `${c.baseUrl}/d/${c.slug}?k=${c.viewKey}`,
  };
}

function htmlWarnings(html) {
  const w = [];
  if (!html || !html.trim()) { w.push('HTML नहीं डाला: लैंडिंग पेज खाली दिखेगा'); return w; }
  if (/fbq\(\s*['"](track|trackCustom)['"]\s*,\s*['"](Lead|CompleteRegistration|Subscribe|Join)['"]/i.test(html)) {
    w.push('HTML में Lead/Join जैसा पिक्सल इवेंट है: उसे हटाइए, वरना नकली जॉइन फिर गिने जाएँगे');
  }
  if (/fbq\(\s*['"]init/i.test(html)) w.push('HTML में पहले से पिक्सल कोड है: सिस्टम अपना पिक्सल नहीं जोड़ेगा, ध्यान रखें कि उसमें सही Pixel ID हो');
  if (!/(t\.me|telegram\.me|telegram\.dog)\/|tg:\/\/|join-btn|data-join|\/api\/go/i.test(html)) {
    w.push('HTML में कोई Telegram लिंक या join-btn बटन नहीं मिला: बटन का href "https://t.me/..." रखिए या उसे class="join-btn" दीजिए');
  }
  return w;
}

async function connect(c) {
  const checks = [];
  let me = null;
  try {
    me = await tg(c.botToken, 'getMe');
    c.botUsername = me.username;
    checks.push({ state: 'ok', label: 'बॉट', detail: '@' + me.username });
  } catch (e) {
    checks.push({ state: 'fail', label: 'बॉट', detail: /Unauthorized|Not Found/i.test(e.message) ? 'बॉट टोकन गलत है' : e.message });
  }
  if (me) {
    try {
      const m = await tg(c.botToken, 'getChatMember', { chat_id: c.channelId, user_id: me.id });
      const ok = m.status === 'administrator' && m.can_invite_users;
      checks.push({
        state: ok ? 'ok' : 'fail',
        label: 'चैनल एडमिन',
        detail: ok ? 'बॉट एडमिन है, इनवाइट लिंक बना सकता है'
          : m.status === 'administrator' ? 'चैनल में बॉट की "Invite users via link" परमिशन चालू कीजिए'
          : 'बॉट को चैनल में एडमिन बनाइए',
      });
    } catch (e) {
      checks.push({ state: 'fail', label: 'चैनल एडमिन', detail: /chat not found/i.test(e.message) ? 'चैनल नहीं मिला: Channel ID गलत है या बॉट चैनल में एडमिन नहीं है' : e.message });
    }
    try {
      await tg(c.botToken, 'setWebhook', {
        url: `${c.baseUrl}/api/telegram?c=${c.slug}`,
        allowed_updates: ['chat_member'],
        secret_token: c.webhookSecret,
        drop_pending_updates: true,
      });
      checks.push({ state: 'ok', label: 'जॉइन ट्रैकिंग (webhook)', detail: 'जुड़ गया' });
    } catch (e) {
      checks.push({ state: 'fail', label: 'जॉइन ट्रैकिंग (webhook)', detail: e.message });
    }
  }
  if (c.pixelId && c.capiToken) {
    try {
      const r = await fetch(`https://graph.facebook.com/${META_VERSION}/${c.pixelId}?fields=name&access_token=${encodeURIComponent(c.capiToken)}`);
      const j = await r.json();
      checks.push(j.error
        ? { state: 'warn', label: 'Meta पिक्सल', detail: 'Pixel ID या टोकन की जाँच नहीं हो पाई: ' + (j.error.message || '') }
        : { state: 'ok', label: 'Meta पिक्सल', detail: j.name || c.pixelId });
    } catch (e) {
      checks.push({ state: 'warn', label: 'Meta पिक्सल', detail: 'जाँच नहीं हो पाई: ' + e.message });
    }
  } else {
    checks.push({ state: 'warn', label: 'Meta पिक्सल', detail: 'Pixel ID या Conversions API टोकन नहीं डाला: Meta को Lead नहीं जाएगा' });
  }
  for (const w of htmlWarnings(c.html)) checks.push({ state: 'warn', label: 'HTML', detail: w });
  if (c.testEventCode) checks.push({ state: 'warn', label: 'Test code', detail: 'टेस्ट कोड डला है: टेस्ट के बाद इसे ख़ाली करके फिर Save कीजिए' });
  return checks;
}

async function act(req) {
  const b = req.body || {};
  switch (b.action) {
    case 'ping':
      return { ok: true, redis: await redis(['PING']) };

    case 'list': {
      const clients = await listClients();
      const out = [];
      for (const c of clients) {
        const days = await readDays(c.slug, lastDays(7));
        const week = summarize(days);
        const today = summarize(days.slice(-1));
        out.push({
          slug: c.slug, name: c.name, paused: !!c.paused, botUsername: c.botUsername || '',
          lastCheck: c.lastCheck || [], lastError: (await redis(['GET', `lasterror:${c.slug}`])) || '',
          testMode: !!c.testEventCode, clickEvent: c.clickEvent === undefined ? 'Contact' : c.clickEvent, ...urls(c), today, week,
        });
      }
      return { ok: true, clients: out, today: istDay() };
    }

    case 'get': {
      const c = await getClient(b.slug);
      if (!c) return { ok: false, error: 'क्लाइंट नहीं मिला' };
      return { ok: true, client: c, ...urls(c) };
    }

    case 'save': {
      const inC = b.client || {};
      const isNew = !inC.slug;
      const slug = isNew ? slugify(inC.newSlug || inC.name) : inC.slug;
      if (!slug) return { ok: false, error: 'क्लाइंट का नाम (या लिंक का नाम) अंग्रेज़ी अक्षरों में डालिए' };
      const existing = await getClient(slug);
      if (isNew && existing) return { ok: false, error: `"${slug}" नाम का क्लाइंट पहले से है, दूसरा नाम रखिए` };
      if (!isNew && !existing) return { ok: false, error: 'क्लाइंट नहीं मिला' };

      const botToken = String(inC.botToken || '').trim();
      const channelId = String(inC.channelId || '').trim();
      if (!botToken || !channelId) return { ok: false, error: 'बॉट टोकन और Channel ID ज़रूरी हैं' };
      const pixelId = String(inC.pixelId || '').replace(/\D/g, '');

      for (const other of await listClients()) {
        if (other.slug !== slug && other.botToken === botToken) {
          return { ok: false, error: `ये बॉट पहले से "${other.name}" में लगा है। हर क्लाइंट का बॉट अलग होना चाहिए` };
        }
      }

      const c = {
        ...(existing || {}),
        slug,
        name: String(inC.name || slug).trim(),
        botToken,
        channelId,
        fallbackLink: String(inC.fallbackLink || '').trim(),
        pixelId,
        capiToken: String(inC.capiToken || '').trim(),
        testEventCode: String(inC.testEventCode || '').trim(),
        eventName: String(inC.eventName || 'Lead').trim() || 'Lead',
        clickEvent: ['Contact', 'SubmitApplication', ''].includes(inC.clickEvent) ? inC.clickEvent : 'Contact',
        html: String(inC.html || ''),
        paused: !!inC.paused,
        baseUrl: baseUrlOf(req),
        webhookSecret: existing?.webhookSecret || randomKey(32),
        viewKey: existing?.viewKey || randomKey(16),
        createdAt: existing?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      if (b.newViewKey) c.viewKey = randomKey(16);
      const checks = await connect(c);
      c.lastCheck = checks;
      await saveClient(c);
      return { ok: true, slug, checks, ...urls(c) };
    }

    case 'recheck': {
      const c = await getClient(b.slug);
      if (!c) return { ok: false, error: 'क्लाइंट नहीं मिला' };
      c.baseUrl = baseUrlOf(req);
      c.lastCheck = await connect(c);
      await saveClient(c);
      return { ok: true, checks: c.lastCheck, ...urls(c) };
    }

    case 'delete': {
      const c = await getClient(b.slug);
      if (!c) return { ok: false, error: 'क्लाइंट नहीं मिला' };
      try { await tg(c.botToken, 'deleteWebhook', {}); } catch {}
      await deleteClient(c.slug);
      return { ok: true };
    }

    case 'spend': {
      const c = await getClient(b.slug);
      if (!c) return { ok: false, error: 'क्लाइंट नहीं मिला' };
      const day = /^\d{4}-\d{2}-\d{2}$/.test(b.day || '') ? b.day : istDay();
      const amt = Number(b.amount);
      if (b.amount === '' || b.amount == null) await redis(['DEL', `spend:${c.slug}:${day}`]);
      else if (!Number.isFinite(amt) || amt < 0) return { ok: false, error: 'ख़र्च सही नंबर में डालिए' };
      else await redis(['SET', `spend:${c.slug}:${day}`, String(amt)]);
      return { ok: true, day };
    }

    default:
      return { ok: false, error: 'unknown action' };
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(ADMIN_HTML);
  }
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  try {
    const action = (req.body || {}).action;
    if (action === 'status') return res.status(200).json({ ok: true, needsSetup: await needsSetup() });
    if (action === 'setup') {
      const pw = String((req.body || {}).password || '');
      if (pw.length < 8) return res.status(400).json({ ok: false, error: 'पासवर्ड कम से कम 8 अक्षर का रखिए' });
      if (!(await needsSetup())) return res.status(403).json({ ok: false, error: 'पासवर्ड पहले से बना हुआ है' });
      if (!(await setupAdmin(pw))) return res.status(403).json({ ok: false, error: 'पासवर्ड पहले से बना हुआ है' });
      return res.status(200).json({ ok: true });
    }
    if (!(await checkAdmin(req.headers['x-admin-key']))) return res.status(401).json({ ok: false, error: 'पासवर्ड गलत है' });
    return res.status(200).json(await act(req));
  } catch (e) {
    console.error('admin error:', e.message);
    return res.status(500).json({ ok: false, error: e.message });
  }
}
