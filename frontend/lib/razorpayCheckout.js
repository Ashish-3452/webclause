// Loads Razorpay Checkout once, on demand (only when someone actually clicks pay)
const CHECKOUT_SRC = 'https://checkout.razorpay.com/v1/checkout.js';

export const loadCheckout = () =>
  new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const existing = document.querySelector(`script[src="${CHECKOUT_SRC}"]`);
    const s = existing || document.createElement('script');
    s.src = CHECKOUT_SRC;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Could not load the payment window. Check your internet connection.'));
    if (!existing) document.body.appendChild(s);
  });
