# Prompt: Build the LOCATOR Quotation Generator (React + Node.js)

Build a small web app for Synosys Technologies LLC (brand: LOCATOR) where a salesperson fills in a form and gets a finished quotation PDF that looks like our current quotes.

I have attached:
- **Our Word template (.docx, LOGIVERSE).** This is the main source. Copy all fixed text (software features, hardware specs, terms, "How LOCATOR makes a difference") word for word from it. Its images are already extracted and named for you in `assets/` (see "Images in this package" below).
- **Sample PDFs of our existing quotes.** Use them as the visual reference for the finished layout, and for the text the Word template doesn't contain (Lite software features, ASATEEL device text and terms, rental terms page, dashcam note).

## Images in this package (look at every one before you start)

**`assets/`: real images to use in the PDF (taken from the Word template)**

| File | Use |
|---|---|
| `assets/cover.png` | Full-page cover background (logo, illustration, QR code, www.locator.ae). Overlay the title and the Reference No / Date / To / Attn / Prepared by block on it. |
| `assets/header.png` | Blue curved header at the top of every page after the cover |
| `assets/footer.png` | Blue curved footer at the bottom of every page; print "Ref No. {ref}" on its right side |
| `assets/clientele.png` | Full-page "Our Clientele" sheet, always the last page |
| `assets/benefit-service-23-46-16.png` | Benefits page: Improve Customer Service |
| `assets/benefit-fuel-13.png` | Benefits page: Reduce Fuel Costs |
| `assets/benefit-cost-profit.jpeg` | Benefits page: Reduce Labor Costs |
| `assets/benefit-supervision-map.png` | Benefits page: Improve Supervision and Safety |
| `assets/benefit-revenue-25.png` | Benefits page: Increase Revenue |

**`reference/`: screenshots of real finished quotes. The generated PDF must look like these.**

![Cover](reference/01-cover.png)
`01-cover.png`: cover page with the details block bottom-right.

![Pro price table](reference/02-price-table-pro.png)
`02-price-table-pro.png`: letter + standard 2-row price table + note (Locator Pro).

![Price table with add-ons](reference/03-price-table-with-addons-ibutton.png)
`03-price-table-with-addons-ibutton.png`: Lite with extra iButton rows and two notes. Shows how add-on rows look.

![Dashcam price table](reference/04-price-table-dashcam-many-rows.png)
`04-price-table-dashcam-many-rows.png`: 6 rows; the table continues onto the next page. Page breaks must look clean like this.

![Pro software specs](reference/05-software-specs-pro.png)
`05-software-specs-pro.png`: Pro features page (bold feature name + colon + description).

![Lite software specs](reference/06-software-specs-lite.png)
`06-software-specs-lite.png`: Lite features page (plain bullet list).

![Hardware specs](reference/07-hardware-specs-fmc130.png)
`07-hardware-specs-fmc130.png`: hardware specification page. Note: this sample shows the correct FMC130 list; some old Lite quotes have a wrong list, so ignore those.

![Terms](reference/08-terms-and-acceptance.png)
`08-terms-and-acceptance.png`: terms table + bullet points + Confirmation and Acceptance block.

![Rental price table](reference/09-rental-price-table.png)
`09-rental-price-table.png`: Rental single combined row. Its 0.00 values are a mistake in the original; your app must calculate real values.

![Rental terms](reference/10-rental-terms-page.png)
`10-rental-terms-page.png`: extra page used only for Rental.

![ASATEEL price table](reference/11-asateel-price-table.png)
`11-asateel-price-table.png`: ASATEEL device row text and the two renewal notes.

![Benefits](reference/12-benefits.png)
`12-benefits.png`: Benefits page: text on one side, graphic on the other, alternating.

![How LOCATOR makes a difference](reference/13-how-locator-makes-a-difference.png)
`13-how-locator-makes-a-difference.png`

![Clientele](reference/14-clientele-last-page.png)
`14-clientele-last-page.png`: last page.

Copy colours, fonts (sans-serif, Verdana/Tahoma-like), the table style (blue header row, light-blue total rows, blue borders) and spacing from these screenshots. The client names and numbers in them are examples only. Never hard-code them.

## Tech stack
- Frontend: React + Vite, plain CSS (no heavy UI library).
- Backend: Node.js + Express.
- PDF: Handlebars HTML template rendered to A4 PDF with Puppeteer.
- Validation: zod (on both sides where useful).
- Storage: JSON files (no database). `data/counter.json` for the reference serial, `data/quotes.json` as a log of every generated quote.
- One shared `calc.js` module used by both frontend (live totals) and backend (final PDF), so the numbers can never differ.

## The form
1. **Package** (dropdown): Locator Pro, Locator Lite, ASATEEL + Locator Lite, Rental (Locator Pro).
2. **Client name** (e.g. SINANI SOLAR ENERGY SYSTEMS LLC)
3. **Contact name** with title dropdown (Mr. / Ms.). Used for "Attn:" and "Dear Mr. …,". If empty, use "Dear Team," and "Attn: -".
4. **Prepared by** (salesperson name)
5. **Date** (default today, printed like "10 December 2026")
6. **Number of vehicles**
7. **Device rows** (one or more): device model dropdown (FMC130, FMC230 waterproof, more can be added in `data/devices.json`) + quantity + unit price (Hw). Default is one FMC130 row with qty = number of vehicles. A quote can mix models, e.g. 15 × FMC130 + 5 × FMC230 for 20 vehicles.
8. **Software/subscription price per vehicle per year (Sw)**, prefilled, editable
9. **Renewal price per vehicle per year**, prefilled = Sw, editable
10. **Add-on rows** (add/remove any number): item dropdown from the catalog + quantity + unit price (prefilled from catalog, editable). Also allow a "Custom item" with free description, qty, price, and a "recurring yearly" checkbox.
11. **Internal fields, saved to the log but NOT printed:** Region, Source, Contact number, Contact email.
12. **Reference number** shown read-only (auto-generated, see below), with an option to edit the initials.

Optional but wanted: a "Paste request" box. The salesperson pastes a message like the one below and the form fills itself. Split lines on the first colon, match keys case-insensitively and ignore spacing and typos like "Implemantation"; lines starting with `-` under "Addons" are `name | qty | price`, matched to catalog aliases.

```
Category : Locator Pro
Client Name : XYZ TRADING LLC
Sales person : Parthip N
Qty : 26 ( FMC 130)
Hw : 260
Sw : 360
Renewal pricing : 360
Contact Name : Ahmed
Addons :
- ibutton pair | 2 | 55
- extra key | 1 | 25
```

A live panel next to the form shows every row, Subtotal, VAT 5%, Total with VAT, the monthly figure and the year-2 renewal total, updating as the user types. Then a **Generate PDF** button downloads the PDF.

## Packages (data/packages.json, editable without code changes)
| Package | Default Hw | Default Sw | Min Hw (warn below) | Software features page | Subscription row text |
|---|---|---|---|---|---|
| Locator Pro | 300 | 360 | 280 | Pro list | includes "mobile application access (iOS and Android) for field staff" |
| Locator Lite | 270 | 320 | 250 | Lite list | administrators only, no field-staff line |
| ASATEEL + Lite | 500 | 140 | 500 | Lite list | Lite text; device row uses the ASATEEL device text (certified FMC-130, Etisalat SIM data, certificate of installation and Asateel registration/permit support, installation at client premises, 03 year warranty) |
| Rental (Pro) | 0 (no device row) | 360 | none | Pro list | single combined row "Annual Subscription – GPS Tracking Device [Rental basis] & Software Access [LOCATOR Pro]" with device + software bullets; default renewal 480 |

Device models (data/devices.json, editable without code changes). Each has: model, row text, default Hw price per package, and its hardware specification list.
- **FMC130**: "GPS Tracking Device (Teltonika FMC130 – 4G), Installation by our Technicians at the Customer's premise and Software configuration. (Country of Origin: Europe) [ 3-year free replacement guarantee ]". Spec list: copy from the Word template.
- **FMC230 (waterproof)**: "GPS Tracking Device (Teltonika FMC230 – 4G)- Waterproof, Installation by our Technicians at the Customer's premise and Software configuration. (Country of Origin: Europe) [ 3-year free replacement guarantee ]". Default price and spec list: leave as clearly marked placeholders ("TO BE PROVIDED") until I supply them. Do not invent specs.

Every subscription row ends with "(AED {Sw/12 to 2 decimals}/month × 12 months)", e.g. 320 → 26.67, 350 → 29.17. Not used on ASATEEL.

## Add-on catalog (data/catalog.json, editable without code changes)
Each item has: id, description, default price, recurring (true/false), aliases (for paste parsing), optional note line, optional "hardware module" line.

| Item | Default price | Recurring | Note printed under table | Added to "Hardware Modules included" |
|---|---|---|---|---|
| Driver identification key and reader (iButton pair) | 55 | no | | iButton driver identification |
| Additional driver key (iButton) | 25 | no | "Additional driver key will cost AED {price}." | |
| Liquid level fuel sensor (LLS) Escort TD BLE, Bluetooth 4.0, country of origin: Russia | 800 | no | | Liquid level fuel sensor |
| Dashcam with 1080P front and cabin cameras, up to 512 GB memory capacity | 850 | no | dashcam storage note (below) | Dashcam |
| Data storage card, 512 GB (memory card) | 220 | no | | |
| Dashcam yearly subscription: platform, cloud charges, live streaming | 150 | **yes** | | |
| Dashcam installation and configuration | 150 | no | | |

Dashcam storage note (only when a dashcam row exists): "Storage capacity: each 1080P camera uses about 600 MB/hour. With front and cabin cameras recording together, a 512 GB card holds about 426 hours of continuous recording. The SIM card for live streaming must be provided by the customer. Live streaming platform charges of AED 150 per year apply."

## Calculation rules (shared calc.js)
- Rows = device rows (one per model, each with its own qty and Hw; skipped for Rental) + subscription row (qty = total vehicles, unit = Sw) + add-on rows (each with its own qty). Row numbers (SN) run 1, 2, 3 … in that order.
- Row total = qty × unit price.
- Subtotal = sum of all row totals.
- VAT = 5% of subtotal. Total with VAT = subtotal + VAT.
- Do all maths in integer fils (AED × 100) and round only at the VAT step, so totals never drift by 0.01.
- Year-2 renewal per year = (vehicles × renewal price) + all recurring add-on rows. For ASATEEL add vehicles × 300.
- Display numbers as 1,380.75 (always 2 decimals, thousands commas). Quantities padded to 2 digits ("02").

## Notes under the price table (auto-generated)
- a. "Annual Subscription charges from Second year onwards will be AED{renewal} (plus VAT) per vehicle per year."
- ASATEEL instead shows two notes: "Renewal charges of ASATEEL from Second year onwards will be AED 300 + VAT per vehicle per year." and "Renewal charges of LOCATOR from Second year onwards will be AED {renewal} + VAT per vehicle per year."
- Then the note line of every add-on that has one, lettered b, c, …
- Then the dashcam storage note if a dashcam row exists.

## Reference number
- Format: `INITIALS_SERIAL/MM/YYYY`, e.g. `SSES_4764/12/2026`.
- Initials = first letter of each word of the client name, ignoring legal suffixes (LLC, L.L.C, FZC, FZE, FZCO, LTD, CO). Editable in the form.
- SERIAL comes from `data/counter.json` and increases by 1 for every generated PDF (never reused). Starting value configurable.
- The same reference number must appear on the cover AND in the footer of every page.

## PDF layout (A4, match the attached samples)
Blue curved header on every page with the LOCATOR logo on the left and "Synosys Technologies LLC, City Tower 2, Sheikh Zayed Road, Dubai - UAE. Tel: 04 354 77 66" on the right. Blue curved footer with "www.locator.ae" and "Ref No. {ref}". Use the header, footer and cover images taken from the Word template (see top).

Page order:
1. Cover: "Proposal for GPS Tracking System" (add "with ASATEEL Certification" for ASATEEL, "& Dashcam" when a dashcam row exists), illustration, and the block Reference No / Date / To / Attn / Prepared by.
2. Letter + price table + notes: "Dear {title} {contact}, We are pleased to submit our best quotation for the Real-time Vehicle Tracking and Monitoring System to M/S {CLIENT} for {vehicles} vehicles, along with the terms and conditions outlined below:". Table columns: SN, Description, MOQ, Unit cost (AED), Total in (AED); then Subtotal, VAT 5%, Total with VAT rows. The table must handle any number of rows and break across pages cleanly.
3. Software Specifications: Pro list or Lite list, by package.
4. Hardware specification: one section per device model used in the quote, titled "Hardware specification (FMC130):", "Hardware specification (FMC230):" etc. FMC130 always uses the correct list from the Word template (dimensions 65 × 56.6 × 26 mm, including "Immobilizer function").
5. Terms and Conditions: from the samples. Payment terms "50% Upon Order; 50% After Installation and Training" + "Yearly Subscription Charges: Advance payment required" (Rental: only the yearly advance line). Validity 15 days (ASATEEL 30 days plus its extra ITC clauses). "Hardware Modules included": a) Proposed tracker device {all models used, e.g. "FMC130 and FMC230"}, b) Engine status detection, then one line per add-on with a hardware-module entry. Confirmation and Acceptance signature block.
6. Rental only: Rental Terms & Charges page (device transfer AED 100, loss/theft/damage AED 300, 2-year minimum, 60 days notice, device return within 14 days).
7. Benefits of GPS Tracking System.
8. How the LOCATOR makes a difference. For Lite and ASATEEL, hide the bullets about Task Manager, Route Optimizer, Expense Manager and the field-staff app (Lite doesn't include them).
9. Our Clientele: the full-page clientele image from the Word template, always the last page.

## Warnings before generating (show in the form; allow "generate anyway")
- Hw below the package minimum: "needs approval".
- Missing client name (block) or contact name (warn).
- Renewal price different from Sw (warn, except Rental).
- An add-on quantity above the vehicle count (warn).
- Device row quantities that don't add up to the number of vehicles (warn; Rental excluded).
- A device model whose price or specs are still "TO BE PROVIDED" (block).

## Output
- File name: `{CLIENT_NAME}-{INITIALS}_{SERIAL}-{MM}-{YYYY}.pdf` using only letters, digits, `_` and `-`.
- Append every generated quote (all form fields, rows, totals, ref no, timestamp) to `data/quotes.json`.

## Acceptance tests (write these as automated tests for calc.js; all must pass)
| Case | Input | Subtotal | VAT | Total |
|---|---|---|---|---|
| Pro basic | 1 vehicle, Hw 300, Sw 360 | 660.00 | 33.00 | 693.00 |
| Pro + LLS | 10 vehicles, 300, 360, LLS 10 × 800 | 14,600.00 | 730.00 | 15,330.00 |
| Pro + Dashcam | 14 vehicles, 280, 350, dashcam 2 × 850, card 2 × 220, platform 2 × 150, installation 2 × 150 | 11,560.00 | 578.00 | 12,138.00 (renewal 5,200 + VAT) |
| Lite | 2 vehicles, 270, 320 | 1,180.00 | 59.00 | 1,239.00 |
| ASATEEL | 1 vehicle, 500, 140 | 640.00 | 32.00 | 672.00 (renewal 440 + VAT) |
| Lite + iButton | 2 vehicles, 270, 320, pair 2 × 55, extra key 1 × 25 | 1,315.00 | 65.75 | 1,380.75 |
| Rental | 1 vehicle, Sw 360, renewal 480 | 360.00 | 18.00 | 378.00 |
| Pro 26 | 26 vehicles, 260, 360 | 16,120.00 | 806.00 | 16,926.00 (warning: Hw below minimum) |

## Deliverables
- `client/` (React app) and `server/` (Express API: `POST /api/calc`, `POST /api/quote` returning the PDF, `GET /api/catalog`, `GET /api/packages`).
- README with setup and run steps (`npm install`, `npm run dev`), and how to add a new add-on or change a price by editing the JSON files only.
- Build in this order: calc.js + tests passing → form with live totals → PDF for Locator Pro → other packages → paste-request parser.
