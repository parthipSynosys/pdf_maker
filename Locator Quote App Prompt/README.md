# LOCATOR Quotation Generator

A salesperson fills in a form, sees the totals update live, and downloads a finished quotation PDF in the LOCATOR (Synosys Technologies LLC) house style.

- **client/**: React + Vite form with a live totals panel and a "Paste request" box.
- **server/**: Express API. It renders a Handlebars template to an A4 PDF with Puppeteer, then adds the header, footer and clientele page with pdf-lib.
- **shared/**: `calc.js` holds all the maths, row texts, notes, reference numbers and warnings. The form and the server both use this same file, so the screen and the PDF always agree. `paste.js` is the paste parser and `schema.js` holds the zod validation.
- **data/**: JSON files that you edit to change prices, items and text. No code changes are needed.
- **assets/**: images taken from the Word template.

## Setup

Requirements: Node.js 16.13 or newer (Node 18 or 20 recommended).

```bash
npm install        # installs client + server; Puppeteer downloads its own Chrome (~150 MB)
npm test           # calc.js acceptance tests + paste parser tests
npm run dev        # API on http://localhost:3001, form on http://localhost:5173
```

Open **http://localhost:5173**.

To use an installed Chrome or Edge instead of the downloaded one, set the browser path before starting:

```bash
# Windows (PowerShell)
$env:PUPPETEER_EXECUTABLE_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
```

Production (a single server on port 3001):

```bash
npm run build      # builds client/dist
npm start          # Express serves the API and the built form
```

## Everyday changes (edit JSON only)

The server reads the `data/` files on every request, so a change shows up after a page refresh. No restart is needed.

### Change a price
- Package defaults (Hw, Sw, renewal, minimum Hw that triggers "needs approval", validity days, ASATEEL renewal): `data/packages.json`
- Device price per package: `data/devices.json` → `prices` (`pro`, `lite`, `asateel`, `rental`, `securepath`)
- Add-on price: `data/catalog.json` → `price`

### Add a new add-on
Add an object to `data/catalog.json`:

```json
{
  "id": "temp-sensor",
  "description": "Temperature sensor, wireless, BLE",
  "price": 400,
  "recurring": false,
  "bold": true,
  "aliases": ["temperature sensor", "temp sensor"],
  "note": "Calibration certificate available at AED {price}.",
  "hardwareModule": "Temperature sensor"
}
```

| Field | Meaning |
|---|---|
| `id` | Unique, no spaces |
| `description` | Text printed in the price table |
| `price` | Default unit price (editable in the form) |
| `recurring` | `true` adds this row to the year-2 renewal total |
| `bold` | Print the description in bold |
| `aliases` | Names the paste parser recognises (`- temp sensor \| 2 \| 400`) |
| `note` | Optional note under the price table (`{price}` = the row's unit price), or `null` |
| `hardwareModule` | Optional line added to "Hardware Modules included", or `null` |
| `dashcam` | Optional `true`: adds "& Dashcam" to the cover title and prints the storage note |

### Add a new device model
Add an object to `data/devices.json` with `model`, `label`, `rowText`, `rentalBulletText`, `asateelRowText` (or `null` if the model is not ASATEEL-certified), `prices` and `specs` (an array of bullet lines).

Optional: `"onlyPackages": ["securepath"]` limits a model to those packages; the form only offers it there and the app blocks it anywhere else.

**FMC150** is the SecurePath Premium device (`onlyPackages: ["securepath"]`). Its price-table text is `securepathRowText` and its default price is `prices.securepath` (300).

**FMC230 is still a placeholder.** Its prices and specs are `"TO BE PROVIDED"`, and the app blocks any quote that uses it. Replace them with the real values to enable it.

### Packages
`data/packages.json` holds Locator Pro, Locator Lite, ASATEEL, Rental and SecurePath Premium. Besides prices and `validityDays`, a package can set:

| Field | Meaning |
|---|---|
| `deviceModels` | Only these device models can be quoted (SecurePath: `["FMC150"]`) |
| `deviceRowText` | Which device field is printed in the price table (SecurePath: `securepathRowText`) |
| `addons` | `false` hides the add-ons section and ignores add-on rows (SecurePath) |
| `subscriptionLabel` | Short name of the yearly row on the form's live quote |
| `softwareOptional` | The yearly software row is optional, behind a checkbox (ASATEEL) |
| `asateelRenewalPerVehicle` | Default for the form's "ASATEEL renewal per vehicle" field (300) |
| `layout` | `"securepath"` selects the SecurePath PDF (see below) |

### SecurePath Premium
- Rows: the FMC150 device row (default Hw 300, warning below 300) and a yearly row (default Sw 390, renewal 390, no monthly figure). No add-ons.
- One note: "Renewal charges from Second Year onwards will be AED{renewal} per vehicle per year."
- Terms: 100% advance, one-year warranty, 30 days, no Hardware Modules row, no Confirmation and Acceptance; arrow bullets and "THANK YOU FOR YOUR BUSINESS !!". Text in `data/texts.json` → `termsSecurepath`.
- "How the LOCATOR makes a difference" uses the older text in `differenceClassic`.
- No Software Specifications or Benefits pages. Footer `assets/footer-securepath.png`, last page `assets/clientele-securepath.jpeg`.
- Paste request: `Category : SecurePath` (also "Secure Path", "SecurePath Premium", "SP Premium").

### ASATEEL
- Default (new format): **one row**, the ASATEEL device row (Hw 500), and one note: "ASATEEL Renewal charges from Second year onwards will be AED{asateelRenewal} (plus VAT) …". No software page.
- Tick **Include LOCATOR Lite software** for the old format: adds the LOCATOR Lite subscription row (default 140), the Lite software page and the two renewal notes (ASATEEL + LOCATOR).
- **ASATEEL renewal per vehicle** (default 300) is used in the notes and in the year-2 renewal total.
- Year-2 renewal = vehicles × ASATEEL renewal (+ vehicles × LOCATOR renewal when the box is ticked) + recurring add-ons.
- Terms use the five ASATEEL bullets in `terms.bulletsAsateel`; validity is 15 days.
- Paste request: `Category : Asateel` = new format; `Asateel + Lite` or `Asateel with software` ticks the box.

### Change fixed text
All other printed text is in `data/texts.json`:
- letter
- subscription row texts
- notes
- software lists
- terms
- rental terms
- "How the LOCATOR makes a difference"

`**text**` prints bold and `\n` is a line break.

The Benefits page is in `server/templates/quote.hbs`, because it mixes text with highlighted figures.

### Reference serial
- `data/counter.json` → `next` is the next serial number. Set it to choose the starting value.
- The serial goes up by one for every PDF that is generated, and a number is never reused.

### Quote log
Every generated quote is appended to `data/quotes.json`. Each entry includes all form fields (internal ones too), the rows, the totals, the reference number, the file name and a timestamp.

## API

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/packages` | Packages |
| GET | `/api/devices` | Device models |
| GET | `/api/catalog` | Add-on catalog |
| GET | `/api/texts` | Fixed texts (the form uses them for live rows/notes) |
| GET | `/api/meta` | `{ nextSerial }` for the reference preview |
| POST | `/api/calc` | Rows, totals, notes and warnings for a form payload |
| POST | `/api/quote` | Returns the PDF. Status 422 means blocking problems. Status 409 means there are warnings and `confirmWarnings` was not `true`. |
| POST | `/api/preview` | The PDF body as HTML (does not use a serial). Useful when editing the template. |

## PDF structure

1. **Cover:** `assets/cover.png`, with the title and the details block placed on top.
2. **Letter and price table:** the table breaks across pages cleanly and repeats its header row.
3. **Software specifications:** the Pro or Lite list. ASATEEL: only with "Include LOCATOR Lite software". Not in SecurePath.
4. **Hardware specification:** one section for each device model used.
5. **Terms and Conditions, plus Confirmation and Acceptance** (SecurePath: its own terms, no acceptance block).
6. **Rental Terms & Charges:** Rental quotes only.
7. **Benefits of GPS Tracking System** (not in SecurePath).
8. **How the LOCATOR makes a difference:** Lite and ASATEEL quotes leave out the Pro-only bullets; SecurePath uses the classic text.
9. **Our Clientele** (SecurePath: `clientele-securepath.jpeg`).

Puppeteer renders pages 1–8 with A4 margins. pdf-lib then draws the header and footer images and "Ref No. …" on every page after the cover, and appends the clientele page. SecurePath uses `footer-securepath.png`.

To check the layout without using a serial or writing to the quote log, `node server/scripts/render-samples.js out` writes one sample PDF per package (Pro, Lite, ASATEEL with and without Lite, Rental, SecurePath) to `out/`.
