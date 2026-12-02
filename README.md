# Between Sessions

A behavioral activation tracker and therapy companion. Everything you track stays in your browser. Email confirmations and text reminders are optional and are sent by a small server in `api/`.

## What's here

| Path | What it is |
| --- | --- |
| `src/app.html` | The whole app: HTML, CSS and JavaScript in one file. This same file is published as the claude.ai artifact. |
| `build.js` | Wraps `src/app.html` into `public/index.html`, a full web page. |
| `api/` | The server: email codes, phone codes, scheduled texts and confirmation emails. No database. |
| `dev-server.js` | Runs the app and the server on your computer. |
| `.env.example` | The settings the server needs. Copy it to `.env`. |

## Try it on your computer (no accounts needed)

Practice mode doesn't send anything. Emails and texts print in the terminal instead, and the phone code is always `123456`.

```bash
npm run practice
```

Then open http://localhost:3000.

## Send real emails and texts

### 1. Email with Resend

1. Make an account at https://resend.com.
2. Add and verify a domain you own (Resend → Domains). Until you do, Resend only delivers to your own address.
3. Create an API key (Resend → API Keys).
4. In `.env`, set `RESEND_API_KEY` and `EMAIL_FROM`, for example `Between Sessions <hello@yourdomain.com>`.

### 2. Texts with Twilio

1. Make an account at https://console.twilio.com and buy a phone number that can send texts.
2. **US numbers must be registered before they can text.** For a 10-digit number this is A2P 10DLC registration (Messaging → Regulatory Compliance). A toll-free number needs toll-free verification instead. Approval can take days to weeks, and texts are blocked until then.
3. Create a Messaging Service (Messaging → Services) and add your number to it. Scheduled texts need a Messaging Service.
4. Create a Verify Service (Verify → Services). It sends the phone confirmation codes.
5. In `.env`, set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_MESSAGING_SERVICE_SID` and `TWILIO_VERIFY_SERVICE_SID`.

Twilio charges per text (around a cent each in the US) and per verification. A person with every reminder on gets about 1 to 3 texts a day.

### 3. The token secret

Set `TOKEN_SECRET` to a long random string:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

If it ever changes, everyone has to confirm their email and phone again.

### 4. Run with real sending

```bash
npm run dev
```

## Put it online with Vercel

1. Push this folder to a GitHub repository. `.env` is in `.gitignore`, so your keys stay off GitHub.
2. In Vercel, import the repository. `vercel.json` already sets the build command and output folder.
3. In Vercel → Project → Settings → Environment Variables, add every value from your `.env` except `DEV_DRY_RUN`.
4. Deploy. Your app and its `/api` server share one address.

## How reminders work

- Confirming an email or phone number gives the app a signed token, saved in the browser. The server checks that token before sending anything, and it only ever sends to that confirmed address or number.
- Texts are scheduled with Twilio up to two weeks ahead, between 15 minutes and 35 days out, which is Twilio's limit. When plans change, the app cancels texts that no longer fit and schedules new ones.
- Activity names are left out of texts unless the person turns that on, because texts show on lock screens.
- Example data never triggers texts.
- Twilio handles STOP and HELP replies automatically.
- Rate limits are kept in each server instance's memory. That's fine for a small app. For heavy traffic, move them to a shared store such as Upstash Redis.

## Safety and privacy

The app supports therapy and doesn't replace it. The crisis line is shown on every screen, and it isn't a crisis service. The privacy page in the app explains what goes to Resend and Twilio. Have a qualified person review the privacy page and terms before sharing the app widely.
