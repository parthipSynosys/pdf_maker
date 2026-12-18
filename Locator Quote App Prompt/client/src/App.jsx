import React, { useEffect, useMemo, useState } from 'react';
import {
  computeQuote, hasBlocking, fmtMoney, padQty, makeRef, formatDate, findPackage, isPlaceholder,
  allowedDevices, addonsAllowed,
} from '@shared/calc.js';
import { parsePasteRequest } from '@shared/paste.js';
import { quoteInputSchema, describeIssues } from '@shared/schema.js';
import { loadReferenceData, fetchNextSerial, generatePdf } from './api.js';
import {
  initialForm, applyPackage, updateField, updateDevice, updateAddon, applyPaste, toPayload,
  newDeviceRow, newAddonRow,
} from './formState.js';

export default function App() {
  const [data, setData] = useState(null);
  const [nextSerial, setNextSerial] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState(null);

  useEffect(() => {
    loadReferenceData()
      .then(({ data: d, nextSerial: s }) => {
        setData(d);
        setNextSerial(s);
        setForm(initialForm(d));
      })
      .catch((e) => setLoadError(`Could not reach the server (${e.message}). Is "npm run dev" running?`));
  }, []);

  if (loadError) return <div className="boot error">{loadError}</div>;
  if (!data || !form) return <div className="boot">Loading…</div>;

  return (
    <QuoteForm
      data={data}
      form={form}
      setForm={setForm}
      nextSerial={nextSerial}
      refreshSerial={() => fetchNextSerial().then(setNextSerial).catch(() => {})}
    />
  );
}

function QuoteForm({ data, form, setForm, nextSerial, refreshSerial }) {
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(null); // { kind: 'ok' | 'error', text, list? }

  const pkg = findPackage(data, form.packageId);
  const result = useMemo(() => computeQuote(toPayload(form, data), data), [form, data]);
  const blocks = result.warnings.filter((w) => w.level === 'block');
  const warns = result.warnings.filter((w) => w.level === 'warn');

  // any change after confirming means the user has to look at the warnings again
  const warnKey = warns.map((w) => w.message).join('|');
  useEffect(() => { setConfirm(false); }, [warnKey]);

  const set = (field) => (e) => setForm((f) => updateField(f, field, e.target.value, data));

  const ref = makeRef(form.initials, nextSerial ?? '…', form.date);

  async function onGenerate() {
    setStatus(null);
    const payload = toPayload(form, data);
    const parsed = quoteInputSchema.safeParse(payload);
    if (!parsed.success) {
      setStatus({ kind: 'error', text: 'Please fix these fields:', list: describeIssues(parsed.error) });
      return;
    }
    setBusy(true);
    try {
      const { fileName, ref: finalRef } = await generatePdf({ ...payload, confirmWarnings: confirm });
      setStatus({ kind: 'ok', text: `Downloaded ${fileName} (Ref ${finalRef}).` });
      refreshSerial();
    } catch (e) {
      setStatus({
        kind: 'error',
        text: e.message,
        list: [...(e.issues || []), ...(e.warnings || []).map((w) => w.message)],
      });
    } finally {
      setBusy(false);
    }
  }

  const canGenerate = !busy && !hasBlocking(result.warnings) && (warns.length === 0 || confirm);

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand"><span className="logo">LOC<span className="logo-a">A</span>TOR</span><span className="brand-sub">Quotation Generator</span></div>
        <div className="topbar-ref">Next ref <strong>{ref}</strong></div>
      </header>

      <main className="layout">
        <div className="form-col">
          <PastePanel data={data} setForm={setForm} />

          <Section title="Package & client">
            <div className="grid g2">
              <Field label="Package">
                <select value={form.packageId} onChange={(e) => setForm((f) => applyPackage(f, e.target.value, data))}>
                  {data.packages.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </Field>
              <Field label="Date" hint={formatDate(form.date)}>
                <input type="date" value={form.date} onChange={set('date')} />
              </Field>
            </div>
            <Field label="Client name" required>
              <input value={form.clientName} onChange={set('clientName')} placeholder="e.g. SINANI SOLAR ENERGY SYSTEMS LLC" />
            </Field>
            <div className="grid g-contact">
              <Field label="Title">
                <select value={form.contactTitle} onChange={set('contactTitle')}>
                  <option>Mr.</option><option>Ms.</option>
                </select>
              </Field>
              <Field label="Contact name" hint={form.contactName.trim() ? `Dear ${form.contactTitle} ${form.contactName.trim()},` : 'Empty → “Dear Team,” and “Attn: -”'}>
                <input value={form.contactName} onChange={set('contactName')} placeholder="e.g. Jaison" />
              </Field>
            </div>
            <Field label="Prepared by">
              <input value={form.preparedBy} onChange={set('preparedBy')} placeholder="Salesperson name" />
            </Field>
          </Section>

          <Section title="Vehicles & pricing">
            <div className="grid g3">
              <Field label="Number of vehicles">
                <input type="number" min="1" step="1" value={form.vehicles} onChange={set('vehicles')} />
              </Field>
              {result.includeSoftware && (
                <>
                  <Field
                    label={pkg.asateel ? 'LOCATOR Lite / vehicle / year (Sw)' : 'Subscription / vehicle / year (Sw)'}
                    hint={pkg.showMonthly ? `AED ${fmtMoney(result.monthlyFils)}/month` : null}
                  >
                    <MoneyInput value={form.swPrice} onChange={set('swPrice')} />
                  </Field>
                  <Field label={pkg.asateel ? 'LOCATOR renewal / vehicle / year' : 'Renewal / vehicle / year'}>
                    <MoneyInput value={form.renewalPrice} onChange={set('renewalPrice')} />
                  </Field>
                </>
              )}
            </div>

            {pkg.softwareOptional && (
              <div className="grid g3 software-option">
                <label className="check software-check">
                  <input
                    type="checkbox"
                    checked={!!form.includeSoftware}
                    onChange={(e) => setForm((f) => ({ ...f, includeSoftware: e.target.checked }))}
                  />
                  {pkg.softwareOptionLabel || 'Include software'}
                </label>
                {pkg.asateel && (
                  <Field label="ASATEEL renewal per vehicle" hint="Printed in the note; counted in the year-2 renewal">
                    <MoneyInput value={form.asateelRenewal} onChange={set('asateelRenewal')} />
                  </Field>
                )}
              </div>
            )}

            <div className="subhead">
              <span>{pkg.rental ? 'Devices supplied on rental (not priced; used for the device text and specs)' : 'Device rows'}</span>
              <button type="button" className="link" onClick={() => setForm((f) => ({ ...f, devices: [...f.devices, newDeviceRow(data, f.packageId, null, 0)] }))}>+ Add device row</button>
            </div>
            <div className="rows">
              {form.devices.map((d) => {
                const dev = data.devices.find((x) => x.model === d.model);
                const pending = dev && (isPlaceholder(dev.specs) || isPlaceholder(dev.prices && dev.prices[pkg.id]));
                const options = allowedDevices(data, pkg.id);
                if (dev && !options.includes(dev)) options.push(dev);
                return (
                  <div className={`row-line device${pkg.rental ? ' no-price' : ''}`} key={d.id}>
                    <select value={d.model} onChange={(e) => setForm((f) => updateDevice(f, d.id, { model: e.target.value }, data))}>
                      {options.map((x) => <option key={x.model} value={x.model}>{x.label || x.model}</option>)}
                    </select>
                    <label className="mini">Qty<input type="number" min="0" step="1" value={d.qty} onChange={(e) => setForm((f) => updateDevice(f, d.id, { qty: e.target.value }, data))} /></label>
                    {!pkg.rental && (
                      <label className="mini">Hw AED<MoneyInput value={d.unitPrice} onChange={(e) => setForm((f) => updateDevice(f, d.id, { unitPrice: e.target.value }, data))} /></label>
                    )}
                    <button type="button" className="icon" title="Remove row" disabled={form.devices.length === 1}
                      onClick={() => setForm((f) => ({ ...f, devices: f.devices.filter((x) => x.id !== d.id) }))}>×</button>
                    {pending && <div className="row-flag">Price or specs for {d.model} are still “TO BE PROVIDED” in data/devices.json</div>}
                  </div>
                );
              })}
            </div>
          </Section>

          {addonsAllowed(pkg) && (
          <Section title="Add-ons">
            <div className="rows">
              {form.addons.length === 0 && <p className="empty">No add-ons. Use the buttons below to add iButton, fuel sensor, dashcam…</p>}
              {form.addons.map((a) => {
                const item = data.catalog.find((c) => c.id === a.itemId);
                return (
                  <div className={`row-line addon${a.itemId === 'custom' ? ' custom' : ''}`} key={a.id}>
                    <select value={a.itemId} onChange={(e) => setForm((f) => updateAddon(f, a.id, { itemId: e.target.value }, data))}>
                      {data.catalog.map((c) => <option key={c.id} value={c.id}>{c.description}</option>)}
                      <option value="custom">Custom item…</option>
                    </select>
                    <label className="mini">Qty<input type="number" min="0" step="1" value={a.qty} onChange={(e) => setForm((f) => updateAddon(f, a.id, { qty: e.target.value }, data))} /></label>
                    <label className="mini">AED<MoneyInput value={a.unitPrice} onChange={(e) => setForm((f) => updateAddon(f, a.id, { unitPrice: e.target.value }, data))} /></label>
                    <button type="button" className="icon" title="Remove add-on" onClick={() => setForm((f) => ({ ...f, addons: f.addons.filter((x) => x.id !== a.id) }))}>×</button>
                    {a.itemId === 'custom' ? (
                      <div className="custom-extra">
                        <input placeholder="Description printed in the table" value={a.description} onChange={(e) => setForm((f) => updateAddon(f, a.id, { description: e.target.value }, data))} />
                        <label className="check"><input type="checkbox" checked={a.recurring} onChange={(e) => setForm((f) => updateAddon(f, a.id, { recurring: e.target.checked }, data))} /> Recurring yearly</label>
                      </div>
                    ) : item && item.recurring ? <div className="row-tag">Recurring yearly (counted in renewal)</div> : null}
                  </div>
                );
              })}
            </div>
            <div className="chip-bar">
              {data.catalog.map((c) => (
                <button type="button" key={c.id} className="chip" onClick={() => setForm((f) => ({ ...f, addons: [...f.addons, newAddonRow(data, c.id)] }))}>
                  + {shortName(c.description)}
                </button>
              ))}
              <button type="button" className="chip ghost" onClick={() => setForm((f) => ({ ...f, addons: [...f.addons, newAddonRow(data, 'custom')] }))}>+ Custom item</button>
            </div>
          </Section>
          )}

          <Section title="Reference number">
            <div className="grid g-ref">
              <Field label="Initials" hint="From the client name, legal suffixes ignored. Editable.">
                <input value={form.initials} onChange={set('initials')} maxLength={12} />
              </Field>
              <Field label="Reference No (serial is assigned when the PDF is generated)">
                <input value={ref} readOnly className="readonly" />
              </Field>
            </div>
          </Section>
        </div>

        <aside className="summary-col">
          <div className="summary">
            <h2>Live quote <span className="pkg-tag">{pkg.name}</span></h2>
            <table className="sum-table">
              <thead><tr><th>SN</th><th>Description</th><th>Qty</th><th>Unit</th><th>Total</th></tr></thead>
              <tbody>
                {result.rows.map((r) => (
                  <tr key={r.sn}>
                    <td>{r.sn}</td>
                    <td className="lbl">{r.label}{r.recurring && r.kind === 'addon' ? <span className="rec">yearly</span> : null}</td>
                    <td>{padQty(r.qty)}</td>
                    <td className="num">{fmtMoney(r.unitFils)}</td>
                    <td className="num">{fmtMoney(r.totalFils)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="totals">
              <dt>Subtotal</dt><dd>{fmtMoney(result.subtotalFils)}</dd>
              <dt>VAT 5%</dt><dd>{fmtMoney(result.vatFils)}</dd>
              <dt className="grand">Total with VAT</dt><dd className="grand">AED {fmtMoney(result.totalFils)}</dd>
            </dl>
            <dl className="totals minor">
              {result.includeSoftware && pkg.showMonthly && <><dt>Monthly (Sw ÷ 12)</dt><dd>AED {fmtMoney(result.monthlyFils)}</dd></>}
              <dt>Year-2 renewal / year</dt><dd>AED {fmtMoney(result.renewalPerYearFils)} + VAT</dd>
              <dt>Year-2 renewal with VAT</dt><dd>AED {fmtMoney(result.renewalTotalFils)}</dd>
            </dl>

            <details className="notes-preview">
              <summary>Notes printed under the table ({result.notes.length})</summary>
              <ol type="a">{result.notes.map((n) => <li key={n}>{n.replace(/\*\*/g, '')}</li>)}</ol>
            </details>

            {(blocks.length > 0 || warns.length > 0) && (
              <ul className="warnings">
                {blocks.map((w) => <li key={w.message} className="block">{w.message}</li>)}
                {warns.map((w) => <li key={w.message} className="warn">{w.message}</li>)}
              </ul>
            )}
            {warns.length > 0 && blocks.length === 0 && (
              <label className="check confirm">
                <input type="checkbox" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} />
                I have checked the warnings: generate anyway
              </label>
            )}

            <button type="button" className="primary" disabled={!canGenerate} onClick={onGenerate}>
              {busy ? 'Generating PDF…' : 'Generate PDF'}
            </button>

            {status && (
              <div className={`status ${status.kind}`}>
                {status.text}
                {status.list && status.list.length > 0 && <ul>{status.list.map((s) => <li key={s}>{s}</li>)}</ul>}
              </div>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}

function PastePanel({ data, setForm }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [report, setReport] = useState(null);

  function apply() {
    const { values, ignored } = parsePasteRequest(text, data);
    const count = Object.keys(values).length;
    setForm((f) => applyPaste(f, values, data));
    setReport({ count, ignored });
  }

  return (
    <section className={`card paste${open ? ' open' : ''}`}>
      <button type="button" className="card-toggle" onClick={() => setOpen((o) => !o)}>
        <span>Paste request</span><span className="muted">Fill the form from a sales message</span><span className="chev">{open ? '−' : '+'}</span>
      </button>
      {open && (
        <div className="card-body">
          <textarea
            rows={9}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={'Category : Locator Pro\nClient Name : XYZ TRADING LLC\nSales person : Parthip N\nQty : 26 ( FMC 130)\nHw : 260\nSw : 360\nRenewal pricing : 360\nContact Name : Ahmed\nAddons :\n- ibutton pair | 2 | 55\n- extra key | 1 | 25'}
          />
          <div className="paste-actions">
            <button type="button" className="secondary" onClick={apply} disabled={!text.trim()}>Fill form</button>
            {report && (
              <span className="muted">
                Filled {report.count} field{report.count === 1 ? '' : 's'}.
                {report.ignored.length > 0 && <> Not understood: {report.ignored.map((l) => `“${l}”`).join(', ')}</>}
              </span>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function Section({ title, children }) {
  return (
    <section className="card">
      <h3 className="card-title">{title}</h3>
      <div className="card-body">{children}</div>
    </section>
  );
}

function Field({ label, hint, required, children }) {
  return (
    <label className="field">
      <span className="field-label">{label}{required && <span className="req">*</span>}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

function MoneyInput({ value, onChange }) {
  return <input type="number" min="0" step="0.01" inputMode="decimal" value={value} onChange={onChange} />;
}

function shortName(description) {
  const map = [
    [/iButton pair/i, 'iButton pair'],
    [/Additional driver key/i, 'Extra iButton key'],
    [/fuel sensor/i, 'Fuel sensor (LLS)'],
    [/^Dashcam with/i, 'Dashcam'],
    [/storage card/i, 'Memory card'],
    [/yearly subscription/i, 'Dashcam subscription'],
    [/installation/i, 'Dashcam installation'],
  ];
  const hit = map.find(([re]) => re.test(description));
  return hit ? hit[1] : description.split(/[,(]/)[0].trim();
}
