const axios = require('axios');

/**
 * Send OTP via MSG91 (India) — typically delivers in 1-2 seconds
 * @param {string} phone - 10-digit Indian mobile number
 * @param {string} otp   - 6-digit OTP
 */
const sendOTP = async (phone, otp) => {
  try {
    const authKey = process.env.MSG91_AUTH_KEY;
    const templateId = process.env.MSG91_TEMPLATE_ID;
    const isConfigured =
      Boolean(authKey && authKey !== 'your_msg91_auth_key') &&
      Boolean(templateId && templateId !== 'your_otp_template_id');

    if (!isConfigured) {
      return {
        success: false,
        notConfigured: true,
        error: 'SMS OTP provider (MSG91) is not configured yet. Ask Admin to add MSG91 credentials in OTP SMS Setup.',
      };
    }

    // MSG91 Send OTP API
    const response = await axios.post(
      'https://control.msg91.com/api/v5/otp',
      {
        template_id: templateId,
        mobile: `91${phone}`,    // prefix with country code
        authkey: authKey,
        otp: otp,
        otp_expiry: 5,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          authkey: authKey,
        },
        timeout: 5000,
      }
    );

    if (response.data.type === 'success') {
      console.log(`📱 OTP sent via SMS to +91${phone}`);
      return { success: true };
    } else {
      console.error('MSG91 error:', response.data);
      return { success: false, error: response.data.message };
    }
  } catch (err) {
    console.error('OTP send error:', err.message);
    return { success: false, error: err.message };
  }
};

/**
 * Generate a random 6-digit OTP
 */
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

module.exports = { sendOTP, generateOTP };
