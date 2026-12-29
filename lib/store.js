// क्लाइंट की सेटिंग और गिनती Redis में रखी जाती है।
//   clients                 -> सारे क्लाइंट के slug (set)
//   client:<slug>           -> क्लाइंट की सेटिंग (JSON)
//   stats:<slug>:<दिन>      -> "<campaign>|clicks", "<campaign>|joins", "all|leaves", "other|joins"
//   spend:<slug>:<दिन>      -> उस दिन का ऐड ख़र्च (रुपये)
//   inv:<invite link>       -> उस लिंक पर क्लिक करने वाले की Meta जानकारी (7 दिन)
import { redis, istDay } from './util.js';

export async function getClient(slug) {
  if (!slug || !/^[a-z0-9-]{1,40}$/.test(slug)) return null;
  const raw = await redis(['GET', `client:${slug}`]);
  return raw ? JSON.parse(raw) : null;
}

export async function saveClient(c) {
  await redis(['SET', `client:${c.slug}`, JSON.stringify(c)]);
  await redis(['SADD', 'clients', c.slug]);
}

export async function deleteClient(slug) {
  await redis(['DEL', `client:${slug}`]);
  await redis(['SREM', 'clients', slug]);
}

export async function listClients() {
  const slugs = (await redis(['SMEMBERS', 'clients'])) || [];
  const out = [];
  for (const s of slugs.sort()) {
    const c = await getClient(s);
    if (c) out.push(c);
  }
  return out;
}

export function slugify(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

export function lastDays(n) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) out.push(istDay(Date.now() - i * 86400000));
  return out;
}

// हर दिन की गिनती पढ़ना
export async function readDays(slug, days) {
  const result = [];
  for (const day of days) {
    const flat = (await redis(['HGETALL', `stats:${slug}:${day}`])) || [];
    const spendRaw = await redis(['GET', `spend:${slug}:${day}`]);
    const d = { day, clicks: 0, joins: 0, leaves: 0, other: 0, clickEvents: 0, spend: spendRaw == null ? null : Number(spendRaw), campaigns: {} };
    for (let i = 0; i < flat.length; i += 2) {
      const [camp, kind] = String(flat[i]).split('|');
      const n = Number(flat[i + 1]) || 0;
      if (camp === 'all' && kind === 'leaves') { d.leaves += n; continue; }
      if (camp === 'other' && kind === 'joins') { d.other += n; continue; }
      if (camp === 'all' && kind === 'clickevents') { d.clickEvents += n; continue; }
      d.campaigns[camp] ??= { clicks: 0, joins: 0 };
      if (kind === 'clicks') { d.campaigns[camp].clicks += n; d.clicks += n; }
      if (kind === 'joins') { d.campaigns[camp].joins += n; d.joins += n; }
    }
    result.push(d);
  }
  return result;
}

export function summarize(days) {
  const t = { clicks: 0, joins: 0, leaves: 0, other: 0, clickEvents: 0, spend: 0, spendDays: 0 };
  const camps = {};
  for (const d of days) {
    t.clicks += d.clicks; t.clickEvents += d.clickEvents || 0; t.joins += d.joins; t.leaves += d.leaves; t.other += d.other;
    if (d.spend != null) { t.spend += d.spend; t.spendDays++; }
    for (const [name, v] of Object.entries(d.campaigns)) {
      camps[name] ??= { name, clicks: 0, joins: 0 };
      camps[name].clicks += v.clicks; camps[name].joins += v.joins;
    }
  }
  const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : null);
  return {
    clicks: t.clicks,
    joins: t.joins,
    leaves: t.leaves,
    other: t.other,
    clickEvents: t.clickEvents,
    spendRaw: t.spendDays ? t.spend : null,
    cpc: t.spendDays && t.clicks ? Math.round((t.spend / t.clicks) * 100) / 100 : null,
    cvr: pct(t.joins, t.clicks),
    spend: t.spendDays ? Math.round(t.spend * 100) / 100 : null,
    cpr: t.spendDays && t.joins ? Math.round((t.spend / t.joins) * 100) / 100 : null,
    campaigns: Object.values(camps)
      .map((c) => ({ ...c, cvr: pct(c.joins, c.clicks) }))
      .sort((a, b) => b.joins - a.joins || b.clicks - a.clicks),
  };
}
