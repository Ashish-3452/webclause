// Agency (Service Provider) details printed on every agreement.
// Override any value from .env without touching code.
module.exports = {
  name: process.env.AGENCY_NAME || 'WebClause',
  legalName: process.env.AGENCY_LEGAL_NAME || 'WebClause',
  address: process.env.AGENCY_ADDRESS || 'Daltonganj, Palamu, Jharkhand, India',
  email: process.env.AGENCY_EMAIL || 'info@webclause.com',
  phone: process.env.AGENCY_PHONE || '+91 70615 71706',
  website: process.env.AGENCY_WEBSITE || 'https://www.webclause.com',
  gstin: process.env.AGENCY_GSTIN || '',
  signatory: process.env.AGENCY_SIGNATORY || '',
  signatoryDesignation: process.env.AGENCY_SIGNATORY_DESIGNATION || 'Founder',
  jurisdiction: process.env.AGENCY_JURISDICTION || 'Palamu (Daltonganj), Jharkhand',
  // Offline payment instructions printed on invoices (used until / alongside Razorpay)
  upiId: process.env.AGENCY_UPI_ID || '',
  bankDetails: process.env.AGENCY_BANK_DETAILS || '', // e.g. "A/c 1234 · IFSC SBIN0000123 · SBI Daltonganj"
  invoiceDueDays: parseInt(process.env.INVOICE_DUE_DAYS, 10) || 7,
  // Where internal notifications (signed / declined / change requests) are sent
  notifyEmail: process.env.ADMIN_EMAIL || process.env.AGENCY_EMAIL || 'info@webclause.com',
  portalUrl: process.env.FRONTEND_URL || 'https://www.webclause.com',
};
