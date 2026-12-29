import crypto from 'node:crypto';
import net from 'node:net';
import tls from 'node:tls';

// ---- Redis ----
// Do tarah ka Redis chalta hai:
// 1) Upstash (REST)  -> UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN (ya KV_REST_API_*)
// 2) Koi bhi normal Redis (jaise Vercel Storage ka "Redis") -> REDIS_URL (redis://... ya rediss://...)
const REST_URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const REST_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const TCP_URL = process.env.REDIS_URL || process.env.KV_URL;

export function redisMode() {
  if (REST_URL && REST_TOKEN) return 'upstash-rest';
  if (TCP_URL) return 'redis-url';
  return 'missing';
}

export async function redis(command) {
  const mode = redisMode();
  if (mode === 'upstash-rest') {
    const r = await fetch(REST_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${REST_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(command),
    });
    const j = await r.json();
    if (j.error) throw new Error('Redis: ' + j.error);
    return j.result;
  }
  if (mode === 'redis-url') return tcpCommand(command.map(String));
  throw new Error('Redis env vars missing (Vercel Storage me Redis connect karke Redeploy kijiye)');
}

// ---- Chhota Redis client (bina kisi extra package ke) ----
let client = null; // { sock, buf, queue }

function encode(args) {
  let out = `*${args.length}\r\n`;
  for (const a of args) out += `$${Buffer.byteLength(a)}\r\n${a}\r\n`;
  return out;
}

// RESP reply padhna. Poora reply na ho to null.
function parse(buf, i) {
  if (i >= buf.length) return null;
  const type = String.fromCharCode(buf[i]);
  const eol = buf.indexOf('\r\n', i);
  if (eol === -1) return null;
  const line = buf.toString('utf8', i + 1, eol);
  const next = eol + 2;
  if (type === '+') return { value: line, next };
  if (type === '-') return { value: new Error('Redis: ' + line), next };
  if (type === ':') return { value: Number(line), next };
  if (type === '$') {
    const len = Number(line);
    if (len === -1) return { value: null, next };
    if (buf.length < next + len + 2) return null;
    return { value: buf.toString('utf8', next, next + len), next: next + len + 2 };
  }
  if (type === '*') {
    const n = Number(line);
    if (n === -1) return { value: null, next };
    const arr = [];
    let p = next;
    for (let k = 0; k < n; k++) {
      const r = parse(buf, p);
      if (!r) return null;
      arr.push(r.value);
      p = r.next;
    }
    return { value: arr, next: p };
  }
  throw new Error('Redis: unknown reply ' + type);
}

function getClient() {
  if (client) return client;
  const u = new URL(TCP_URL);
  const secure = u.protocol === 'rediss:';
  const port = Number(u.port || 6379);
  const sock = secure
    ? tls.connect({ host: u.hostname, port, servername: u.hostname })
    : net.connect({ host: u.hostname, port });
  sock.setNoDelay(true);
  const c = { sock, buf: Buffer.alloc(0), queue: [] };

  const fail = (err) => {
    if (client === c) client = null;
    while (c.queue.length) c.queue.shift().reject(err);
    sock.destroy();
  };
  sock.on('data', (chunk) => {
    c.buf = Buffer.concat([c.buf, chunk]);
    try {
      let r;
      while (c.queue.length && (r = parse(c.buf, 0))) {
        c.buf = c.buf.subarray(r.next);
        const job = c.queue.shift();
        clearTimeout(job.timer);
        r.value instanceof Error ? job.reject(r.value) : job.resolve(r.value);
      }
    } catch (e) { fail(e); }
  });
  sock.on('error', (e) => fail(new Error('Redis connection: ' + e.message)));
  sock.on('close', () => fail(new Error('Redis connection closed')));

  client = c;
  // Login aur database chunna (agar URL me ho)
  const pass = decodeURIComponent(u.password || '');
  const user = decodeURIComponent(u.username || '');
  if (pass) send(c, user ? ['AUTH', user, pass] : ['AUTH', pass]).catch(() => {});
  const db = u.pathname.replace('/', '');
  if (db && db !== '0') send(c, ['SELECT', db]).catch(() => {});
  return c;
}

function send(c, args) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('Redis timeout'));
      if (client === c) client = null;
      c.sock.destroy();
    }, 5000);
    c.queue.push({ resolve, reject, timer });
    c.sock.write(encode(args));
  });
}

async function tcpCommand(args) {
  return send(getClient(), args);
}

// ---- Telegram Bot API (हर क्लाइंट का अपना बॉट टोकन) ----
export async function tg(token, method, params) {
  const r = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params || {}),
  });
  const j = await r.json();
  if (!j.ok) throw new Error(`Telegram ${method}: ${j.description}`);
  return j.result;
}

// ---- Meta Conversions API (हर क्लाइंट का अपना पिक्सल और टोकन) ----
export const META_VERSION = process.env.META_API_VERSION || 'v25.0';

export async function sendMetaEvent(pixelId, token, event, testCode) {
  const body = { data: [event] };
  if (testCode) body.test_event_code = testCode;
  const r = await fetch(
    `https://graph.facebook.com/${META_VERSION}/${pixelId}/events?access_token=${encodeURIComponent(token)}`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
  );
  const j = await r.json();
  if (j.error) throw new Error('Meta CAPI: ' + (j.error.message || JSON.stringify(j.error)));
  return j;
}

export const sha256 = (s) => crypto.createHash('sha256').update(String(s).trim().toLowerCase()).digest('hex');

export function istDay(ms = Date.now()) {
  return new Date(ms + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
}

export function cleanCampaign(v) {
  return String(v || 'direct').replace(/[^\w\-. ]/g, '').slice(0, 32) || 'direct';
}

export function randomKey(n = 20) {
  return crypto.randomBytes(n).toString('base64url').slice(0, n);
}

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function baseUrlOf(req) {
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const proto = req.headers['x-forwarded-proto'] || 'https';
  return `${proto}://${host}`;
}
