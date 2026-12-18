// Shared quotation logic. Used by the React form (live totals) and the Express
// server (final PDF), so the numbers on screen and in the PDF can never differ.
//
// All money is handled in integer fils (AED × 100). Rounding happens only at the
// VAT step (and for the display-only monthly figure).

export const VAT_PERCENT = 5;
export const PLACEHOLDER = 'TO BE PROVIDED';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const LEGAL_SUFFIXES = new Set(['LLC', 'FZC', 'FZE', 'FZCO', 'LTD', 'CO']);

// ---------- small helpers ----------

export function isPlaceholder(value) {
  return typeof value === 'string' && value.trim().toUpperCase() === PLACEHOLDER;
}

/** AED (number or numeric string) -> integer fils. Invalid input -> 0. */
export function toFils(aed) {
  if (aed === null || aed === undefined || aed === '') return 0;
  const n = typeof aed === 'number' ? aed : Number(String(aed).replace(/,/g, '').trim());
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 100);
}

export function toInt(v) {
  const n = typeof v === 'number' ? v : parseInt(String(v ?? '').trim(), 10);
  return Number.isFinite(n) ? Math.trunc(n) : 0;
}

/** 138075 -> "1,380.75" */
export function fmtMoney(fils) {
  const neg = fils < 0;
  const abs = Math.abs(Math.round(fils));
  const whole = Math.floor(abs / 100);
  const frac = String(abs % 100).padStart(2, '0');
  const withCommas = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${neg ? '-' : ''}${withCommas}.${frac}`;
}

/** 30000 -> "300", 14050 -> "140.50" (used where the samples print short amounts). */
export function fmtShort(fils) {
  const s = fmtMoney(fils);
  return s.endsWith('.00') ? s.slice(0, -3) : s;
}

/** 2 -> "02" */
export function padQty(n) {
  return String(n).padStart(2, '0');
}

/** VAT on an integer fils amount, rounded half-up to the nearest fil. */
export function vatOf(fils) {
  return Math.floor((fils * VAT_PERCENT + 50) / 100);
}

/** "2026-12-10" -> "10 December 2026" (no timezone conversion). */
export function formatDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  if (!m) return String(iso || '');
  return `${parseInt(m[3], 10)} ${MONTHS[parseInt(m[2], 10) - 1]} ${m[1]}`;
}

export function todayIso(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** "SINANI SOLAR ENERGY SYSTEMS LLC" -> "SSES" (legal suffixes ignored). */
export function makeInitials(clientName) {
  return String(clientName || '')
    .split(/[\s,]+/)
    .map((w) => w.replace(/[^A-Za-z0-9]/g, '').toUpperCase())
    .filter((w) => w && !LEGAL_SUFFIXES.has(w))
    .map((w) => w[0])
    .join('');
}

export function cleanInitials(initials) {
  return String(initials || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function monthYear(iso) {
  const m = /^(\d{4})-(\d{2})-\d{2}$/.exec(String(iso || ''));
  if (m) return { mm: m[2], yyyy: m[1] };
  const d = new Date();
  return { mm: String(d.getMonth() + 1).padStart(2, '0'), yyyy: String(d.getFullYear()) };
}

/** INITIALS_SERIAL/MM/YYYY */
export function makeRef(initials, serial, iso) {
  const { mm, yyyy } = monthYear(iso);
  return `${cleanInitials(initials) || 'X'}_${serial}/${mm}/${yyyy}`;
}

/** {CLIENT_NAME}-{INITIALS}_{SERIAL}-{MM}-{YYYY}.pdf, only letters, digits, _ and - */
export function makeFileName(clientName, initials, serial, iso) {
  const { mm, yyyy } = monthYear(iso);
  const client = String(clientName || 'CLIENT')
    .trim()
    .replace(/\s+/g, '_')
    .replace(/[^A-Za-z0-9_-]/g, '')
    .replace(/_+/g, '_')
    .replace(/^[_-]+|[_-]+$/g, '') || 'CLIENT';
  const ini = cleanInitials(initials) || 'X';
  return `${client}-${ini}_${serial}-${mm}-${yyyy}.pdf`;
}

function fill(template, vars) {
  return String(template).replace(/\{(\w+)\}/g, (all, k) => (k in vars ? String(vars[k]) : all));
}

function joinAnd(list) {
  if (list.length <= 1) return list.join('');
  return `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`;
}

function unique(list) {
  return [...new Set(list.filter(Boolean))];
}

// ---------- package defaults ----------

export function findPackage(data, packageId) {
  return data.packages.find((p) => p.id === packageId) || data.packages[0];
}

export function findDevice(data, model) {
  return data.devices.find((d) => d.model === model) || null;
}

export function findCatalogItem(data, id) {
  return data.catalog.find((c) => c.id === id) || null;
}

/**
 * Can this device model be quoted in this package? A package may list its
 * models (deviceModels) and a device may be limited to packages (onlyPackages).
 */
export function deviceAllowed(data, packageId, model) {
  const pkg = findPackage(data, packageId);
  const dev = findDevice(data, model);
  if (!dev) return false;
  if (Array.isArray(pkg.deviceModels) && !pkg.deviceModels.includes(dev.model)) return false;
  if (Array.isArray(dev.onlyPackages) && !dev.onlyPackages.includes(pkg.id)) return false;
  return true;
}

export function allowedDevices(data, packageId) {
  return data.devices.filter((d) => deviceAllowed(data, packageId, d.model));
}

/** Does the quote have a yearly subscription row? (Optional for ASATEEL: the "Include LOCATOR Lite software" box.) */
export function hasSubscriptionRow(pkg, input) {
  return pkg.softwareOptional ? !!input.includeSoftware : true;
}

/** Add-on rows are offered unless the package sets "addons": false. */
export function addonsAllowed(pkg) {
  return pkg.addons !== false;
}

/** ASATEEL renewal per vehicle: the form field, else the package default (300). */
export function asateelRenewalOf(pkg, input) {
  if (!pkg.asateel) return null;
  const v = input.asateelRenewal;
  return v === undefined || v === null || v === '' ? (pkg.asateelRenewalPerVehicle ?? 300) : v;
}

/** Default unit Hw price for a device in a package (null when still a placeholder). */
export function deviceDefaultPrice(data, model, packageId) {
  const dev = findDevice(data, model);
  const pkg = findPackage(data, packageId);
  const p = dev && dev.prices ? dev.prices[pkg.id] : undefined;
  if (p === undefined || p === null) return pkg.defaultHw;
  if (isPlaceholder(p)) return null;
  return p;
}

// ---------- the main calculation ----------

/**
 * @param input  form values (see shared/schema.js)
 * @param data   { packages, devices, catalog, texts }
 */
export function computeQuote(input, data) {
  const pkg = findPackage(data, input.packageId);
  const texts = data.texts;
  const vehicles = Math.max(0, toInt(input.vehicles));
  const swFils = toFils(input.swPrice);
  const renewalFils = toFils(input.renewalPrice);

  const deviceInputs = (input.devices || []).filter((d) => d && d.model);
  const addonInputs = addonsAllowed(pkg) ? (input.addons || []).filter((a) => a && (a.itemId || a.description)) : [];
  const withSubscription = hasSubscriptionRow(pkg, input);

  const rows = [];

  // 1. device rows (skipped for Rental: devices are included in the subscription)
  if (!pkg.rental) {
    for (const d of deviceInputs) {
      const dev = findDevice(data, d.model);
      const qty = toInt(d.qty);
      const unit = toFils(d.unitPrice);
      let text;
      if (pkg.deviceRowText) text = (dev && dev[pkg.deviceRowText]) || d.model;
      else if (pkg.asateel) text = (dev && dev.asateelRowText) || (dev && dev.rowText) || d.model;
      else text = (dev && dev.rowText) || d.model;
      rows.push({
        kind: 'device',
        model: d.model,
        label: `GPS Tracking Device – ${d.model}`,
        description: text,
        qty,
        unitFils: unit,
        totalFils: qty * unit,
        recurring: false,
      });
    }
  }

  // 2. subscription row (optional for ASATEEL)
  const monthlyFils = Math.round(swFils / 12);
  if (withSubscription) {
    let subText = texts.subscription[pkg.subscriptionText] || texts.subscription.pro;
    if (pkg.rental) {
      const models = unique(deviceInputs.map((d) => d.model));
      const bullets = (models.length ? models : ['FMC130'])
        .map((m) => {
          const dev = findDevice(data, m);
          return `* ${(dev && dev.rentalBulletText) || m}`;
        })
        .join('\n');
      subText = fill(subText, { deviceBullets: bullets });
    }
    if (pkg.showMonthly) {
      subText += `\n\n${fill(texts.subscription.monthlyLine, { monthly: fmtMoney(monthlyFils) })}`;
    }
    let label = `Annual Subscription – LOCATOR ${pkg.edition}`;
    if (pkg.subscriptionLabel) label = pkg.subscriptionLabel;
    else if (pkg.rental) label = `Annual Subscription – Device (rental) & LOCATOR ${pkg.edition}`;
    rows.push({
      kind: 'subscription',
      label,
      description: subText,
      qty: vehicles,
      unitFils: swFils,
      totalFils: vehicles * swFils,
      recurring: true,
    });
  }

  // 3. add-on rows
  for (const a of addonInputs) {
    const item = a.itemId && a.itemId !== 'custom' ? findCatalogItem(data, a.itemId) : null;
    const qty = toInt(a.qty);
    const unit = toFils(a.unitPrice);
    const description = (a.description && String(a.description).trim()) || (item ? item.description : '');
    rows.push({
      kind: 'addon',
      itemId: item ? item.id : 'custom',
      label: description,
      description: item && item.bold ? `**${description}**` : description,
      qty,
      unitFils: unit,
      totalFils: qty * unit,
      recurring: item ? !!item.recurring : !!a.recurring,
      dashcam: !!(item && item.dashcam),
      note: item && item.note ? fill(item.note, { price: fmtMoney(unit) }) : null,
      hardwareModule: item ? item.hardwareModule : null,
    });
  }

  rows.forEach((r, i) => { r.sn = i + 1; });

  const subtotalFils = rows.reduce((s, r) => s + r.totalFils, 0);
  const vatFils = vatOf(subtotalFils);
  const totalFils = subtotalFils + vatFils;

  // year-2 renewal: subscription (only if there is a yearly row) + ASATEEL + recurring add-ons
  const asateelRenewalFils = pkg.asateel ? toFils(asateelRenewalOf(pkg, input)) : 0;
  const recurringAddonsFils = rows
    .filter((r) => r.kind === 'addon' && r.recurring)
    .reduce((s, r) => s + r.totalFils, 0);
  const subscriptionRenewalFils = withSubscription ? vehicles * renewalFils : 0;
  const renewalPerYearFils = subscriptionRenewalFils + recurringAddonsFils + vehicles * asateelRenewalFils;
  const renewalVatFils = vatOf(renewalPerYearFils);

  // notes under the table
  const notes = [];
  let noteLabel = null; // set for packages that print a single "Note: …" line instead of a lettered list
  if (pkg.asateel && withSubscription) {
    notes.push(fill(texts.notes.asateelRenewal, { asateelRenewal: fmtShort(asateelRenewalFils) }));
    notes.push(fill(texts.notes.asateelLocatorRenewal, { renewal: fmtShort(renewalFils) }));
  } else if (pkg.asateel) {
    notes.push(fill(texts.notes.asateelOnlyRenewal, { asateelRenewal: fmtMoney(asateelRenewalFils) }));
    noteLabel = 'NOTE:';
  } else if (pkg.layout === 'securepath') {
    notes.push(fill(texts.notes.securepathRenewal, { renewal: fmtShort(renewalFils) }));
    noteLabel = 'Note:';
  } else {
    notes.push(fill(texts.notes.renewal, { renewal: fmtMoney(renewalFils) }));
  }
  const seenNotes = new Set();
  for (const r of rows) {
    if (r.note && !seenNotes.has(r.note)) {
      seenNotes.add(r.note);
      notes.push(r.note);
    }
  }
  const hasDashcam = rows.some((r) => r.dashcam);
  if (hasDashcam) notes.push(texts.notes.dashcamStorage);

  // models, hardware modules, cover title
  const models = unique(deviceInputs.filter((d) => pkg.rental || toInt(d.qty) > 0).map((d) => d.model));
  const hardwareModules = [
    fill(texts.terms.modulesDevice, { models: joinAnd(models.length ? models : ['FMC130']) }),
    texts.terms.modulesEngine,
    ...unique(rows.map((r) => r.hardwareModule)),
  ];
  let titleLines;
  let fixedTitle = false; // three equal lines (ASATEEL, SecurePath) instead of title + smaller suffix line
  if (pkg.layout === 'securepath') {
    titleLines = [...texts.coverTitle.securepathLines];
    fixedTitle = true;
  } else if (pkg.asateel) {
    titleLines = [...texts.coverTitle.asateelLines];
    if (hasDashcam) titleLines[titleLines.length - 1] += ` ${texts.coverTitle.dashcamSuffix}`;
    fixedTitle = true;
  } else {
    titleLines = [texts.coverTitle.line1, texts.coverTitle.line2];
    if (hasDashcam) titleLines.push(texts.coverTitle.dashcamSuffix);
  }

  const result = {
    package: pkg,
    layout: pkg.layout || 'standard',
    includeSoftware: withSubscription,
    vehicles,
    rows,
    subtotalFils,
    vatFils,
    totalFils,
    monthlyFils,
    renewalPerYearFils,
    renewalVatFils,
    renewalTotalFils: renewalPerYearFils + renewalVatFils,
    asateelRenewalFils,
    notes,
    noteLabel: notes.length === 1 ? noteLabel : null,
    hasDashcam,
    models,
    hardwareModules,
    titleLines,
    fixedTitle,
    validityDays: pkg.validityDays,
  };
  result.warnings = getWarnings(input, data, result);
  return result;
}

// ---------- warnings ----------

/** Returns [{ level: 'block' | 'warn', code, message }] */
export function getWarnings(input, data, result) {
  const pkg = result.package;
  const out = [];
  const block = (code, message) => out.push({ level: 'block', code, message });
  const warn = (code, message) => out.push({ level: 'warn', code, message });

  if (!String(input.clientName || '').trim()) block('client', 'Client name is required.');
  if (!String(input.contactName || '').trim()) {
    warn('contact', 'No contact name: the letter will say "Dear Team," and "Attn: -".');
  }
  if (result.vehicles < 1) block('vehicles', 'Number of vehicles must be at least 1.');
  if (!cleanInitials(input.initials)) block('initials', 'Reference initials are empty.');

  const devices = (input.devices || []).filter((d) => d && d.model);
  if (!devices.length) block('devices', 'Add at least one device row (it decides the hardware specification page).');

  for (const d of devices) {
    const dev = findDevice(data, d.model);
    if (!dev) {
      block('device-unknown', `Unknown device model "${d.model}".`);
      continue;
    }
    const price = dev.prices ? dev.prices[pkg.id] : undefined;
    if (isPlaceholder(price) || isPlaceholder(dev.specs) || !Array.isArray(dev.specs)) {
      block('device-placeholder', `${dev.model}: price or specification is still "${PLACEHOLDER}" in data/devices.json.`);
    }
    if (pkg.asateel && !dev.asateelRowText) {
      block('device-asateel', `${dev.model} has no ASATEEL row text (not certified for ASATEEL in data/devices.json).`);
    } else if (!deviceAllowed(data, pkg.id, dev.model)) {
      const list = allowedDevices(data, pkg.id).map((x) => x.model);
      block('device-package', `${dev.model} cannot be quoted in ${pkg.name}${list.length ? ` (use ${joinAnd(list)})` : ''}.`);
    }
    if (!pkg.rental && pkg.minHw !== null && pkg.minHw !== undefined && toFils(d.unitPrice) < toFils(pkg.minHw)) {
      warn('hw-min', `${dev.model} Hw price AED ${fmtMoney(toFils(d.unitPrice))} is below the ${pkg.name} minimum of AED ${fmtMoney(toFils(pkg.minHw))}: needs approval.`);
    }
  }

  if (!pkg.rental) {
    const sum = devices.reduce((s, d) => s + toInt(d.qty), 0);
    if (devices.length && sum !== result.vehicles) {
      warn('device-qty', `Device quantities add up to ${sum}, but the number of vehicles is ${result.vehicles}.`);
    }
    if (result.includeSoftware && toFils(input.renewalPrice) !== toFils(input.swPrice)) {
      warn('renewal', `Renewal price (AED ${fmtMoney(toFils(input.renewalPrice))}) differs from the subscription price (AED ${fmtMoney(toFils(input.swPrice))}).`);
    }
  }

  for (const r of result.rows) {
    if (r.kind === 'addon') {
      if (!String(r.label || '').trim()) block('addon-desc', `Add-on row ${r.sn} has no description.`);
      if (r.qty > result.vehicles) warn('addon-qty', `Add-on "${r.label}" quantity (${r.qty}) is above the vehicle count (${result.vehicles}).`);
      if (r.qty < 1) warn('addon-zero', `Add-on "${r.label}" has quantity 0.`);
    }
  }
  return out;
}

export function hasBlocking(warnings) {
  return warnings.some((w) => w.level === 'block');
}
