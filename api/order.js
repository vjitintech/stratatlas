// POST /api/order  { plan: 'standard' | 'pinned' }  ->  creates a submission row and a Razorpay order
const { PRICE, admin, userFromReq, rzAuth } = require('./_lib');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const user = await userFromReq(req);
  if (!user) return res.status(401).json({ error: 'Please sign in first' });
  const plan = (req.body && req.body.plan) === 'pinned' ? 'pinned' : 'standard';
  const amount = PRICE[plan];                      // price is decided on the server, never by the browser
  const db = admin();

  const { data: sub, error } = await db.from('ad_submissions')
    .insert({ owner: user.id, plan, amount, status: 'awaiting_payment' }).select('id').single();
  if (error) return res.status(500).json({ error: 'Could not create submission' });

  const r = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: rzAuth() },
    body: JSON.stringify({ amount: amount * 100, currency: 'INR', receipt: sub.id.slice(0, 40),
      notes: { submission_id: sub.id, plan, user: user.id } })
  });
  const order = await r.json();
  if (!r.ok) {
    await db.from('ad_submissions').delete().eq('id', sub.id);
    return res.status(502).json({ error: (order.error && order.error.description) || 'Payment gateway error' });
  }
  await db.from('ad_submissions').update({ razorpay_order_id: order.id }).eq('id', sub.id);
  res.json({ order_id: order.id, amount, key_id: process.env.RAZORPAY_KEY_ID, submission_id: sub.id });
};
