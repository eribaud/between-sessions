import { handler, limit, ipOf, cleanEmail, sixDigits, codeHash, sign, sendEmail } from './_lib.js';

const MINUTES = 20;

// Step 1 of confirming an email address: send a 6-digit code.
// The code itself is never stored. The app gets back a signed token holding a hash of it.
export default handler(async (body, req) => {
  const email = cleanEmail(body.email);
  limit('email-code:ip:' + ipOf(req), 8, 15 * 60_000);
  limit('email-code:to:' + email, 3, 15 * 60_000, 'We already sent a few codes to that address. Check your inbox and spam folder, or wait 15 minutes.');
  const code = sixDigits();
  await sendEmail({
    to: email,
    subject: `Your Between Sessions code is ${code}`,
    text: `Your confirmation code is ${code}\n\nType it into the app to confirm this email address. The code works for ${MINUTES} minutes.\n\nIf you didn't ask for this, you can ignore this email.`
  });
  return { token: sign({ t: 'emailcode', email, h: codeHash(email, code), exp: Date.now() + MINUTES * 60_000 }), minutes: MINUTES };
});
