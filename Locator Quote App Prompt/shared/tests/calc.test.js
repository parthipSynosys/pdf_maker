// Acceptance tests for shared/calc.js. Run with: npm test
import assert from 'assert/strict';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import {
  computeQuote, fmtMoney, padQty, makeInitials, makeRef, makeFileName, formatDate, toFils, vatOf,
} from '../calc.js';
import { parsePasteRequest } from '../paste.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const load = (f) => JSON.parse(readFileSync(path.join(root, 'data', f), 'utf8'));
const data = {
  packages: load('packages.json'),
  devices: load('devices.json'),
  catalog: load('catalog.json'),
  texts: load('texts.json'),
};

let passed = 0;
let failed = 0;
function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`  ok   ${name}`);
  } catch (e) {
    failed += 1;
    console.log(`  FAIL ${name}\n       ${e.message.split('\n').join('\n       ')}`);
  }
}

function quote({ pkg = 'pro', vehicles, hw, sw, renewal, addons = [], devices, model = 'FMC130', includeSoftware, asateelRenewal }) {
  return computeQuote({
    packageId: pkg,
    clientName: 'TEST TRADING LLC',
    contactTitle: 'Mr.',
    contactName: 'Test',
    initials: 'TT',
    vehicles,
    devices: devices || [{ model, qty: vehicles, unitPrice: hw }],
    swPrice: sw,
    renewalPrice: renewal ?? sw,
    addons: addons.map(([itemId, qty, unitPrice]) => ({ itemId, qty, unitPrice })),
    includeSoftware,
    asateelRenewal,
  }, data);
}

function expectTotals(q, subtotal, vat, total) {
  assert.equal(fmtMoney(q.subtotalFils), subtotal, 'subtotal');
  assert.equal(fmtMoney(q.vatFils), vat, 'VAT');
  assert.equal(fmtMoney(q.totalFils), total, 'total');
}

console.log('Acceptance cases');

test('Pro basic: 1 vehicle, Hw 300, Sw 360', () => {
  const q = quote({ vehicles: 1, hw: 300, sw: 360 });
  expectTotals(q, '660.00', '33.00', '693.00');
  assert.deepEqual(q.rows.map((r) => r.sn), [1, 2]);
});

test('Pro + LLS: 10 vehicles, 300, 360, LLS 10 × 800', () => {
  const q = quote({ vehicles: 10, hw: 300, sw: 360, addons: [['lls', 10, 800]] });
  expectTotals(q, '14,600.00', '730.00', '15,330.00');
});

test('Pro + Dashcam: 14 vehicles, 280, 350 + 4 dashcam rows (renewal 5,200)', () => {
  const q = quote({
    vehicles: 14, hw: 280, sw: 350,
    addons: [['dashcam', 2, 850], ['memory-card', 2, 220], ['dashcam-subscription', 2, 150], ['dashcam-installation', 2, 150]],
  });
  expectTotals(q, '11,560.00', '578.00', '12,138.00');
  assert.equal(fmtMoney(q.renewalPerYearFils), '5,200.00', 'renewal');
  assert.equal(q.rows.length, 6);
  assert.ok(q.hasDashcam);
  assert.ok(q.titleLines.join(' ').includes('& Dashcam'));
  assert.ok(q.notes.some((n) => n.startsWith('Storage capacity')));
  assert.equal(q.warnings.filter((w) => w.code === 'hw-min').length, 0, 'no Hw warning at exactly the minimum');
});

test('Lite: 2 vehicles, 270, 320', () => {
  const q = quote({ pkg: 'lite', vehicles: 2, hw: 270, sw: 320 });
  expectTotals(q, '1,180.00', '59.00', '1,239.00');
  assert.ok(q.rows[1].description.includes('(AED 26.67/month × 12 months)'));
});

test('ASATEEL: 1 vehicle, 500, 140 (renewal 440)', () => {
  const q = quote({ pkg: 'asateel', vehicles: 1, hw: 500, sw: 140, includeSoftware: true });
  expectTotals(q, '640.00', '32.00', '672.00');
  assert.equal(fmtMoney(q.renewalPerYearFils), '440.00', 'renewal');
  assert.ok(!q.rows[1].description.includes('/month'), 'no monthly line on ASATEEL');
  assert.equal(q.notes.length, 2);
  assert.ok(q.notes[0].includes('ASATEEL') && q.notes[0].includes('AED 300'));
  assert.ok(q.notes[1].includes('AED 140 + VAT'));
});

test('Lite + iButton: 2 vehicles, 270, 320, pair 2 × 55, extra key 1 × 25', () => {
  const q = quote({ pkg: 'lite', vehicles: 2, hw: 270, sw: 320, addons: [['ibutton-pair', 2, 55], ['ibutton-key', 1, 25]] });
  expectTotals(q, '1,315.00', '65.75', '1,380.75');
  assert.deepEqual(q.rows.map((r) => r.sn), [1, 2, 3, 4]);
  assert.equal(q.notes[1], 'Additional driver key will cost AED 25.00.');
  assert.ok(q.hardwareModules.includes('iButton driver identification'));
});

test('Rental: 1 vehicle, Sw 360, renewal 480', () => {
  const q = quote({ pkg: 'rental', vehicles: 1, hw: 0, sw: 360, renewal: 480 });
  expectTotals(q, '360.00', '18.00', '378.00');
  assert.equal(q.rows.length, 1, 'single combined row');
  assert.equal(q.rows[0].kind, 'subscription');
  assert.ok(q.rows[0].description.includes('Teltonika FMC130'));
  assert.ok(q.notes[0].includes('AED480.00'));
  assert.equal(q.warnings.filter((w) => w.code === 'renewal').length, 0, 'no renewal warning for Rental');
});

test('Pro 26: 26 vehicles, 260, 360 (warning: Hw below minimum)', () => {
  const q = quote({ vehicles: 26, hw: 260, sw: 360 });
  expectTotals(q, '16,120.00', '806.00', '16,926.00');
  assert.ok(q.warnings.some((w) => w.code === 'hw-min' && w.level === 'warn'));
});

console.log('SecurePath Premium and ASATEEL new format');

test('SecurePath Premium: 3 vehicles, FMC150 Hw 300, Sw 390 (renewal 1,170)', () => {
  const q = quote({ pkg: 'securepath', vehicles: 3, hw: 300, sw: 390, model: 'FMC150' });
  expectTotals(q, '2,070.00', '103.50', '2,173.50');
  assert.equal(fmtMoney(q.renewalPerYearFils), '1,170.00', 'renewal');
  assert.deepEqual(q.rows.map((r) => r.kind), ['device', 'subscription']);
  assert.ok(q.rows[0].description.includes('**FMC150 – 4G**') && q.rows[0].description.includes('**SECUREPATH PREMIUM project**'));
  assert.ok(!q.rows[1].description.includes('/month'), 'no monthly figure');
  assert.deepEqual(q.notes, ['Renewal charges from Second Year onwards will be AED390 per vehicle per year.']);
  assert.equal(q.noteLabel, 'Note:');
  assert.equal(q.titleLines.join(' '), 'Proposal for GPS Tracking System as per SECUREPATH (Premium)');
  assert.equal(q.validityDays, 30);
  assert.equal(q.warnings.filter((w) => w.level === 'block').length, 0, 'no blocking problems');
  assert.equal(q.warnings.filter((w) => w.code === 'hw-min').length, 0, 'no Hw warning at the 300 minimum');
});

test('SecurePath: add-ons are ignored, FMC130 is refused, Hw below 300 warns', () => {
  const q = quote({ pkg: 'securepath', vehicles: 1, hw: 290, sw: 390, model: 'FMC150', addons: [['lls', 1, 800]] });
  assert.equal(q.rows.length, 2, 'no add-on row');
  assert.ok(q.warnings.some((w) => w.code === 'hw-min'));
  const wrong = quote({ pkg: 'securepath', vehicles: 1, hw: 300, sw: 390, model: 'FMC130' });
  assert.ok(wrong.warnings.some((w) => w.code === 'device-package' && w.level === 'block'));
  const fmc150InPro = quote({ vehicles: 1, hw: 300, sw: 360, model: 'FMC150' });
  assert.ok(fmc150InPro.warnings.some((w) => w.code === 'device-package' && w.level === 'block'));
});

test('ASATEEL new format: 1 vehicle, Hw 500, checkbox off (renewal 300)', () => {
  const q = quote({ pkg: 'asateel', vehicles: 1, hw: 500, sw: 140 });
  expectTotals(q, '500.00', '25.00', '525.00');
  assert.equal(fmtMoney(q.renewalPerYearFils), '300.00', 'renewal');
  assert.equal(q.rows.length, 1, 'device row only');
  assert.ok(q.rows[0].description.startsWith('Tracking Hardware Device (FMC-130) model is certified for Asateel.'));
  assert.ok(q.rows[0].description.endsWith('[ 3-year free replacement guarantee ]'));
  assert.deepEqual(q.notes, ['ASATEEL Renewal charges from Second year onwards will be AED300.00 (plus VAT) per vehicle per year.']);
  assert.equal(q.noteLabel, 'NOTE:');
  assert.equal(q.titleLines.join(' '), 'Proposal for GPS Tracking System with Asateel Certification');
  assert.equal(q.warnings.filter((w) => w.code === 'renewal').length, 0, 'no Sw/renewal warning without a software row');
});

test('ASATEEL with Lite (existing): 1 vehicle, Hw 500, checkbox on, Sw 140 (renewal 440)', () => {
  const q = quote({ pkg: 'asateel', vehicles: 1, hw: 500, sw: 140, includeSoftware: true });
  expectTotals(q, '640.00', '32.00', '672.00');
  assert.equal(fmtMoney(q.renewalPerYearFils), '440.00', 'renewal');
  assert.equal(q.noteLabel, null, 'two lettered notes');
});

test('ASATEEL new, 4 vehicles: Hw 500, checkbox off (renewal 1,200)', () => {
  const q = quote({ pkg: 'asateel', vehicles: 4, hw: 500, sw: 140 });
  expectTotals(q, '2,000.00', '100.00', '2,100.00');
  assert.equal(fmtMoney(q.renewalPerYearFils), '1,200.00', 'renewal');
});

test('ASATEEL renewal field replaces the hard-coded 300 (notes and renewal total)', () => {
  const off = quote({ pkg: 'asateel', vehicles: 2, hw: 500, sw: 140, asateelRenewal: 350 });
  assert.equal(fmtMoney(off.renewalPerYearFils), '700.00');
  assert.ok(off.notes[0].includes('AED350.00 (plus VAT)'));
  const on = quote({ pkg: 'asateel', vehicles: 2, hw: 500, sw: 140, includeSoftware: true, asateelRenewal: 350 });
  assert.equal(fmtMoney(on.renewalPerYearFils), '980.00');
  assert.ok(on.notes[0].includes('AED 350 + VAT'));
});

console.log('Rules and formatting');

test('mixed device models: 15 × FMC130 + 5 × FMC230 → both in modules line', () => {
  const q = quote({
    vehicles: 20, hw: 300, sw: 360,
    devices: [{ model: 'FMC130', qty: 15, unitPrice: 300 }, { model: 'FMC230', qty: 5, unitPrice: 350 }],
  });
  assert.equal(q.rows.length, 3);
  assert.equal(q.hardwareModules[0], 'Proposed tracker device FMC130 and FMC230');
  assert.ok(q.warnings.some((w) => w.code === 'device-placeholder' && w.level === 'block'), 'FMC230 placeholder blocks');
});

test('device quantities not matching vehicles → warning', () => {
  const q = quote({ vehicles: 5, hw: 300, sw: 360, devices: [{ model: 'FMC130', qty: 4, unitPrice: 300 }] });
  assert.ok(q.warnings.some((w) => w.code === 'device-qty'));
});

test('add-on quantity above vehicle count → warning', () => {
  const q = quote({ vehicles: 1, hw: 300, sw: 360, addons: [['lls', 2, 800]] });
  assert.ok(q.warnings.some((w) => w.code === 'addon-qty'));
});

test('renewal ≠ Sw → warning (not for Rental)', () => {
  assert.ok(quote({ vehicles: 1, hw: 300, sw: 360, renewal: 400 }).warnings.some((w) => w.code === 'renewal'));
});

test('missing client name blocks', () => {
  const q = computeQuote({ packageId: 'pro', clientName: ' ', vehicles: 1, initials: 'X', devices: [{ model: 'FMC130', qty: 1, unitPrice: 300 }], swPrice: 360, renewalPrice: 360 }, data);
  assert.ok(q.warnings.some((w) => w.code === 'client' && w.level === 'block'));
});

test('custom recurring add-on counts towards renewal', () => {
  const q = computeQuote({
    packageId: 'pro', clientName: 'A', vehicles: 2, initials: 'A',
    devices: [{ model: 'FMC130', qty: 2, unitPrice: 300 }], swPrice: 360, renewalPrice: 360,
    addons: [{ itemId: 'custom', description: 'Temperature sensor licence', qty: 2, unitPrice: 100, recurring: true }],
  }, data);
  assert.equal(fmtMoney(q.renewalPerYearFils), '920.00');
});

test('no float drift: 3 × 0.10 + VAT', () => {
  assert.equal(toFils(0.1) * 3, 30);
  assert.equal(vatOf(26315), 1316); // 1315.75 rounds half-up
  assert.equal(fmtMoney(123456789), '1,234,567.89');
});

test('monthly figure: 320 → 26.67, 350 → 29.17', () => {
  assert.equal(fmtMoney(quote({ vehicles: 1, hw: 300, sw: 320 }).monthlyFils), '26.67');
  assert.equal(fmtMoney(quote({ vehicles: 1, hw: 300, sw: 350 }).monthlyFils), '29.17');
});

test('padQty, formatDate', () => {
  assert.equal(padQty(2), '02');
  assert.equal(padQty(14), '14');
  assert.equal(formatDate('2026-12-10'), '10 December 2026');
});

test('initials ignore legal suffixes', () => {
  assert.equal(makeInitials('SINANI SOLAR ENERGY SYSTEMS LLC'), 'SSES');
  assert.equal(makeInitials('Fillit Diesel Trading L.L.C'), 'FDT');
  assert.equal(makeInitials('Cara Jewellers FZC'), 'CJ');
  assert.equal(makeInitials('Acme Co. Ltd'), 'A');
});

test('reference number and file name', () => {
  assert.equal(makeRef('SSES', 4764, '2026-12-10'), 'SSES_4764/12/2026');
  assert.equal(
    makeFileName('SINANI SOLAR ENERGY SYSTEMS L.L.C.', 'SSES', 4764, '2026-12-10'),
    'SINANI_SOLAR_ENERGY_SYSTEMS_LLC-SSES_4764-12-2026.pdf',
  );
});

console.log('Paste-request parser');

test('parses the example request', () => {
  const r = parsePasteRequest([
    'Category : Locator Pro',
    'Client Name : XYZ TRADING LLC',
    'Sales person : Parthip N',
    'Qty : 26 ( FMC 130)',
    'Hw : 260',
    'Sw : 360',
    'Renewal pricing : 360',
    'Contact Name : Ahmed',
    'Addons :',
    '- ibutton pair | 2 | 55',
    '- extra key | 1 | 25',
  ].join('\n'), data);
  const v = r.values;
  assert.equal(v.packageId, 'pro');
  assert.equal(v.clientName, 'XYZ TRADING LLC');
  assert.equal(v.preparedBy, 'Parthip N');
  assert.equal(v.vehicles, 26);
  assert.equal(v.deviceModel, 'FMC130');
  assert.equal(v.hw, 260);
  assert.equal(v.swPrice, 360);
  assert.equal(v.renewalPrice, 360);
  assert.equal(v.contactName, 'Ahmed');
  assert.deepEqual(v.addons, [
    { itemId: 'ibutton-pair', qty: 2, unitPrice: 55, description: '', recurring: false },
    { itemId: 'ibutton-key', qty: 1, unitPrice: 25, description: '', recurring: false },
  ]);
});

test('tolerates typos, spacing and case in keys', () => {
  const r = parsePasteRequest('CATEGORY: asateel\nclient  name:ABC LLC\nRenewel Pricing : 150\nContact name: Ms. Sara\nSalesperson- x', data);
  assert.equal(r.values.packageId, 'asateel');
  assert.equal(r.values.clientName, 'ABC LLC');
  assert.equal(r.values.renewalPrice, 150);
  assert.equal(r.values.contactName, 'Sara');
  assert.equal(r.values.contactTitle, 'Ms.');
  assert.equal(r.ignored.length, 1);
});

test('Category maps SecurePath aliases and the ASATEEL software option', () => {
  const cat = (v) => parsePasteRequest(`Category : ${v}`, data).values;
  for (const v of ['SecurePath', 'Secure Path', 'SecurePath Premium', 'SP Premium', 'securepath premium']) {
    assert.equal(cat(v).packageId, 'securepath', v);
  }
  assert.deepEqual(cat('Asateel'), { packageId: 'asateel', includeSoftware: false });
  assert.deepEqual(cat('Asateel + Lite'), { packageId: 'asateel', includeSoftware: true });
  assert.deepEqual(cat('Asateel with software'), { packageId: 'asateel', includeSoftware: true });
  assert.equal(cat('Locator Pro').packageId, 'pro');
  assert.equal(cat('Locator Pro').includeSoftware, undefined);
  assert.equal(parsePasteRequest('Qty : 3 (FMC 150)', data).values.deviceModel, 'FMC150');
});

test('unknown add-on becomes a custom row', () => {
  const r = parsePasteRequest('Addons:\n- Temperature probe | 3 | 120', data);
  assert.deepEqual(r.values.addons[0], { itemId: 'custom', description: 'Temperature probe', qty: 3, unitPrice: 120, recurring: false });
});

console.log(`\n${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
