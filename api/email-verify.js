import { handler, limit, ipOf, readToken, codeHash, same, sign, sendEmail, HttpError } from './_lib.js';

// Step 2 of confirming an email address: check the code, then send a confirmation email.
export default handler(async (body, req) => {
  limit('email-verify:ip:' + ipOf(req), 20, 15 * 60_000);
  const p = readToken(body.token, 'emailcode');
  if (!p) throw new HttpError(410, 'That code expired. Send a new one.');
  limit('email-verify:token:' + body.token.slice(-24), 5, 20 * 60_000, 'Too many wrong codes. Send a new code and try again.');
  const code = String(body.code || '').replace(/\D/g, '');
  if (code.length !== 6) throw new HttpError(400, 'The code has 6 digits.');
  if (!same(codeHash(p.email, code), p.h)) throw new HttpError(400, 'That code didn\'t match. Check the latest email and try again.');
  await sendEmail({
    to: p.email,
    subject: 'Your email is confirmed',
    text: 'Your email address is confirmed for Between Sessions.\n\nYou\'ll get emails here only when you ask for them in the app, like confirmations of your reminders and session dates, or a copy of your session summary.\n\nYou can turn these off any time under Reminders in the app.'
  });
  return { emailToken: sign({ t: 'email', email: p.email, exp: Date.now() + 365 * 86_400_000 }), email: p.email };
});
