import { handler, emailReady, smsReady, DRY_RUN } from './_lib.js';

// The app calls this to find out whether email and texts are available here.
export default handler(async () => ({ ok: true, email: emailReady(), sms: smsReady(), practice: DRY_RUN }), { methods: ['GET'] });
