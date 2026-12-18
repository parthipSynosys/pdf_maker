import {
  findPackage, findCatalogItem, deviceDefaultPrice, makeInitials, todayIso, toInt,
  allowedDevices, deviceAllowed, addonsAllowed,
} from '@shared/calc.js';

let uid = 0;
export const newId = () => `r${Date.now().toString(36)}${(uid += 1)}`;

const priceOrBlank = (p) => (p === null || p === undefined ? '' : String(p));

/** The requested model if this package allows it, else the package's first allowed model. */
function pickModel(data, packageId, model) {
  if (model && deviceAllowed(data, packageId, model)) return model;
  const allowed = allowedDevices(data, packageId);
  return (allowed[0] || data.devices[0]).model;
}

export function newDeviceRow(data, packageId, model = 'FMC130', qty = 1) {
  const m = pickModel(data, packageId, model);
  return { id: newId(), model: m, qty: String(qty), unitPrice: priceOrBlank(deviceDefaultPrice(data, m, packageId)) };
}

export function newAddonRow(data, itemId) {
  const item = itemId && itemId !== 'custom' ? findCatalogItem(data, itemId) : null;
  const first = item || data.catalog[0];
  const id = itemId === 'custom' ? 'custom' : first.id;
  return {
    id: newId(),
    itemId: id,
    description: '',
    qty: '1',
    unitPrice: id === 'custom' ? '' : String(first.price),
    recurring: false,
  };
}

export function initialForm(data) {
  const pkg = data.packages[0];
  return {
    packageId: pkg.id,
    clientName: '',
    contactTitle: 'Mr.',
    contactName: '',
    preparedBy: '',
    date: todayIso(),
    vehicles: '1',
    devices: [newDeviceRow(data, pkg.id, 'FMC130', 1)],
    swPrice: String(pkg.defaultSw),
    renewalPrice: String(pkg.defaultRenewal ?? pkg.defaultSw),
    addons: [],
    includeSoftware: false,
    asateelRenewal: '',
    initials: '',
    initialsEdited: false,
    region: '',
    source: '',
    contactNumber: '',
    contactEmail: '',
  };
}

/** Switch package: prices go back to that package's defaults; devices the package can't use are swapped. */
export function applyPackage(form, packageId, data) {
  const pkg = findPackage(data, packageId);
  return {
    ...form,
    packageId: pkg.id,
    swPrice: String(pkg.defaultSw),
    renewalPrice: String(pkg.defaultRenewal ?? pkg.defaultSw),
    includeSoftware: false,
    asateelRenewal: pkg.asateel ? String(pkg.asateelRenewalPerVehicle ?? 300) : '',
    devices: form.devices.map((d) => {
      const model = pickModel(data, pkg.id, d.model);
      return { ...d, model, unitPrice: priceOrBlank(deviceDefaultPrice(data, model, pkg.id)) };
    }),
  };
}

/** Field update with the "linked" defaults (vehicles → single device qty, Sw → renewal, client → initials). */
export function updateField(form, field, value, data) {
  const next = { ...form, [field]: value };
  if (field === 'vehicles' && form.devices.length === 1 && toInt(form.devices[0].qty) === toInt(form.vehicles)) {
    next.devices = [{ ...form.devices[0], qty: value }];
  }
  if (field === 'swPrice') {
    const pkg = findPackage(data, form.packageId);
    if (!pkg.rental && String(form.renewalPrice) === String(form.swPrice)) next.renewalPrice = value;
  }
  if (field === 'clientName' && !form.initialsEdited) next.initials = makeInitials(value);
  if (field === 'initials') {
    next.initials = String(value).toUpperCase().replace(/[^A-Z0-9]/g, '');
    next.initialsEdited = true;
  }
  return next;
}

export function updateDevice(form, id, patch, data) {
  return {
    ...form,
    devices: form.devices.map((d) => {
      if (d.id !== id) return d;
      const nd = { ...d, ...patch };
      if (patch.model && patch.model !== d.model) {
        nd.unitPrice = priceOrBlank(deviceDefaultPrice(data, patch.model, form.packageId));
      }
      return nd;
    }),
  };
}

export function updateAddon(form, id, patch, data) {
  return {
    ...form,
    addons: form.addons.map((a) => {
      if (a.id !== id) return a;
      const na = { ...a, ...patch };
      if (patch.itemId && patch.itemId !== a.itemId) {
        const item = findCatalogItem(data, patch.itemId);
        na.unitPrice = item ? String(item.price) : '';
        na.description = '';
        na.recurring = false;
      }
      return na;
    }),
  };
}

/** Apply values from the paste-request parser. Returns the new form. */
export function applyPaste(form, values, data) {
  let next = { ...form };
  if (values.packageId) next = applyPackage(next, values.packageId, data);
  if (values.includeSoftware !== undefined) next.includeSoftware = !!values.includeSoftware;
  for (const f of ['clientName', 'preparedBy', 'date', 'contactTitle']) {
    if (values[f] !== undefined) next[f] = String(values[f]);
  }
  if (values.contactName !== undefined) next.contactName = values.contactName;
  if (values.clientName !== undefined) {
    next.initials = makeInitials(values.clientName);
    next.initialsEdited = false;
  }
  if (values.vehicles !== undefined) next.vehicles = String(values.vehicles);
  if (values.swPrice !== undefined) {
    next.swPrice = String(values.swPrice);
    if (values.renewalPrice === undefined && !findPackage(data, next.packageId).rental) next.renewalPrice = String(values.swPrice);
  }
  if (values.renewalPrice !== undefined) next.renewalPrice = String(values.renewalPrice);

  if (values.vehicles !== undefined || values.hw !== undefined || values.deviceModel) {
    const model = values.deviceModel || (next.devices[0] && next.devices[0].model) || 'FMC130';
    const row = newDeviceRow(data, next.packageId, model, toInt(next.vehicles) || 1);
    if (values.hw !== undefined) row.unitPrice = String(values.hw);
    next.devices = [row];
  }
  if (values.addons) {
    next.addons = values.addons.map((a) => ({
      id: newId(),
      itemId: a.itemId,
      description: a.description || '',
      qty: String(a.qty),
      unitPrice: String(a.unitPrice),
      recurring: !!a.recurring,
    }));
  }
  return next;
}

/** Form state -> API payload (matches shared/schema.js). */
export function toPayload(form, data) {
  const pkg = data ? findPackage(data, form.packageId) : null;
  const payload = {
    packageId: form.packageId,
    clientName: form.clientName,
    contactTitle: form.contactTitle,
    contactName: form.contactName,
    preparedBy: form.preparedBy,
    date: form.date,
    vehicles: form.vehicles,
    devices: form.devices.map(({ model, qty, unitPrice }) => ({ model, qty, unitPrice: unitPrice === '' ? 0 : unitPrice })),
    swPrice: form.swPrice,
    renewalPrice: form.renewalPrice,
    // packages without add-ons (SecurePath) send none, so hidden rows never reach the PDF or the log
    addons: pkg && !addonsAllowed(pkg) ? [] : form.addons.map(({ itemId, description, qty, unitPrice, recurring }) => ({
      itemId, description, qty, unitPrice: unitPrice === '' ? 0 : unitPrice, recurring,
    })),
    initials: form.initials,
    region: form.region,
    source: form.source,
    contactNumber: form.contactNumber,
    contactEmail: form.contactEmail,
  };
  if (pkg && pkg.asateel) {
    payload.includeSoftware = !!form.includeSoftware;
    if (form.asateelRenewal !== '') payload.asateelRenewal = form.asateelRenewal;
  }
  return payload;
}
