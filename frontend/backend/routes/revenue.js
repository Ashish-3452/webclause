const express = require('express');
const router = express.Router();
const Invoice = require('../models/Invoice');
const { OPEN_STATUSES, round2 } = require('../models/Invoice');
const Agreement = require('../models/Agreement');
const Lead = require('../models/Lead');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware, (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied' });
  next();
});

const DAY = 86400000;
const sum = (arr, f) => round2(arr.reduce((s, x) => s + (Number(f(x)) || 0), 0));

// Indian financial year: 1 April to 31 March. `fy` is the starting year (FY 2026-27 → 2026).
const currentFY = (d = new Date()) => (d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1);
const fyRange = (fy) => ({ start: new Date(fy, 3, 1), end: new Date(fy + 1, 3, 1) });
const fyLabel = (fy) => `FY ${fy}-${String(fy + 1).slice(-2)}`;
const parseFY = (v) => {
  const n = parseInt(v, 10);
  return n >= 2000 && n <= 2100 ? n : currentFY();
};
const inRange = (d, { start, end }) => d && new Date(d) >= start && new Date(d) < end;

async function loadData() {
  const invoices = await Invoice.find({ status: { $ne: 'draft' } })
    .select('number title status total amountPaid taxAmount issueDate dueDate paidAt clientId clientDetails payments')
    .lean();
  // Flatten every recorded payment with its invoice context
  const payments = invoices.flatMap((inv) =>
    (inv.payments || []).map((p) => ({
      id: String(p._id),
      amount: p.amount,
      method: p.method,
      reference: p.reference || p.razorpayPaymentId || '',
      paidAt: p.paidAt,
      invoiceId: String(inv._id),
      invoiceNumber: inv.number,
      client: inv.clientDetails?.company || inv.clientDetails?.name || 'Client',
      clientId: String(inv.clientId || ''),
    }))
  );
  return { invoices, payments };
}

// GET /api/revenue?fy=2026 — everything the revenue dashboard needs
router.get('/', async (req, res) => {
  try {
    const fy = parseFY(req.query.fy);
    const range = fyRange(fy);
    const now = new Date();
    const { invoices, payments } = await loadData();
    const live = invoices.filter((i) => i.status !== 'cancelled');

    // ---- Monthly series for the selected financial year
    const months = Array.from({ length: 12 }, (_, k) => {
      const start = new Date(fy, 3 + k, 1);
      const end = new Date(fy, 4 + k, 1);
      const r = { start, end };
      return {
        key: `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}`,
        label: start.toLocaleString('en-IN', { month: 'short' }),
        year: start.getFullYear(),
        collected: sum(payments.filter((p) => inRange(p.paidAt, r)), (p) => p.amount),
        invoiced: sum(live.filter((i) => inRange(i.issueDate, r)), (i) => i.total),
        future: start > now,
      };
    });

    const fyPayments = payments.filter((p) => inRange(p.paidAt, range));
    const fyInvoices = live.filter((i) => inRange(i.issueDate, range));

    // ---- This month vs last month (calendar, independent of the FY filter)
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const sameDayLastMonth = new Date(lastMonthStart.getTime() + (now - monthStart));
    const thisMonth = sum(payments.filter((p) => p.paidAt >= monthStart), (p) => p.amount);
    const lastMonth = sum(payments.filter((p) => p.paidAt >= lastMonthStart && p.paidAt < monthStart), (p) => p.amount);
    const lastMonthToDate = sum(payments.filter((p) => p.paidAt >= lastMonthStart && p.paidAt < sameDayLastMonth), (p) => p.amount);

    // ---- Receivables and ageing (always "as of today")
    const open = live.filter((i) => OPEN_STATUSES.includes(i.status));
    const due = (i) => Math.max(round2(i.total - i.amountPaid), 0);
    const daysLate = (i) => (i.dueDate ? Math.floor((now - new Date(i.dueDate)) / DAY) : -1);
    const AGEING = [
      ['Not yet due', (d) => d < 1],
      ['1–30 days late', (d) => d >= 1 && d <= 30],
      ['31–60 days late', (d) => d > 30 && d <= 60],
      ['61–90 days late', (d) => d > 60 && d <= 90],
      ['90+ days late', (d) => d > 90],
    ];
    const ageing = AGEING.map(([label, test]) => {
      const list = open.filter((i) => test(daysLate(i)));
      return { label, amount: sum(list, due), count: list.length };
    });
    const overdueList = open.filter((i) => daysLate(i) >= 1);

    const upcoming = open
      .filter((i) => i.dueDate && daysLate(i) < 1 && new Date(i.dueDate) - now <= 14 * DAY)
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 8)
      .map((i) => ({ id: i._id, number: i.number, client: i.clientDetails?.company || i.clientDetails?.name, amount: due(i), dueDate: i.dueDate }));

    const topOverdue = overdueList
      .sort((a, b) => due(b) - due(a))
      .slice(0, 8)
      .map((i) => ({ id: i._id, number: i.number, client: i.clientDetails?.company || i.clientDetails?.name, phone: i.clientDetails?.phone || '', amount: due(i), daysLate: daysLate(i) }));

    // ---- Signed work that has not been invoiced yet
    const agreements = await Agreement.find({ status: { $in: ['signed', 'active', 'completed'] } }).select('number title clientDetails paymentSchedule').lean();
    const unbilledList = agreements
      .map((a) => ({
        id: a._id,
        number: a.number,
        title: a.title,
        client: a.clientDetails?.company || a.clientDetails?.name || '',
        amount: sum((a.paymentSchedule || []).filter((m) => m.status === 'pending'), (m) => m.amount),
      }))
      .filter((a) => a.amount > 0)
      .sort((a, b) => b.amount - a.amount);

    // ---- Breakdown for the selected year
    const byMethod = Object.entries(
      fyPayments.reduce((acc, p) => ({ ...acc, [p.method]: (acc[p.method] || 0) + p.amount }), {})
    )
      .map(([method, amount]) => ({ method, amount: round2(amount) }))
      .sort((a, b) => b.amount - a.amount);

    const clientMap = new Map();
    for (const p of fyPayments) {
      const k = p.clientId || p.client;
      const c = clientMap.get(k) || { client: p.client, clientId: p.clientId, amount: 0, payments: 0 };
      c.amount = round2(c.amount + p.amount);
      c.payments += 1;
      clientMap.set(k, c);
    }
    const topClients = [...clientMap.values()].sort((a, b) => b.amount - a.amount).slice(0, 6);

    const paidInFY = fyInvoices.filter((i) => i.status === 'paid' && i.paidAt && i.issueDate);
    const avgDaysToPay = paidInFY.length
      ? Math.round(paidInFY.reduce((s, i) => s + Math.max(0, (new Date(i.paidAt) - new Date(i.issueDate)) / DAY), 0) / paidInFY.length)
      : null;

    // ---- Sales pipeline from the CRM
    const leads = await Lead.find().select('status value wonAt createdAt').lean();
    const openLeads = leads.filter((l) => ['new', 'contacted', 'qualified', 'proposal'].includes(l.status));
    const fyLeads = leads.filter((l) => inRange(l.createdAt, range));
    const wonFY = leads.filter((l) => l.status === 'won' && inRange(l.wonAt || l.createdAt, range));
    const lostFY = fyLeads.filter((l) => l.status === 'lost');

    const firstDate = [...invoices.map((i) => i.issueDate), ...payments.map((p) => p.paidAt)].filter(Boolean).sort((a, b) => new Date(a) - new Date(b))[0];
    const firstFY = firstDate ? Math.min(currentFY(new Date(firstDate)), currentFY()) : currentFY();
    const years = [];
    for (let y = currentFY(); y >= firstFY; y--) years.push({ fy: y, label: fyLabel(y) });

    res.json({
      fy,
      fyLabel: fyLabel(fy),
      years,
      kpis: {
        collected: sum(fyPayments, (p) => p.amount),
        paymentsCount: fyPayments.length,
        invoiced: sum(fyInvoices, (i) => i.total),
        invoicesCount: fyInvoices.length,
        gst: sum(fyInvoices, (i) => i.taxAmount),
        thisMonth,
        lastMonth,
        lastMonthToDate,
        outstanding: sum(open, due),
        outstandingCount: open.length,
        overdue: sum(overdueList, due),
        overdueCount: overdueList.length,
        unbilled: sum(unbilledList, (a) => a.amount),
        unbilledCount: unbilledList.length,
        avgDaysToPay,
        pipelineValue: sum(openLeads, (l) => l.value),
        openLeads: openLeads.length,
        wonLeads: wonFY.length,
        winRate: wonFY.length + lostFY.length ? Math.round((wonFY.length / (wonFY.length + lostFY.length)) * 100) : null,
      },
      months,
      ageing,
      byMethod,
      topClients,
      upcoming,
      topOverdue,
      unbilled: unbilledList.slice(0, 6),
      recentPayments: [...payments].sort((a, b) => new Date(b.paidAt) - new Date(a.paidAt)).slice(0, 8),
    });
  } catch (err) {
    console.error('[revenue]', err);
    res.status(500).json({ message: 'Could not load revenue data' });
  }
});

// GET /api/revenue/payments.csv?fy=2026 — payment register for the accountant
router.get('/payments.csv', async (req, res) => {
  try {
    const fy = parseFY(req.query.fy);
    const range = fyRange(fy);
    const { payments } = await loadData();
    const rows = payments.filter((p) => inRange(p.paidAt, range)).sort((a, b) => new Date(a.paidAt) - new Date(b.paidAt));
    // Quote every cell and neutralise spreadsheet formulas
    const cell = (v) => {
      let s = String(v ?? '');
      if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
      return `"${s.replace(/"/g, '""')}"`;
    };
    const lines = [
      ['Date', 'Invoice', 'Client', 'Method', 'Reference', 'Amount (INR)'].map(cell).join(','),
      ...rows.map((p) => [new Date(p.paidAt).toISOString().slice(0, 10), p.invoiceNumber, p.client, p.method, p.reference, p.amount.toFixed(2)].map(cell).join(',')),
      ['', '', '', '', 'Total', sum(rows, (p) => p.amount).toFixed(2)].map(cell).join(','),
    ];
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="webclause-payments-${fyLabel(fy).replace(/\s/g, '-')}.csv"`);
    res.send('﻿' + lines.join('\r\n'));
  } catch (err) {
    console.error('[revenue csv]', err);
    res.status(500).json({ message: 'Could not export payments' });
  }
});

module.exports = router;
module.exports._test = { currentFY, fyRange };
