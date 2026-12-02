// Shared helpers for the Between Sessions reminder server.
// The server keeps no database. Verified email addresses and phone numbers are proven with
// signed tokens that the app stores on the person's own device.
import crypto from 'node:crypto';

const env = k => (process.env[k] || '').trim();
export const DRY_RUN = env('DEV_DRY_RUN') === '1';

export const config = {
  secret: env('TOKEN_SECRET'),
  resendKey: env('RESEND_API_KEY'),
  emailFrom: env('EMAIL_FROM'),
  twilioSid: env('TWILIO_ACCOUNT_SID'),
  twilioToken: env('TWILIO_AUTH_TOKEN'),
  messagingService: env('TWILIO_MESSAGING_SERVICE_SID'),
  verifyService: env('TWILIO_VERIFY_SERVICE_SID'),
  allowedOrigin: env('ALLOWED_ORIGIN')
};
const SECRET = config.secret || (DRY_RUN ? 'dev-only-secret' : '');

export const emailReady = () => DRY_RUN || !!(SECRET && config.resendKey && config.emailFrom);
export const smsReady = () => DRY_RUN || !!(SECRET && config.twilioSid && config.twilioToken && config.messagingService && config.verifyService);

/* ---------- request and response ---------- */
export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export function handler(fn, { methods = ['POST'] } = {}) {
  return async (req, res) => {
    const origin = req.headers.origin;
    if (config.allowedOrigin && origin === config.allowedOrigin) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      res.setHeader('Access-Control-Allow-Methods', methods.join(', '));
    }
    res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
    try {
      if (!methods.includes(req.method)) throw new HttpError(405, 'This address only accepts ' + methods.join(' or ') + ' requests.');
      if (config.allowedOrigin && origin && origin !== config.allowedOrigin) throw new HttpError(403, 'Requests from this site are not allowed.');
      const body = req.method === 'POST' ? await readBody(req) : {};
      const out = await fn(body, req);
      sendJson(res, 200, out);
    } catch (err) {
      const status = err instanceof HttpError ? err.status : 500;
      if (status === 500) console.error('[between-sessions]', err);
      sendJson(res, status, { error: status === 500 ? 'Something went wrong on the server. Try again in a minute.' : err.message });
    }
  };
}
function sendJson(res, status, obj) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(obj));
}
async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return safeParse(req.body);
  let raw = '';
  for await (const chunk of req) { raw += chunk; if (raw.length > 100_000) throw new HttpError(413, 'That request is too large.'); }
  return safeParse(raw);
}
function safeParse(s) { try { return s ? JSON.parse(s) : {}; } catch { throw new HttpError(400, 'The request was not valid JSON.'); } }

/* ---------- rate limiting (per server instance) ---------- */
const buckets = new Map();
export function limit(key, max, windowMs, message = 'Too many tries. Wait a few minutes and try again.') {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) { buckets.set(key, { n: 1, reset: now + windowMs }); return; }
  b.n += 1;
  if (b.n > max) throw new HttpError(429, message);
  if (buckets.size > 5000) for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
}
export const ipOf = req => String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();

/* ---------- signed tokens ---------- */
const b64url = buf => Buffer.from(buf).toString('base64url');
const hmac = data => crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
export const codeHash = (who, code) => hmac(`code:${who}:${code}`);
export function sign(payload) {
  const body = b64url(JSON.stringify(payload));
  return `${body}.${hmac(body)}`;
}
export function readToken(token, type) {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const expected = hmac(body);
  if (!sig || sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const p = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (p.t !== type || !p.exp || p.exp < Date.now()) return null;
    return p;
  } catch { return null; }
}
export const same = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
export const sixDigits = () => String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');

/* ---------- input checks ---------- */
export function cleanEmail(v) {
  const e = String(v || '').trim().toLowerCase();
  if (e.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) throw new HttpError(400, 'That email address doesn\'t look right. Check it and try again.');
  return e;
}
export function cleanPhone(v) {
  const p = String(v || '').replace(/[\s().-]/g, '');
  if (!/^\+[1-9]\d{7,14}$/.test(p)) throw new HttpError(400, 'Enter the phone number with its country code, like +1 555 123 4567.');
  return p;
}
export function needToken(token, type) {
  const p = readToken(token, type);
  if (!p) throw new HttpError(401, type === 'phone' ? 'Your phone number needs to be confirmed again.' : 'Your email address needs to be confirmed again.');
  return p;
}
export const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- Resend (email) ---------- */
export async function sendEmail({ to, subject, text, html }) {
  if (!emailReady()) throw new HttpError(503, 'Email isn\'t set up on this server yet.');
  if (DRY_RUN) { console.log(`\n[dry run] EMAIL to ${to}\nSubject: ${subject}\n${text}\n`); return { id: 'dry_' + sixDigits() }; }
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.resendKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: config.emailFrom, to: [to], subject, text, html: html || emailHtml(subject, text) })
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) { console.error('[resend]', r.status, data); throw new HttpError(502, 'The email service didn\'t accept the message. Try again later.'); }
  return data;
}
export function emailHtml(title, text) {
  const paras = String(text).split(/\n{2,}/).map(p => `<p style="margin:0 0 14px">${escapeHtml(p).replace(/\n/g, '<br>')}</p>`).join('');
  return `<!doctype html><html><body style="margin:0;background:#f3f1ec;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#24342d">
<div style="max-width:520px;margin:0 auto;padding:28px 18px">
<div style="background:#ffffff;border-radius:20px;padding:26px 22px">
<p style="margin:0 0 6px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#6b7d74;font-weight:700">Between Sessions</p>
<h1 style="margin:0 0 16px;font-size:22px;line-height:1.25;color:#24342d">${escapeHtml(title)}</h1>
<div style="font-size:15px;line-height:1.55">${paras}</div>
</div>
<p style="font-size:12px;color:#6b7d74;line-height:1.5;margin:14px 6px 0">You're getting this because you asked for it in the Between Sessions app. If you're thinking about suicide or feel unsafe, call or text 988 in the US, or call your local emergency number.</p>
</div></body></html>`;
}

/* ---------- Twilio (texts) ---------- */
async function twilio(url, params, method = 'POST') {
  const auth = Buffer.from(`${config.twilioSid}:${config.twilioToken}`).toString('base64');
  const r = await fetch(url, {
    method,
    headers: { Authorization: `Basic ${auth}`, ...(params ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}) },
    body: params ? new URLSearchParams(params) : undefined
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    console.error('[twilio]', r.status, data);
    const e = new HttpError(r.status === 429 ? 429 : 502, r.status === 429 ? 'Too many tries. Wait a few minutes and try again.' : 'The text service didn\'t accept the request. Try again later.');
    e.twilioCode = data.code;
    throw e;
  }
  return data;
}
const API = () => `https://api.twilio.com/2010-04-01/Accounts/${config.twilioSid}`;
const VERIFY = () => `https://verify.twilio.com/v2/Services/${config.verifyService}`;

export async function startPhoneCheck(phone) {
  if (!smsReady()) throw new HttpError(503, 'Texts aren\'t set up on this server yet.');
  if (DRY_RUN) { console.log(`\n[dry run] VERIFY CODE to ${phone}: use 123456\n`); return; }
  await twilio(`${VERIFY()}/Verifications`, { To: phone, Channel: 'sms' });
}
export async function checkPhoneCode(phone, code) {
  if (!smsReady()) throw new HttpError(503, 'Texts aren\'t set up on this server yet.');
  if (DRY_RUN) return code === '123456';
  try {
    const r = await twilio(`${VERIFY()}/VerificationCheck`, { To: phone, Code: code });
    return r.status === 'approved';
  } catch (e) {
    if (e.twilioCode === 20404) throw new HttpError(410, 'That code expired. Send a new one.');
    throw e;
  }
}
export async function sendText(to, body, sendAt) {
  if (!smsReady()) throw new HttpError(503, 'Texts aren\'t set up on this server yet.');
  if (DRY_RUN) { console.log(`[dry run] TEXT to ${to}${sendAt ? ' at ' + sendAt : ' now'}: ${body}`); return { sid: 'SMdry' + crypto.randomBytes(8).toString('hex'), status: sendAt ? 'scheduled' : 'queued' }; }
  const params = { To: to, Body: body, MessagingServiceSid: config.messagingService };
  if (sendAt) Object.assign(params, { ScheduleType: 'fixed', SendAt: sendAt });
  return twilio(`${API()}/Messages.json`, params);
}
export async function cancelText(sid, phone) {
  if (!/^SM[0-9a-zA-Z]{8,40}$/.test(sid)) return false;
  if (DRY_RUN) { console.log(`[dry run] CANCEL ${sid}`); return true; }
  const m = await twilio(`${API()}/Messages/${sid}.json`, null, 'GET').catch(() => null);
  if (!m || m.to !== phone || m.status !== 'scheduled') return false;     // only cancel this person's own pending texts
  await twilio(`${API()}/Messages/${sid}.json`, { Status: 'canceled' });
  return true;
}
