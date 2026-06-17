# Hotel Smart Room Service

QR-code based room service system. Guest scans the QR code in their room,
opens a page on their phone, and can send room service requests or place
food orders — no login, no app install.

## Stack

- Frontend: React + Vite + TypeScript + Tailwind
- Backend: Google Apps Script (`apps-script/Code.gs`)
- Database: Google Sheets (`Menu` and `Orders` tabs)
- WhatsApp notifications: not wired up yet (see "What's not done" below)

## 1. Set up the Google Sheet

Create a new Google Sheet with two tabs, named exactly:

**Menu**

| Category | Item Name | Price | Image URL | Available |
|----------|-----------|-------|-----------|-----------|
| Food     | Biryani   | 180   | https://... | YES |
| Drinks   | Cold Drink| 60    | https://... | YES |

**Orders** (leave the header row only, this fills in automatically)

| Room | Type | Items | Total | Time | Status |
|------|------|-------|-------|------|--------|

## 2. Deploy the Apps Script backend

1. In the Sheet, open **Extensions > Apps Script**.
2. Delete any boilerplate code, paste in the full contents of `apps-script/Code.gs`.
3. Click **Deploy > New deployment**.
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Copy the deployment URL (ends in `/exec`).
5. Whenever you edit the script later, you must **create a new deployment
   version** (Deploy > Manage deployments > Edit > New version) for changes
   to take effect on the same URL.

## 3. Configure the frontend

Copy `.env.example` to `.env` (or edit the existing `.env`) and set:

```
VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/XXXXXXXX/exec
```

Then run:

```
npm install
npm run dev
```

## 4. Generate QR codes per room

Once deployed (e.g. to Netlify), each room's QR code just points to:

```
https://your-deployed-site.com/?room=101
https://your-deployed-site.com/?room=102
```

Generate these from any free QR code site and print one per room.

## What's working

- Room Services section: quantity steppers for 8 default items, special
  request text box, sends to the `Orders` sheet on submit.
- Food Menu section: loads live from the `Menu` sheet, shows images/price/
  quantity, running total in a sticky bar, places order to the `Orders` sheet.
- Room number is read from the `?room=` URL param automatically.
- Menu changes in the Sheet (price, new items, Available = NO) reflect on
  next page load — no redeploy needed.
- WhatsApp notifications: `Code.gs` calls a local Baileys bot (see the
  separate `baileys-bot/` folder) whenever an order is submitted, which
  sends a formatted WhatsApp message to your staff number.

## WhatsApp bot setup

The WhatsApp bot is a separate Node.js project (`baileys-bot/`) that runs
on your own PC and needs to stay running 24/7 — see `baileys-bot/README.md`
for full setup (install, link WhatsApp via QR code, expose it with ngrok,
then point `BOT_URL` / `BOT_AUTH_TOKEN` in `apps-script/Code.gs` at it).

If the bot or your PC goes offline, orders still save to the `Orders`
sheet correctly — they just won't trigger a WhatsApp message until the
bot is back up. Staff can always fall back to checking the sheet
directly, or set up Sheets' built-in notification rules (Tools >
Notification settings) as a backup.

## Notes

- No Supabase usage — the original scaffold had Supabase env vars from
  Bolt.new's default template; they're untouched in `.env` but unused,
  since this app uses Google Sheets as the database per your spec.
- Images that fail to load show a neutral placeholder icon instead of a
  broken image icon.
