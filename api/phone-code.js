import { handler, limit, ipOf, cleanPhone, startPhoneCheck, HttpError } from './_lib.js';

// Step 1 of confirming a phone number: Twilio Verify texts a code. Requires the person's consent.
export default handler(async (body, req) => {
  if (body.consent !== true) throw new HttpError(400, 'Tick the box to agree to reminder texts first.');
  const phone = cleanPhone(body.phone);
  limit('phone-code:ip:' + ipOf(req), 6, 15 * 60_000);
  limit('phone-code:to:' + phone, 3, 15 * 60_000, 'We already sent a few codes to that number. Wait 15 minutes and try again.');
  await startPhoneCheck(phone);
  return { ok: true, phone };
});
