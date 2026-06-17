# Hotel WhatsApp Notification Bot

Sends a WhatsApp message to your staff number whenever a guest places a
room service or food order, by calling a small local HTTP endpoint from
Google Apps Script.

This must run on a PC that stays on 24/7 — if it's off, orders still
save to the Google Sheet, but no WhatsApp message goes out until it's
running again.

## 1. Configure

Open `index.js` and edit these two lines near the top:

```js
const STAFF_NUMBER = '91XXXXXXXXXX'; // country code + number, no + or spaces
const AUTH_TOKEN = 'change-this-to-a-random-string'; // make this random
```

`AUTH_TOKEN` is just a shared password between this bot and your Apps
Script code, so random people can't send messages through your bot.
Pick anything — e.g. a long random string.

## 2. Install and run

```
npm install
node index.js
```

A QR code will print in the terminal. Open WhatsApp on your phone:
**Settings > Linked Devices > Link a Device**, and scan it.

Once connected, you'll see "✅ WhatsApp connected." Leave this terminal
running.

Your login session is saved in the `auth_session` folder, so you don't
need to re-scan every time you restart the script — only if you stay
disconnected for a long time or explicitly log out.

## 3. Expose it to the internet with ngrok

Apps Script runs on Google's servers, so it can't reach `localhost` on
your PC — it needs a real public URL. In a **second terminal**, with the
bot still running in the first one:

```
ngrok http 3000
```

Copy the `https://....ngrok-free.app` URL it prints.

**Recommended:** reserve a static ngrok domain (free tier includes one)
from your ngrok dashboard under Domains, so the URL doesn't change every
restart:

```
ngrok http --url=your-chosen-name.ngrok-free.app 3000
```

## 4. Connect it to Apps Script

In `apps-script/Code.gs`, set:

```js
const BOT_URL = 'https://your-chosen-name.ngrok-free.app/send';
const BOT_AUTH_TOKEN = 'change-this-to-a-random-string'; // same as AUTH_TOKEN above
```

Then in the Apps Script editor: **Deploy > Manage deployments > Edit >
New version** so the change goes live.

## 5. Test it

With the bot, ngrok tunnel, and Apps Script all set up, place a test
order from the guest page. You should see a WhatsApp message arrive on
the staff number within a couple seconds.

## Keeping it running

- Don't let your PC go to sleep — turn off sleep/hibernate in power
  settings while this is meant to be live.
- If the bot crashes or the PC restarts, you'll need to run
  `node index.js` again (and `ngrok http ...` again, unless you're using
  a static domain and have ngrok set to auto-reconnect).
- For convenience later, this can be set up as a background service
  (e.g. using `pm2` on Windows/Mac/Linux) so it restarts automatically —
  ask if you want help with that once the basic version is working.

## Troubleshooting

- **"WhatsApp is not connected yet" error**: the bot hasn't finished
  linking, or it disconnected. Check the terminal for a new QR code or
  reconnect message.
- **Apps Script gets no error but no WhatsApp message arrives**: check
  that `BOT_URL` in `Code.gs` exactly matches your current ngrok URL
  (including `/send` at the end), and that you created a new deployment
  version after editing `Code.gs`.
- **ngrok URL stops working**: free-tier ngrok URLs expire when you
  close the tunnel; either keep the terminal open, or set up a static
  domain as described above.
