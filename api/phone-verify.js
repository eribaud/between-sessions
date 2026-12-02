import { handler, limit, ipOf, cleanPhone, checkPhoneCode, sendText, sign, HttpError } from './_lib.js';

// Step 2 of confirming a phone number: check the code and send a welcome text.
export default handler(async (body, req) => {
  const phone = cleanPhone(body.phone);
  limit('phone-verify:ip:' + ipOf(req), 20, 15 * 60_000);
  limit('phone-verify:to:' + phone, 6, 15 * 60_000, 'Too many wrong codes. Wait 15 minutes, then send a new code.');
  const code = String(body.code || '').replace(/\D/g, '');
  if (code.length < 4 || code.length > 10) throw new HttpError(400, 'Enter the code from the text message.');
  if (!(await checkPhoneCode(phone, code))) throw new HttpError(400, 'That code didn\'t match. Check the latest text and try again.');
  await sendText(phone, 'Between Sessions: your number is confirmed. You\'ll only get the reminders you choose in the app. Reply STOP to stop, HELP for help.');
  return { phoneToken: sign({ t: 'phone', phone, exp: Date.now() + 365 * 86_400_000 }), phone };
});
