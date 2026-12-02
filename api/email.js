import { handler, limit, needToken, sendEmail, HttpError } from './_lib.js';

const KINDS = {
  session: 'Your next session is saved',
  summary: 'Your session summary',
  test: 'Test email from Between Sessions'
};

// Sends an email the person asked for, only ever to their own confirmed address.
export default handler(async body => {
  const { email } = needToken(body.emailToken, 'email');
  const subject = KINDS[body.kind];
  if (!subject) throw new HttpError(400, 'Unknown email type.');
  limit('email:' + email, 12, 60 * 60_000, 'You\'ve sent several emails this hour. Try again later.');
  const text = String(body.text || '').trim().slice(0, 20_000);
  if (!text) throw new HttpError(400, 'There was nothing to send.');
  await sendEmail({ to: email, subject: body.kind === 'session' && body.title ? String(body.title).slice(0, 120) : subject, text });
  return { ok: true };
});
