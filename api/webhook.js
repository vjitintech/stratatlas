// POST /api/webhook  - Razorpay webhook (payment.captured / order.paid). Backup in case the browser closes before /api/verify.
const { admin, safeEqual, hmac } = require('./_lib');

function rawBody(req) {
  return new Promise((resolve, reject) => {
    let d = ''; req.setEncoding('utf8');
    req.on('data', c => d += c); req.on('end', () => resolve(d)); req.on('error', reject);
  });
}
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  const body = await rawBody(req);
  const sig = req.headers['x-razorpay-signature'];
  if (!sig || !safeEqual(hmac(process.env.RAZORPAY_WEBHOOK_SECRET, body), sig)) return res.status(400).end();
  const evt = JSON.parse(body);
  const pay = evt.payload && evt.payload.payment && evt.payload.payment.entity;
  if (pay && pay.order_id && (evt.event === 'payment.captured' || evt.event === 'order.paid')) {
    await admin().from('ad_submissions')
      .update({ status: 'paid', razorpay_payment_id: pay.id, paid_at: new Date().toISOString() })
      .eq('razorpay_order_id', pay.order_id).eq('status', 'awaiting_payment');
  }
  res.status(200).json({ ok: true });
};
