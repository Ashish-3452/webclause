const express = require('express');
const router = express.Router();
const Invoice = require('../models/Invoice');
const razorpay = require('../utils/razorpay');
const { recordPayment } = require('../utils/invoiceService');

/*
 * POST /api/payments/razorpay/webhook
 * Configure in Razorpay Dashboard → Settings → Webhooks:
 *   URL:    https://www.webclause.com/api/payments/razorpay/webhook
 *   Secret: same value as RAZORPAY_WEBHOOK_SECRET
 *   Events: payment.captured
 * This confirms payments even if the client closes the browser before the redirect.
 */
router.post('/razorpay/webhook', async (req, res) => {
  try {
    if (!razorpay.verifyWebhookSignature(req.rawBody, req.get('x-razorpay-signature'))) {
      return res.status(400).json({ message: 'Invalid signature' });
    }
    const event = req.body?.event;
    const payment = req.body?.payload?.payment?.entity;

    if (event === 'payment.captured' && payment?.order_id) {
      const inv = await Invoice.findOne({ razorpayOrderIds: payment.order_id });
      if (!inv) {
        console.warn('[webhook] No invoice for order', payment.order_id);
      } else {
        const { duplicate } = await recordPayment(
          inv,
          {
            amount: payment.amount / 100,
            method: 'razorpay',
            reference: payment.id,
            razorpayOrderId: payment.order_id,
            razorpayPaymentId: payment.id,
            note: payment.method || '',
            paidAt: payment.created_at ? new Date(payment.created_at * 1000) : new Date(),
          },
          { actor: 'system', byName: 'Razorpay webhook' }
        );
        console.log(`[webhook] ${payment.id} → ${inv.number}${duplicate ? ' (already recorded)' : ''}`);
      }
    }
    // Always 200 for valid events, otherwise Razorpay keeps retrying
    res.json({ ok: true });
  } catch (err) {
    console.error('[webhook]', err);
    res.status(500).json({ message: 'Webhook error' }); // Razorpay will retry
  }
});

module.exports = router;
