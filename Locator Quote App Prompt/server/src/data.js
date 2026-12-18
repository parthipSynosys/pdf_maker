// JSON-file storage. Files are re-read on every request, so price or text
// changes in data/*.json apply without restarting the server.
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT, 'data');
export const ASSETS_DIR = path.join(ROOT, 'assets');

const COUNTER_FILE = path.join(DATA_DIR, 'counter.json');
const QUOTES_FILE = path.join(DATA_DIR, 'quotes.json');

async function readJson(file, fallback) {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT' && fallback !== undefined) return fallback;
    throw new Error(`Cannot read ${path.relative(ROOT, file)}: ${e.message}`);
  }
}

async function writeJsonAtomic(file, value) {
  const tmp = `${file}.${process.pid}.tmp`;
  await fs.writeFile(tmp, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
  await fs.rename(tmp, file);
}

export async function loadData() {
  const [packages, devices, catalog, texts] = await Promise.all([
    readJson(path.join(DATA_DIR, 'packages.json')),
    readJson(path.join(DATA_DIR, 'devices.json')),
    readJson(path.join(DATA_DIR, 'catalog.json')),
    readJson(path.join(DATA_DIR, 'texts.json')),
  ]);
  return { packages, devices, catalog, texts };
}

// All counter/log writes go through one queue so two quotes generated at the
// same moment can never get the same serial.
let queue = Promise.resolve();
function exclusive(fn) {
  const run = queue.then(fn, fn);
  queue = run.catch(() => {});
  return run;
}

const DEFAULT_START = Number(process.env.SERIAL_START || 1000);

export async function peekSerial() {
  const c = await readJson(COUNTER_FILE, { next: DEFAULT_START });
  return Number(c.next) || DEFAULT_START;
}

/** Returns the serial to use and advances the counter (never reused). */
export function takeSerial() {
  return exclusive(async () => {
    const c = await readJson(COUNTER_FILE, { next: DEFAULT_START });
    const serial = Number(c.next) || DEFAULT_START;
    await writeJsonAtomic(COUNTER_FILE, { ...c, next: serial + 1 });
    return serial;
  });
}

export function appendQuoteLog(entry) {
  return exclusive(async () => {
    const list = await readJson(QUOTES_FILE, []);
    list.push(entry);
    await writeJsonAtomic(QUOTES_FILE, list);
  });
}
