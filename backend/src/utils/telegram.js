const axios = require('axios');
const pool = require('../config/db');

let pollingActive = false;
let pollOffset = 0;
let cachedBotUsername = process.env.TELEGRAM_BOT_USERNAME || '';

function getToken() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token || token === 'your_telegram_bot_token') return '';
  return token.trim();
}

function getBotUsername() {
  return (process.env.TELEGRAM_BOT_USERNAME || cachedBotUsername || '').replace(/^@/, '').trim();
}

async function callTelegram(method, payload = {}, timeout = 8000) {
  const token = getToken();
  if (!token) throw new Error('Telegram bot token not configured');
  const url = `https://api.telegram.org/bot${token}/${method}`;
  const res = await axios.post(url, payload, { timeout });
  return res.data;
}

async function sendTelegramOTP(chatId, otp, userName) {
  try {
    const token = getToken();
    if (!token) {
      return { success: false, notConfigured: true, error: 'Telegram Bot Token is not configured yet.' };
    }
    await callTelegram('sendMessage', {
      chat_id: chatId,
      text: `🔐 *School App OTP*\n\nHi ${userName || 'User'}, your 6-digit login OTP is:\n\n\`${otp}\`\n\nValid for 5 minutes. Do not share this code with anyone.`,
      parse_mode: 'Markdown',
    });
    console.log(`📨 Telegram OTP sent to chat ${chatId}`);
    return { success: true };
  } catch (err) {
    console.error('Telegram sendOTP error:', err.response?.data || err.message);
    return { success: false, error: err.response?.data?.description || err.message };
  }
}

async function handleUpdate(update) {
  const msg = update.message;
  if (!msg || !msg.chat) return;
  const chatId = String(msg.chat.id);

  // 1. User tapped "Share My Mobile Number"
  if (msg.contact && msg.contact.phone_number) {
    const digits = String(msg.contact.phone_number).replace(/\D/g, '');
    const phone = digits.length >= 10 ? digits.slice(-10) : '';

    if (!phone) {
      await callTelegram('sendMessage', {
        chat_id: chatId,
        text: '❌ Could not read a valid 10-digit mobile number. Please try again.',
      });
      return;
    }

    const { rows } = await pool.query(
      'SELECT id, name, role, is_active FROM users WHERE phone = $1',
      [phone]
    );

    if (!rows.length || !rows[0].is_active) {
      await callTelegram('sendMessage', {
        chat_id: chatId,
        text: `❌ Mobile number +91 ${phone} is not registered in School App yet.\n\nPlease ask your school admin to add your number first.`,
        reply_markup: { remove_keyboard: true },
      });
      return;
    }

    await pool.query('UPDATE users SET telegram_chat_id = $1, updated_at = NOW() WHERE id = $2', [
      chatId,
      rows[0].id,
    ]);

    await callTelegram('sendMessage', {
      chat_id: chatId,
      text: `✅ Connected!\n\nWelcome *${rows[0].name}* (${rows[0].role}). Your number *+91 ${phone}* is now linked.\n\nGo back to the School App in your browser and click *Send OTP* — your OTP will arrive right here!`,
      parse_mode: 'Markdown',
      reply_markup: { remove_keyboard: true },
    });
    console.log(`🔗 Linked Telegram chat ${chatId} -> +91${phone} (${rows[0].name})`);
    return;
  }

  // 2. /start or any text message -> prompt user to share their phone number in 1 tap
  await callTelegram('sendMessage', {
    chat_id: chatId,
    text: '👋 Welcome to *School App OTP Bot*!\n\nTap the button below to verify your mobile number once so we can send login OTPs here:',
    parse_mode: 'Markdown',
    reply_markup: {
      keyboard: [[{ text: '📱 Share My Mobile Number', request_contact: true }]],
      resize_keyboard: true,
      one_time_keyboard: true,
    },
  });
}

async function pollLoop() {
  while (pollingActive) {
    const token = getToken();
    if (!token) {
      await new Promise((r) => setTimeout(r, 3000));
      continue;
    }

    try {
      if (!getBotUsername()) {
        const me = await callTelegram('getMe', {}, 5000);
        if (me?.result?.username) {
          cachedBotUsername = me.result.username;
          process.env.TELEGRAM_BOT_USERNAME = cachedBotUsername;
        }
      }

      const data = await callTelegram(
        'getUpdates',
        { offset: pollOffset, timeout: 20, allowed_updates: ['message'] },
        25000
      );

      if (data?.ok && Array.isArray(data.result)) {
        for (const upd of data.result) {
          pollOffset = Math.max(pollOffset, upd.update_id + 1);
          await handleUpdate(upd).catch((e) => console.error('Telegram update error:', e.message));
        }
      }
    } catch (err) {
      // Back off briefly on transient network errors
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

function startTelegramPolling() {
  if (pollingActive) return;
  pollingActive = true;
  if (getToken()) {
    console.log('🤖 Telegram OTP bot listener active');
  }
  pollLoop();
}

module.exports = {
  startTelegramPolling,
  sendTelegramOTP,
  getBotUsername,
  isTelegramConfigured: () => Boolean(getToken()),
};
