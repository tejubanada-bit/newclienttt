// क्लाइंट का डैशबोर्ड: /d/<client>?k=<view key>
// ?format=json&range=1|7|30 पर डेटा देता है, नहीं तो पेज।
import { esc } from '../lib/util.js';
import { getClient, lastDays, readDays, summarize } from '../lib/store.js';
import { DASH_HTML } from '../lib/dash-html.js';
import { checkAdmin } from '../lib/auth.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const q = req.query || {};
  const c = await getClient(String(q.slug || '')).catch(() => null);
  const key = String(q.k || '');
  const allowed = !!(c && key && (key === c.viewKey || (await checkAdmin(key).catch(() => false))));
  if (!allowed) {
    if (q.format === 'json') return res.status(401).json({ ok: false, error: 'लिंक गलत है' });
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(401).send('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dashboard</title><p style="font-family:sans-serif;padding:40px">ये डैशबोर्ड लिंक गलत है या बदल गया है।</p>');
  }

  if (q.format !== 'json') {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(DASH_HTML.split('__CLIENT_NAME__').join(esc(c.name)));
  }

  const range = [1, 7, 30].includes(Number(q.range)) ? Number(q.range) : 7;
  const chartLen = range === 30 ? 30 : 7;
  const days = await readDays(c.slug, lastDays(chartLen));
  const totals = summarize(days.slice(-range));
  return res.status(200).json({
    ok: true,
    name: c.name,
    range,
    totals,
    chart: days.map((d) => ({ day: d.day, clicks: d.clicks, joins: d.joins })),
    updatedAt: new Date().toISOString(),
  });
}
