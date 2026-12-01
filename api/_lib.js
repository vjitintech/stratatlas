// Shared helpers for Vercel serverless functions
const crypto = require('crypto');
const { createClient } = require('@supabase/supabase-js');

const PRICE = { standard: 199, pinned: 499 };   // rupees, 72 hours

function admin() {
  return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
}
async function userFromReq(req) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return null;
  const { data, error } = await admin().auth.getUser(token);
  return error ? null : data.user;
}
function rzAuth() {
  return 'Basic ' + Buffer.from(process.env.RAZORPAY_KEY_ID + ':' + process.env.RAZORPAY_KEY_SECRET).toString('base64');
}
function safeEqual(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
function hmac(secret, body) {
  return crypto.createHmac('sha256', secret).update(body).digest('hex');
}
module.exports = { PRICE, admin, userFromReq, rzAuth, safeEqual, hmac };
