// Quote PDF: Handlebars HTML -> Puppeteer (A4) -> pdf-lib adds the blue header,
// footer and "Ref No." to every page after the cover, then appends the
// full-page clientele sheet as the last page.
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Handlebars from 'handlebars';
import puppeteer from 'puppeteer';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { ASSETS_DIR } from './data.js';
import { fmtMoney, padQty, formatDate } from '../../shared/calc.js';
import { markupToHtml, escapeHtml } from '../../shared/markup.js';

const TEMPLATES_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'templates');

const ASSET_FILES = {
  cover: 'cover.png',
  header: 'header.png',
  footer: 'footer.png',
  clientele: 'clientele.png',
  footerSecurepath: 'footer-securepath.png',
  clienteleSecurepath: 'clientele-securepath.jpeg',
  benefitService: 'benefit-service-23-46-16.png',
  benefitFuel: 'benefit-fuel-13.png',
  benefitCost: 'benefit-cost-profit.jpeg',
  benefitSupervision: 'benefit-supervision-map.png',
  benefitRevenue: 'benefit-revenue-25.png',
};

// ---------- cached resources ----------

let assetCache = null;
async function loadAssets() {
  if (assetCache) return assetCache;
  const entries = await Promise.all(
    Object.entries(ASSET_FILES).map(async ([key, file]) => {
      const bytes = await fs.readFile(path.join(ASSETS_DIR, file));
      const mime = file.endsWith('.png') ? 'image/png' : 'image/jpeg';
      return [key, { bytes, dataUri: `data:${mime};base64,${bytes.toString('base64')}` }];
    }),
  );
  assetCache = Object.fromEntries(entries);
  return assetCache;
}

Handlebars.registerHelper('md', (s) => new Handlebars.SafeString(markupToHtml(s)));
Handlebars.registerHelper('money', (fils) => fmtMoney(fils));
Handlebars.registerHelper('qty', (n) => padQty(n));

// Templates are compiled on each render so edits to quote.hbs / quote.css show
// up without a restart (rendering cost is tiny next to Chrome's).
async function loadTemplate() {
  const [hbs, css] = await Promise.all([
    fs.readFile(path.join(TEMPLATES_DIR, 'quote.hbs'), 'utf8'),
    fs.readFile(path.join(TEMPLATES_DIR, 'quote.css'), 'utf8'),
  ]);
  return { template: Handlebars.compile(hbs, { strict: false }), css };
}

let browserPromise = null;
function getBrowser() {
  if (!browserPromise) {
    browserPromise = puppeteer
      .launch({
        headless: 'new',
        // PUPPETEER_EXECUTABLE_PATH (read by Puppeteer itself) can point at an installed Chrome/Edge.
        args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none'],
      })
      .then((b) => {
        b.on('disconnected', () => { browserPromise = null; });
        return b;
      })
      .catch((e) => {
        browserPromise = null;
        throw e;
      });
  }
  return browserPromise;
}

export async function closeBrowser() {
  if (browserPromise) {
    const b = await browserPromise.catch(() => null);
    browserPromise = null;
    if (b) await b.close().catch(() => {});
  }
}

// ---------- view model ----------

const LETTERS = 'abcdefghijklmnopqrstuvwxyz';

function fill(template, vars) {
  return String(template).replace(/\{(\w+)\}/g, (all, k) => (k in vars ? String(vars[k]) : all));
}

export function buildViewModel({ input, result, data, ref, assets }) {
  const { texts } = data;
  const pkg = result.package;
  const securepath = result.layout === 'securepath';
  const contact = String(input.contactName || '').trim();
  const client = String(input.clientName || '').trim();

  const greeting = contact
    ? fill(texts.letter.greetingNamed, { title: input.contactTitle || 'Mr.', contact })
    : texts.letter.greetingTeam;
  let introText = texts.letter.intro;
  if (securepath) introText = texts.letter.introSecurepath;
  else if (pkg.asateel) introText = texts.letter.introAsateel;
  // escape user-supplied values before they go into the **markup** template
  const intro = fill(introText, {
    client: client.replace(/\*/g, ''),
    vehicles: padQty(result.vehicles),
  });

  const isPro = pkg.softwareList === 'pro';
  const softwareTitle = isPro ? texts.softwarePro.title : texts.softwareLite.title;
  // software page: not for SecurePath; for ASATEEL only with "Include LOCATOR Lite software"
  const showSoftware = !!pkg.softwareList && result.includeSoftware;

  const hardwareSections = result.models
    .map((m) => data.devices.find((d) => d.model === m))
    .filter((d) => d && Array.isArray(d.specs))
    .map((d) => ({ model: d.model, specs: d.specs }));

  const difference = securepath
    ? texts.differenceClassic.items.map((it) => ({ text: it.text, boldItalic: !!it.boldItalic }))
    : texts.difference.items
      .filter((it) => isPro || !it.proOnly)
      .map((it) => ({ text: !isPro && it.liteText ? it.liteText : it.text }));

  const terms = texts.terms;
  let termsRows;
  let termsView;
  if (securepath) {
    const sp = texts.termsSecurepath;
    termsRows = [
      { label: 'Delivery Time', value: terms.deliveryTime },
      { label: 'Payment Terms', value: sp.paymentTerms },
      { label: 'Payment Options', value: terms.paymentOptions },
      { label: 'Warranty', value: sp.warranty },
      { label: 'Customer Support', value: terms.customerSupport },
      { label: 'Validity', value: fill(sp.validity, { days: result.validityDays }) },
    ];
    termsView = { title: sp.title, bullets: sp.bullets, closing: sp.closing, thankYou: sp.thankYou, acceptance: false };
  } else {
    termsRows = [
      { label: 'Delivery Time', value: terms.deliveryTime },
      { label: 'Payment Terms', value: pkg.rental ? terms.paymentTermsRental : terms.paymentTerms },
      { label: 'Payment Options', value: terms.paymentOptions },
      { label: 'Warranty', value: terms.warranty },
      { label: 'Customer Support', value: terms.customerSupport },
      { label: 'Validity', value: fill(terms.validity, { days: result.validityDays }) },
      {
        label: 'Hardware Modules included as per the proposal',
        value: result.hardwareModules.map((m, i) => `${LETTERS[i]}) ${m}`).join('\n'),
      },
    ];
    termsView = {
      title: terms.title,
      bullets: pkg.asateel ? terms.bulletsAsateel : terms.bullets,
      closing: terms.closing,
      thankYou: null,
      acceptance: true,
    };
  }

  let snHeader = 'SN';
  if (securepath || (pkg.asateel && result.includeSoftware)) snHeader = 'SL No';

  const img = Object.fromEntries(Object.entries(assets).map(([k, v]) => [k, v.dataUri]));

  return {
    img,
    ref,
    dateText: formatDate(input.date),
    clientName: client,
    attn: contact ? `${input.contactTitle || 'Mr.'} ${contact}` : '-',
    preparedBy: String(input.preparedBy || '').trim() || '-',
    titleLines: result.titleLines,
    longTitle: result.titleLines.length > 2,
    fixedTitle: result.fixedTitle,
    securepath,
    greeting,
    intro,
    snHeader,
    wideSn: snHeader !== 'SN',
    rows: result.rows.map((r) => ({ ...r, tint: r.kind === 'device' })),
    subtotalFils: result.subtotalFils,
    vatFils: result.vatFils,
    totalFils: result.totalFils,
    notes: result.notes,
    noteLabel: result.noteLabel,
    showSoftware,
    isPro,
    softwareTitle,
    softwarePro: texts.softwarePro.items.map(([name, desc]) => ({ name, desc })),
    softwareLite: texts.softwareLite.items,
    hardwareSections,
    terms,
    termsView,
    termsRows,
    rental: pkg.rental,
    rentalTerms: texts.rentalTerms,
    showBenefits: !securepath,
    differenceTitle: securepath ? texts.differenceClassic.title : texts.difference.title,
    difference,
  };
}

// ---------- rendering ----------

export async function renderQuoteHtml(ctx) {
  const assets = await loadAssets();
  const { template, css } = await loadTemplate();
  const vm = buildViewModel({ ...ctx, assets });
  return template({ ...vm, css: new Handlebars.SafeString(css) });
}

export async function renderQuotePdf(ctx) {
  const assets = await loadAssets();
  const html = await renderQuoteHtml(ctx);

  const browser = await getBrowser();
  const page = await browser.newPage();
  let bodyPdf;
  try {
    await page.setContent(html, { waitUntil: 'load', timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    bodyPdf = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
  } finally {
    await page.close().catch(() => {});
  }

  return decoratePdf(bodyPdf, assets, ctx.ref, ctx.result.layout);
}

async function decoratePdf(pdfBytes, assets, ref, layout) {
  const doc = await PDFDocument.load(pdfBytes);
  const securepath = layout === 'securepath';
  const header = await doc.embedPng(assets.header.bytes);
  const footer = await doc.embedPng((securepath ? assets.footerSecurepath : assets.footer).bytes);
  const clientele = securepath
    ? await doc.embedJpg(assets.clienteleSecurepath.bytes)
    : await doc.embedPng(assets.clientele.bytes);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const white = rgb(1, 1, 1);
  const refText = `Ref No. ${ref}`;
  const refSize = 9.5;

  const drawRef = (page) => {
    const { width } = page.getSize();
    const w = bold.widthOfTextAtSize(refText, refSize);
    page.drawText(refText, { x: width - 34 - w, y: 13, size: refSize, font: bold, color: white });
  };

  const pages = doc.getPages();
  pages.forEach((page, i) => {
    if (i === 0) return; // cover
    const { width, height } = page.getSize();
    const hh = (width * header.height) / header.width;
    const fh = (width * footer.height) / footer.width;
    page.drawImage(header, { x: 0, y: height - hh, width, height: hh });
    page.drawImage(footer, { x: 0, y: 0, width, height: fh });
    drawRef(page);
  });

  // last page: Our Clientele (full-page image that already has header + footer)
  const [w, h] = pages.length ? [pages[0].getWidth(), pages[0].getHeight()] : [595.28, 841.89];
  const last = doc.addPage([w, h]);
  last.drawImage(clientele, { x: 0, y: 0, width: w, height: h });
  drawRef(last);

  doc.setTitle(`Quotation ${ref}`);
  doc.setAuthor('Synosys Technologies LLC');
  doc.setCreator('LOCATOR Quotation Generator');
  doc.setProducer('LOCATOR Quotation Generator');
  return Buffer.from(await doc.save());
}

export { escapeHtml };
