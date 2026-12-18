# DashStack – Next.js Admin Dashboard (MVC)

Next.js 14 (App Router) + TypeScript + Tailwind + Recharts, styled after the DashStack UI kit.

## Run
```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```

## MVC structure
| Layer | Folder | Responsibility |
|---|---|---|
| Model | `src/models` | Types + demo data (swap for DB/API later) |
| Controller | `src/controllers` | Filtering, pagination, summaries; the only layer views/pages talk to |
| View | `src/views` | Presentational React components |
| Routes | `src/app/(shell)` | Thin pages: call controller, render views |

## Pages
Dashboard, Products, Order Lists, Product Stock, Inbox, Invoice, Team, Table, Settings.

## Going real
Replace the arrays in `src/models/*.model.ts` with database/API calls; controllers and views stay unchanged.
