import { handler, limit, needToken, readToken, sendText, cancelText, sendEmail, HttpError } from './_lib.js';

const MIN_AHEAD = 16 * 60_000;            // Twilio schedules texts at least 15 minutes out
const MAX_AHEAD = 34 * 86_400_000;        // and at most 35 days out
const MAX_NEW = 60, MAX_CANCEL = 80;

// Brings the person's scheduled reminder texts in line with their plan.
// The app sends the texts to cancel and the texts to schedule. Nothing is stored here.
export default handler(async body => {
  const { phone } = needToken(body.phoneToken, 'phone');
  limit('reminders:' + phone, 30, 60 * 60_000, 'Reminders were updated many times this hour. Try again later.');

  const cancel = Array.isArray(body.cancel) ? body.cancel.slice(0, MAX_CANCEL) : [];
  const schedule = Array.isArray(body.schedule) ? body.schedule.slice(0, MAX_NEW) : [];
  const now = Date.now();

  const canceled = [];
  for (const sid of cancel) {
    if (typeof sid !== 'string') continue;
    if (await cancelText(sid, phone).catch(() => false)) canceled.push(sid);
  }

  const scheduled = [], skipped = [];
  for (const m of schedule) {
    const at = Date.parse(m && m.sendAt);
    const text = String((m && m.body) || '').trim().slice(0, 300);
    if (!text || !Number.isFinite(at) || at < now + MIN_AHEAD || at > now + MAX_AHEAD) { skipped.push(m && m.key); continue; }
    const r = await sendText(phone, /reply stop/i.test(text) ? text : `${text} Reply STOP to stop.`, new Date(at).toISOString());
    scheduled.push({ key: m.key, sid: r.sid, sendAt: new Date(at).toISOString() });
  }

  // Optional confirmation email that lists what was just set up
  let emailed = false;
  const em = body.emailToken && readToken(body.emailToken, 'email');
  if (em && body.confirm && typeof body.confirm === 'object') {
    const lines = (Array.isArray(body.confirm.lines) ? body.confirm.lines : []).slice(0, 12).map(l => '• ' + String(l).slice(0, 140));
    await sendEmail({
      to: em.email,
      subject: 'Your reminder texts are set',
      text: `Here's what Between Sessions will text you at ${phone.replace(/\d(?=\d{4})/g, '•')}:\n\n${lines.join('\n') || '• No reminders are on right now.'}\n\nChange or stop these any time under Reminders in the app, or reply STOP to any text.`
    }).then(() => { emailed = true; }).catch(() => {});
  }
  if (!schedule.length && !cancel.length && !emailed) throw new HttpError(400, 'There was nothing to update.');
  return { scheduled, canceled, skipped: skipped.length, emailed };
});
