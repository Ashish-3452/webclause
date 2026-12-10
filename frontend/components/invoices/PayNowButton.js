'use client';

import { useState } from 'react';
import api from '../../utils/api';
import { formatINR, apiError } from '../../lib/agreements';
import { btn } from '../agreements/ui';
import { loadCheckout } from '../../lib/razorpayCheckout';

/**
 * Opens Razorpay Checkout for the invoice's balance.
 * onResult({ type: 'success' | 'pending' | 'error', message, invoice })
 */
export default function PayNowButton({ invoiceId, amount, onResult, className = '' }) {
  const [busy, setBusy] = useState(false);

  const start = async () => {
    setBusy(true);
    try {
      await loadCheckout();
      const { data: order } = await api.post(`/client/invoices/${invoiceId}/pay`);
      const rzp = new window.Razorpay({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: order.name,
        description: order.description,
        image: `${window.location.origin}/logo-icon.png`,
        prefill: order.prefill,
        notes: order.notes,
        theme: { color: '#00B8DB' },
        modal: { ondismiss: () => setBusy(false) },
        handler: async (response) => {
          try {
            const res = await api.post(`/client/invoices/${invoiceId}/verify`, response);
            if (res.status === 202) onResult?.({ type: 'pending', message: res.data.message });
            else onResult?.({ type: 'success', message: 'Payment successful! A receipt has been emailed to you.', invoice: res.data });
          } catch (err) {
            onResult?.({ type: 'error', message: apiError(err, 'We could not confirm the payment yet. It will update automatically. Please do not pay again.') });
          } finally {
            setBusy(false);
          }
        },
      });
      rzp.on('payment.failed', (r) => {
        onResult?.({ type: 'error', message: r?.error?.description || 'Payment failed. No money was deducted. Please try again.' });
        setBusy(false);
      });
      rzp.open();
    } catch (err) {
      onResult?.({ type: 'error', message: apiError(err) });
      setBusy(false);
    }
  };

  return (
    <button disabled={busy} onClick={start} className={`${btn.primary} ${className}`}>
      {busy ? 'Opening secure payment…' : `Pay ${formatINR(amount)} now`}
    </button>
  );
}
