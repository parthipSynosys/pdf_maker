async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status} ${res.statusText}`);
  return res.json();
}

export async function loadReferenceData() {
  const [packages, devices, catalog, texts, meta] = await Promise.all([
    getJson('/api/packages'),
    getJson('/api/devices'),
    getJson('/api/catalog'),
    getJson('/api/texts'),
    getJson('/api/meta'),
  ]);
  return { data: { packages, devices, catalog, texts }, nextSerial: meta.nextSerial };
}

export async function fetchNextSerial() {
  return (await getJson('/api/meta')).nextSerial;
}

/**
 * POST /api/quote. Resolves { fileName, ref } after triggering the download,
 * or throws an Error with .warnings / .issues from the server.
 */
export async function generatePdf(payload) {
  const res = await fetch('/api/quote', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    let body = {};
    try { body = await res.json(); } catch { /* not json */ }
    const err = new Error(body.error || `Server error ${res.status}`);
    err.warnings = body.warnings || [];
    err.issues = body.issues || [];
    throw err;
  }
  const fileName = res.headers.get('X-Quote-Filename') || 'quotation.pdf';
  const ref = res.headers.get('X-Quote-Ref') || '';
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return { fileName, ref };
}
