// "Paste request" parser: turns a salesperson's message into form values.
// Lines are split on the first colon; keys are matched case-insensitively,
// ignoring spacing and small typos. Lines starting with "-" are add-ons:
// "name | qty | price", matched against catalog aliases.

const FIELD_ALIASES = {
  packageId: ['category', 'package', 'product', 'plan', 'type', 'solution'],
  clientName: ['clientname', 'client', 'company', 'companyname', 'customer', 'customername'],
  preparedBy: ['salesperson', 'preparedby', 'sales', 'salesman', 'salesexecutive', 'salesrep'],
  vehicles: ['qty', 'quantity', 'vehicles', 'noofvehicles', 'numberofvehicles', 'vehiclecount', 'units', 'nos'],
  hw: ['hw', 'hardware', 'hardwareprice', 'hwprice', 'deviceprice', 'device', 'hardwarecost'],
  swPrice: ['sw', 'software', 'softwareprice', 'swprice', 'subscription', 'subscriptionprice', 'annualsubscription'],
  renewalPrice: ['renewal', 'renewalpricing', 'renewalprice', 'renewalcharges', 'renewalcost'],
  contactName: ['contactname', 'contact', 'contactperson', 'attn', 'attention'],
  region: ['region', 'emirate', 'area', 'location', 'city'],
  source: ['source', 'leadsource', 'lead'],
  contactNumber: ['contactnumber', 'contactno', 'phone', 'phonenumber', 'mobile', 'mobilenumber', 'tel', 'number'],
  contactEmail: ['email', 'contactemail', 'emailid', 'mail'],
  date: ['date', 'quotedate'],
  addons: ['addons', 'addon', 'extras', 'accessories', 'addonitems', 'additionalitems'],
};

const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');

export function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const cur = [i];
    for (let j = 1; j <= b.length; j += 1) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

function allowedDistance(len) {
  if (len <= 3) return 0;
  if (len <= 6) return 1;
  if (len <= 10) return 2;
  return 3;
}

function matchField(rawKey) {
  const key = norm(rawKey);
  if (!key) return null;
  let best = null;
  for (const [field, aliases] of Object.entries(FIELD_ALIASES)) {
    for (const alias of aliases) {
      const d = levenshtein(key, alias);
      if (d <= allowedDistance(alias.length) && (!best || d < best.d)) best = { field, d };
    }
  }
  return best ? best.field : null;
}

function firstNumber(value) {
  const m = /-?\d[\d,]*(?:\.\d+)?/.exec(String(value));
  return m ? Number(m[0].replace(/,/g, '')) : null;
}

/** "Asateel + Lite" / "Asateel with software" -> the "Include LOCATOR Lite software" box is ticked. */
function asateelWithSoftware(value) {
  return /lite|light|software|locator/.test(norm(value));
}

function matchPackage(value, data) {
  const v = norm(value);
  if (!v) return null;
  // SecurePath, Secure Path, SecurePath Premium, SP Premium
  if (v.includes('securepath') || v.includes('sppremium') || v.includes('securpath')) return 'securepath';
  if (v.includes('asateel') || v.includes('asatel') || v.includes('itc')) return 'asateel';
  if (v.includes('rent')) return 'rental';
  if (v.includes('lite') || v.includes('light')) return 'lite';
  if (v.includes('pro')) return 'pro';
  let best = null;
  for (const p of data.packages) {
    const d = levenshtein(v, norm(p.name));
    if (!best || d < best.d) best = { id: p.id, d };
  }
  return best && best.d <= 3 ? best.id : null;
}

function matchDeviceModel(value, data) {
  const v = norm(value).toUpperCase();
  const dev = data.devices.find((d) => v.includes(norm(d.model).toUpperCase()));
  return dev ? dev.model : null;
}

function splitTitle(value) {
  const m = /^\s*(mr|mrs|ms|miss|dr)\.?\s+(.*)$/i.exec(String(value));
  if (!m) return { name: String(value).trim(), title: null };
  const t = m[1].toLowerCase();
  return { name: m[2].trim(), title: t === 'mr' || t === 'dr' ? 'Mr.' : 'Ms.' };
}

/** Find the catalog item for a free-text add-on name, or null. */
export function matchCatalogItem(name, data) {
  const n = norm(name);
  if (!n) return null;
  let best = null;
  const consider = (item, score) => {
    if (!best || score < best.score) best = { item, score };
  };
  for (const item of data.catalog) {
    const candidates = [item.id, item.description, ...(item.aliases || [])].map(norm).filter(Boolean);
    for (const c of candidates) {
      if (c === n) consider(item, 0);
      const d = levenshtein(n, c);
      if (d <= allowedDistance(c.length)) consider(item, 1 + d);
      // containment (e.g. "ibutton pair x2" contains "ibuttonpair"); prefer longer aliases
      if (c.length >= 4 && (n.includes(c) || (n.length >= 4 && c.includes(n)))) consider(item, 10 + Math.max(0, 40 - c.length) / 100);
    }
  }
  return best ? best.item : null;
}

function parseAddonLine(line, data) {
  const body = line.replace(/^\s*[-•*–]\s*/, '');
  const parts = body.split('|').map((p) => p.trim());
  const name = parts[0] || '';
  const qty = parts[1] !== undefined && firstNumber(parts[1]) !== null ? Math.trunc(firstNumber(parts[1])) : 1;
  const price = parts[2] !== undefined ? firstNumber(parts[2]) : null;
  const item = matchCatalogItem(name, data);
  if (item) {
    return { itemId: item.id, qty, unitPrice: price ?? item.price, description: '', recurring: false };
  }
  return { itemId: 'custom', description: name, qty, unitPrice: price ?? 0, recurring: false };
}

/**
 * @returns {{ values: object, ignored: string[], recognized: string[] }}
 *   values only contains the fields that were found in the text.
 */
export function parsePasteRequest(text, data) {
  const values = {};
  const ignored = [];
  const recognized = [];
  const lines = String(text || '').split(/\r?\n/);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (/^[-•*–]/.test(line)) {
      values.addons = values.addons || [];
      values.addons.push(parseAddonLine(line, data));
      continue;
    }

    const idx = line.indexOf(':');
    if (idx < 0) {
      ignored.push(line);
      continue;
    }
    const key = line.slice(0, idx);
    const value = line.slice(idx + 1).trim();
    const field = matchField(key);
    if (!field) {
      ignored.push(line);
      continue;
    }
    recognized.push(field);

    switch (field) {
      case 'packageId': {
        const id = matchPackage(value, data);
        if (id) values.packageId = id;
        else ignored.push(line);
        if (id === 'asateel') values.includeSoftware = asateelWithSoftware(value);
        break;
      }
      case 'vehicles': {
        const n = firstNumber(value);
        if (n !== null) values.vehicles = Math.trunc(n);
        const model = matchDeviceModel(value, data);
        if (model) values.deviceModel = model;
        break;
      }
      case 'hw':
      case 'swPrice':
      case 'renewalPrice': {
        const n = firstNumber(value);
        if (n !== null) values[field] = n;
        break;
      }
      case 'contactName': {
        const { name, title } = splitTitle(value);
        values.contactName = name;
        if (title) values.contactTitle = title;
        break;
      }
      case 'date': {
        const m = /(\d{4})-(\d{1,2})-(\d{1,2})/.exec(value) || null;
        const m2 = /(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})/.exec(value) || null;
        if (m) values.date = `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
        else if (m2) values.date = `${m2[3]}-${m2[2].padStart(2, '0')}-${m2[1].padStart(2, '0')}`;
        break;
      }
      case 'addons': {
        values.addons = values.addons || [];
        // "Addons : ibutton pair | 2 | 55" on the same line
        if (value) values.addons.push(parseAddonLine(value, data));
        break;
      }
      default:
        values[field] = value;
    }
  }
  return { values, ignored, recognized };
}
