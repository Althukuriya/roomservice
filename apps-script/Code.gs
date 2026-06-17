/**
 * HOTEL SMART ROOM SERVICE — Apps Script Backend
 * ------------------------------------------------
 * SETUP:
 * 1. Create a Google Sheet with two tabs named exactly: "Menu" and "Orders"
 *
 *    Menu tab — row 1 headers:
 *      Category | Item Name | Price | Image URL | Available
 *
 *    Orders tab — row 1 headers:
 *      Room | Type | Items | Total | Time | Status
 *
 * 2. Open Extensions > Apps Script, paste this whole file in, save.
 * 3. Click Deploy > New deployment.
 *    - Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Copy the deployment URL, set it as VITE_APPS_SCRIPT_URL in the
 *    frontend's .env file.
 * 5. Set BOT_URL and BOT_AUTH_TOKEN below to match your running
 *    Baileys bot + ngrok tunnel (see baileys-bot/README.md).
 * 6. Whenever you EDIT this script, you must create a NEW deployment
 *    version (Deploy > Manage deployments > Edit > New version) for
 *    changes to go live on the same URL.
 */

const SHEET_NAME_MENU = 'Menu';
const SHEET_NAME_ORDERS = 'Orders';

// WhatsApp bot config — set these after starting your Baileys bot + ngrok tunnel.
// BOT_URL example: 'https://your-hotel-bot.ngrok-free.app/send'
// BOT_AUTH_TOKEN must match the AUTH_TOKEN set in the bot's index.js
const BOT_URL = 'https://your-hotel-bot.ngrok-free.app/send';
const BOT_AUTH_TOKEN = 'change-this-to-a-random-string';

function doGet(e) {
  const action = e.parameter.action;

  if (action === 'getMenu') {
    return jsonResponse(getMenu());
  }

  return jsonResponse({ success: false, error: 'Unknown action' });
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);

    if (body.action === 'submitOrder') {
      return jsonResponse(submitOrder(body));
    }

    return jsonResponse({ success: false, error: 'Unknown action' });
  } catch (err) {
    return jsonResponse({ success: false, error: String(err) });
  }
}

function getMenu() {
  const sheet = getSheet(SHEET_NAME_MENU);
  const rows = sheet.getDataRange().getValues();

  // rows[0] is the header row
  const menu = rows.slice(1)
    .filter(function (row) { return row[1]; }) // skip blank rows (no item name)
    .map(function (row) {
      return {
        category: String(row[0] || 'Other'),
        name: String(row[1]),
        price: Number(row[2]) || 0,
        imageUrl: String(row[3] || ''),
        available: String(row[4]).trim().toUpperCase() === 'YES',
      };
    });

  return { success: true, menu: menu };
}

function submitOrder(body) {
  const room = String(body.room || 'Unknown');
  const type = String(body.type || 'Service');
  const items = String(body.items || '');
  const total = String(body.total || '—');
  const notes = String(body.notes || '');
  const time = formatTime(new Date());

  const sheet = getSheet(SHEET_NAME_ORDERS);

  const itemsCell = notes ? items + ' | Special: ' + notes : items;

  sheet.appendRow([room, type, itemsCell, total, time, 'Pending']);

  const message = buildWhatsAppMessage(room, type, items, total, notes, time);
  sendWhatsAppNotification(message);

  return { success: true };
}

function buildWhatsAppMessage(room, type, items, total, notes, time) {
  if (type === 'Food') {
    let msg = '🍽️ FOOD ORDER - Room ' + room + '\n';
    msg += items.split(', ').join('\n');
    msg += '\n─────────────────\n';
    msg += '💰 Total Bill: ' + total + '\n';
    msg += '⏰ ' + time;
    return msg;
  }

  let msg = '🏨 ROOM REQUEST - Room ' + room + '\n';
  msg += items.split(', ').join('\n');
  if (notes) {
    msg += '\n📝 Special: ' + notes;
  }
  msg += '\n⏰ ' + time;
  return msg;
}

function sendWhatsAppNotification(message) {
  // Failures here are logged but never thrown — a down/offline bot
  // should not block the order from being saved to the Sheet.
  try {
    const response = UrlFetchApp.fetch(BOT_URL, {
      method: 'post',
      contentType: 'application/json',
      headers: {
        Authorization: 'Bearer ' + BOT_AUTH_TOKEN,
      },
      payload: JSON.stringify({ message: message }),
      muteHttpExceptions: true,
    });

    const result = JSON.parse(response.getContentText());

    if (!result.success) {
      console.error('WhatsApp notification failed: ' + result.error);
    }
  } catch (err) {
    console.error('WhatsApp notification request failed: ' + String(err));
  }
}

function getSheet(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(name);

  if (!sheet) {
    throw new Error('Sheet "' + name + '" not found. Create a tab named exactly "' + name + '".');
  }

  return sheet;
}

function formatTime(date) {
  return Utilities.formatDate(date, Session.getScriptTimeZone() || 'Asia/Kolkata', 'h:mm a');
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
