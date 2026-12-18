// Renders one sample PDF per package into an output folder, without using the
// serial counter or the quote log. Usage: node server/scripts/render-samples.js [outDir]
import { promises as fs } from 'fs';
import path from 'path';
import { loadData } from '../src/data.js';
import { renderQuotePdf, closeBrowser } from '../src/pdf.js';
import { computeQuote, makeRef } from '../../shared/calc.js';

const outDir = path.resolve(process.argv[2] || 'samples');

const base = {
  clientName: 'SAMPLE TRADING LLC',
  contactTitle: 'Mr.',
  contactName: 'Sample Contact',
  preparedBy: 'Sales Person',
  date: '2026-12-10',
  initials: 'ST',
};

const samples = {
  pro: { ...base, packageId: 'pro', vehicles: 1, devices: [{ model: 'FMC130', qty: 1, unitPrice: 300 }], swPrice: 360, renewalPrice: 360, addons: [] },
  'lite-ibutton': {
    ...base, packageId: 'lite', vehicles: 2, devices: [{ model: 'FMC130', qty: 2, unitPrice: 270 }], swPrice: 320, renewalPrice: 320,
    addons: [{ itemId: 'ibutton-pair', qty: 2, unitPrice: 55 }, { itemId: 'ibutton-key', qty: 1, unitPrice: 25 }],
  },
  'pro-dashcam': {
    ...base, packageId: 'pro', vehicles: 14, devices: [{ model: 'FMC130', qty: 14, unitPrice: 280 }], swPrice: 350, renewalPrice: 350,
    addons: [
      { itemId: 'dashcam', qty: 2, unitPrice: 850 }, { itemId: 'memory-card', qty: 2, unitPrice: 220 },
      { itemId: 'dashcam-subscription', qty: 2, unitPrice: 150 }, { itemId: 'dashcam-installation', qty: 2, unitPrice: 150 },
      { itemId: 'lls', qty: 4, unitPrice: 800 }, { itemId: 'ibutton-pair', qty: 14, unitPrice: 55 },
    ],
  },
  asateel: { ...base, packageId: 'asateel', vehicles: 1, devices: [{ model: 'FMC130', qty: 1, unitPrice: 500 }], swPrice: 140, renewalPrice: 140, addons: [], asateelRenewal: 300 },
  'asateel-lite': {
    ...base, packageId: 'asateel', vehicles: 1, devices: [{ model: 'FMC130', qty: 1, unitPrice: 500 }], swPrice: 140, renewalPrice: 140, addons: [],
    includeSoftware: true, asateelRenewal: 300,
  },
  securepath: { ...base, packageId: 'securepath', vehicles: 3, devices: [{ model: 'FMC150', qty: 3, unitPrice: 300 }], swPrice: 390, renewalPrice: 390, addons: [] },
  rental: { ...base, contactName: '', packageId: 'rental', vehicles: 1, devices: [{ model: 'FMC130', qty: 1, unitPrice: 0 }], swPrice: 360, renewalPrice: 480, addons: [] },
};

const data = await loadData();
await fs.mkdir(outDir, { recursive: true });
try {
  for (const [name, input] of Object.entries(samples)) {
    const result = computeQuote(input, data);
    const ref = makeRef(input.initials, 9999, input.date);
    const pdf = await renderQuotePdf({ input, result, data, ref });
    const file = path.join(outDir, `${name}.pdf`);
    await fs.writeFile(file, pdf);
    console.log(`${file}  (${(pdf.length / 1024).toFixed(0)} KB)`);
  }
} finally {
  await closeBrowser();
}
