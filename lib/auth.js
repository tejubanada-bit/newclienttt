// एडमिन पासवर्ड।
// Vercel में ADMIN_KEY डला हो तो वही चलता है।
// नहीं डला हो तो पहली बार /admin खोलने पर पासवर्ड बनाया जाता है और Redis में (hash करके) रखा जाता है।
import crypto from 'node:crypto';
import { redis } from './util.js';

const KEY = 'admin:pass';

function hash(pw, salt) {
  return crypto.scryptSync(String(pw), salt, 32).toString('hex');
}

export async function needsSetup() {
  if (process.env.ADMIN_KEY) return false;
  return !(await redis(['GET', KEY]));
}

export async function checkAdmin(pw) {
  if (!pw) return false;
  const envKey = process.env.ADMIN_KEY;
  if (envKey) {
    const a = Buffer.from(String(pw)), b = Buffer.from(envKey);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  const stored = await redis(['GET', KEY]);
  if (!stored) return false;
  const [salt, h] = String(stored).split(':');
  const a = Buffer.from(hash(pw, salt), 'hex'), b = Buffer.from(h, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// सिर्फ़ तब चलता है जब अभी कोई पासवर्ड नहीं है (SET NX: दो लोग एक साथ नहीं बना सकते)
export async function setupAdmin(pw) {
  if (process.env.ADMIN_KEY) return false;
  const salt = crypto.randomBytes(16).toString('hex');
  const r = await redis(['SET', KEY, `${salt}:${hash(pw, salt)}`, 'NX']);
  return r === 'OK';
}
