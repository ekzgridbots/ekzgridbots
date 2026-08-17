# EKZ Grid Receptionist

$297/month 24/7 AI receptionist. Paste a **Google Business Profile** or **website URL**. The app reads the business, writes a Retell voice prompt, and sends post-call leads to HubSpot.

Locked stack (through 2026-09-05): **Retell + HubSpot + webhook**.

## What you get

- 24/7 coverage (not after-hours only)
- EN/ES with a hard Spanish lock
- One question per turn
- Lead fields: name, phone, email, service, urgency, reason, summary
- Honest AI greeting — never fakes a booking, SMS, or calendar hold

## Run

```bash
npm install
cp .env.example .env.local
npm test
npm run ingest -- https://nationsecurity.com
npm run dev
```

Open `http://localhost:3000`, paste a Maps or website URL, then watch leads on `/dashboard`.

Point Retell’s post-call webhook at `/api/webhook/retell`.

## Secrets

| Variable | Required for |
| --- | --- |
| `RETELL_API_KEY` | Creating the live voice agent |
| `HUBSPOT_ACCESS_TOKEN` | Contact upsert after each call |
| `RETELL_WEBHOOK_SECRET` | Signature check on inbound webhooks |
| `GOOGLE_PLACES_API_KEY` | Richer Google Business Profile lookup (optional) |
| `RESEND_API_KEY` + `OWNER_NOTIFY_EMAIL` | Owner email after a lead |

Without Retell/HubSpot keys the ingest still builds a paste-ready prompt from the site.

## Zapier

Connect Zapier MCP in Cursor (**Settings → Tools & MCP → Zapier**) if you want Gmail/Calendar/Sheets actions beside this desk. The voice path itself is Retell → this webhook → HubSpot.
