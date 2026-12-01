// POST /api/verify  { submission_id, razorpay_order_id, razorpay_payment_id, razorpay_signature }
const { admin, userFromReq, safeEqual, hmac } = require('./_lib');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const user = await userFromReq(req);
  if (!user) return res.status(401).json({ error: 'Please sign in first' });
  const b = req.body || {};
  const expected = hmac(process.env.RAZORPAY_KEY_SECRET, `${b.razorpay_order_id}|${b.razorpay_payment_id}`);
  if (!b.razorpay_signature || !safeEqual(expected, b.razorpay_signature))
    return res.status(400).json({ error: 'Payment signature did not match' });

  const db = admin();
  const { data: sub } = await db.from('ad_submissions').select('id, owner, status, razorpay_order_id')
    .eq('id', b.submission_id).single();
  if (!sub || sub.owner !== user.id || sub.razorpay_order_id !== b.razorpay_order_id)
    return res.status(400).json({ error: 'Order does not match this submission' });
  if (sub.status === 'awaiting_payment') {
    await db.from('ad_submissions').update({ status: 'paid', razorpay_payment_id: b.razorpay_payment_id, paid_at: new Date().toISOString() }).eq('id', sub.id);
  }
  res.json({ ok: true });
};
