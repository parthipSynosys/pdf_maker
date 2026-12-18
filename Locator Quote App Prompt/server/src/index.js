import express from 'express';
import path from 'path';
import { existsSync } from 'fs';
import { loadData, peekSerial, takeSerial, appendQuoteLog, ROOT } from './data.js';
import { renderQuotePdf, renderQuoteHtml, closeBrowser } from './pdf.js';
import { computeQuote, hasBlocking, makeRef, makeFileName, fmtMoney, cleanInitials } from '../../shared/calc.js';
import { quoteInputSchema, quoteRequestSchema, describeIssues } from '../../shared/schema.js';

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(express.json({ limit: '1mb' }));

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// ---------- reference data ----------

app.get('/api/packages', wrap(async (req, res) => {
  res.json((await loadData()).packages);
}));

app.get('/api/devices', wrap(async (req, res) => {
  res.json((await loadData()).devices);
}));

app.get('/api/catalog', wrap(async (req, res) => {
  res.json((await loadData()).catalog);
}));

/** Text the form needs to build identical rows/notes (fed to the shared calc). */
app.get('/api/texts', wrap(async (req, res) => {
  res.json((await loadData()).texts);
}));

/** Next serial (preview only; the real one is taken when the PDF is generated). */
app.get('/api/meta', wrap(async (req, res) => {
  res.json({ nextSerial: await peekSerial() });
}));

// ---------- calculation ----------

function summarize(result) {
  return {
    rows: result.rows.map((r) => ({
      sn: r.sn, kind: r.kind, label: r.label, qty: r.qty,
      unit: fmtMoney(r.unitFils), total: fmtMoney(r.totalFils), recurring: r.recurring,
    })),
    subtotal: fmtMoney(result.subtotalFils),
    vat: fmtMoney(result.vatFils),
    total: fmtMoney(result.totalFils),
    monthly: fmtMoney(result.monthlyFils),
    renewalPerYear: fmtMoney(result.renewalPerYearFils),
    renewalVat: fmtMoney(result.renewalVatFils),
    renewalTotal: fmtMoney(result.renewalTotalFils),
    notes: result.notes,
    warnings: result.warnings,
  };
}

app.post('/api/calc', wrap(async (req, res) => {
  const parsed = quoteInputSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid input', issues: describeIssues(parsed.error) });
  const data = await loadData();
  const result = computeQuote(parsed.data, data);
  res.json(summarize(result));
}));

// ---------- quote PDF ----------

async function prepare(body) {
  const parsed = quoteRequestSchema.safeParse(body);
  if (!parsed.success) {
    const err = new Error('Invalid input');
    err.status = 400;
    err.payload = { error: 'Invalid input', issues: describeIssues(parsed.error) };
    throw err;
  }
  const input = parsed.data;
  const data = await loadData();
  if (!data.packages.some((p) => p.id === input.packageId)) {
    const err = new Error('Unknown package');
    err.status = 400;
    err.payload = { error: `Unknown package "${input.packageId}"` };
    throw err;
  }
  const result = computeQuote(input, data);
  return { input, data, result };
}

app.post('/api/quote', wrap(async (req, res) => {
  const { input, data, result } = await prepare(req.body);

  if (hasBlocking(result.warnings)) {
    return res.status(422).json({ error: 'The quote has blocking problems.', warnings: result.warnings });
  }
  const softWarnings = result.warnings.filter((w) => w.level === 'warn');
  if (softWarnings.length && !input.confirmWarnings) {
    return res.status(409).json({ error: 'Please confirm the warnings ("generate anyway").', warnings: result.warnings });
  }

  const serial = await takeSerial();
  const initials = cleanInitials(input.initials);
  const ref = makeRef(initials, serial, input.date);
  const fileName = makeFileName(input.clientName, initials, serial, input.date);

  const pdf = await renderQuotePdf({ input, result, data, ref });

  const { confirmWarnings, ...fields } = input;
  await appendQuoteLog({
    timestamp: new Date().toISOString(),
    ref,
    serial,
    fileName,
    packageName: result.package.name,
    fields,
    rows: result.rows.map((r) => ({
      sn: r.sn, kind: r.kind, description: r.label, qty: r.qty,
      unitPrice: r.unitFils / 100, total: r.totalFils / 100, recurring: r.recurring,
    })),
    totals: {
      subtotal: result.subtotalFils / 100,
      vat: result.vatFils / 100,
      total: result.totalFils / 100,
      renewalPerYear: result.renewalPerYearFils / 100,
    },
    warningsAccepted: softWarnings.map((w) => w.message),
  });

  res.set({
    'Content-Type': 'application/pdf',
    'Content-Disposition': `attachment; filename="${fileName}"`,
    'X-Quote-Ref': ref,
    'X-Quote-Filename': fileName,
    'Access-Control-Expose-Headers': 'X-Quote-Ref, X-Quote-Filename, Content-Disposition',
  });
  res.send(pdf);
}));

/** HTML preview of the PDF body (no serial is used). Handy when editing the template. */
app.post('/api/preview', wrap(async (req, res) => {
  const { input, data, result } = await prepare({ ...req.body });
  const ref = makeRef(cleanInitials(input.initials), await peekSerial(), input.date);
  res.type('html').send(await renderQuoteHtml({ input, result, data, ref }));
}));

// ---------- production: serve the built React app ----------

const DIST = path.join(ROOT, 'client', 'dist');
if (existsSync(DIST)) {
  app.use(express.static(DIST));
  app.get(/^\/(?!api\/).*/, (req, res) => res.sendFile(path.join(DIST, 'index.html')));
}

// ---------- errors ----------

app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  if (err.status && err.payload) return res.status(err.status).json(err.payload);
  console.error(err);
  res.status(500).json({ error: err.message || 'Server error' });
});

const server = app.listen(PORT, () => {
  console.log(`LOCATOR quote server on http://localhost:${PORT}`);
});

const shutdown = async () => {
  await closeBrowser();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 2000).unref();
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
