/**
 * HOTEL WHATSAPP NOTIFICATION BOT
 * --------------------------------
 * Logs into WhatsApp (scan the QR code shown in this terminal once),
 * then exposes a local HTTP endpoint that Google Apps Script calls
 * whenever a guest places an order, sending a WhatsApp message to
 * the staff number configured below.
 *
 * SETUP:
 * 1. npm install
 * 2. Edit STAFF_NUMBER and AUTH_TOKEN below
 * 3. node index.js
 * 4. Scan the QR code that appears with WhatsApp > Linked Devices > Link a Device
 * 5. Leave this running. It must stay running for notifications to send.
 *
 * This script must keep running on this PC 24/7 for orders to trigger
 * WhatsApp messages. If it's stopped, orders still save to the Google
 * Sheet, they just won't trigger a WhatsApp message until this is
 * running again.
 */

const express = require('express');
const qrcode = require('qrcode-terminal');
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
} = require('baileys');

// ---- CONFIG ----------------------------------------------------------

// Staff WhatsApp number to receive order notifications.
// Format: country code + number, NO + sign, NO spaces, NO dashes.
// Example for India: '91XXXXXXXXXX'
const STAFF_NUMBER = '918088396708';

// A shared secret so random people on your network/internet can't send
// fake notifications through this bot. Set this to anything random.
// You'll put the same value in Apps Script later.
const AUTH_TOKEN = 'change-this-to-a-random-string';

// Port the local HTTP server listens on.
const PORT = 3000;

// ------------------------------------------------------------------------

let sock = null;
let isReady = false;

async function startWhatsApp() {
  const { state, saveCreds } = await useMultiFileAuthState('./auth_session');

  sock = makeWASocket({
    auth: state,
    printQRInTerminal: false, // we handle QR display ourselves below
  });

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      console.log('\nScan this QR code with WhatsApp > Linked Devices > Link a Device:\n');
      qrcode.generate(qr, { small: true });
    }

    if (connection === 'open') {
      isReady = true;
      console.log('\n✅ WhatsApp connected. Bot is ready to send notifications.\n');
    }

    if (connection === 'close') {
      isReady = false;
      const statusCode = lastDisconnect?.error?.output?.statusCode;
      const loggedOut = statusCode === DisconnectReason.loggedOut;

      if (loggedOut) {
        console.log('\n❌ Logged out from WhatsApp. Delete the auth_session folder and restart to re-link.\n');
      } else {
        console.log('\n⚠️ Connection lost, reconnecting...\n');
        startWhatsApp();
      }
    }
  });

  sock.ev.on('creds.update', saveCreds);
}

async function sendWhatsAppMessage(text) {
  if (!sock || !isReady) {
    throw new Error('WhatsApp is not connected yet.');
  }

  const jid = `${STAFF_NUMBER}@s.whatsapp.net`;
  await sock.sendMessage(jid, { text });
}

// ---- HTTP SERVER -------------------------------------------------------

const app = express();
app.use(express.json());

app.get('/status', (req, res) => {
  res.json({ connected: isReady });
});

app.post('/send', async (req, res) => {
  const token = req.headers['authorization'];

  if (token !== `Bearer ${AUTH_TOKEN}`) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }

  const { message } = req.body;

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ success: false, error: 'Missing "message" field' });
  }

  try {
    await sendWhatsAppMessage(message);
    res.json({ success: true });
  } catch (err) {
    console.error('Failed to send WhatsApp message:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`HTTP server listening on http://localhost:${PORT}`);
  console.log('Waiting for WhatsApp connection...');
});

startWhatsApp();
