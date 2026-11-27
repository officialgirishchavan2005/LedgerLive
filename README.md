# LedgerLive

**LedgerLive** is a client-side inventory, sales entry, and profit analytics web application built with HTML5, CSS3, Vanilla JavaScript, and Chart.js.

Every page connects to a shared `localStorage` data store (`LedgerStore`), so adding inventory, recording a sale with discounts and tax, voiding a transaction, or updating business preferences immediately stays in sync across the Dashboard, Sales Entry, Inventory, Reports, and Settings views.

---

## Features

- **Landing Overview (`index.html`)** — Responsive navigation, feature highlights, and quick launch links into every module.
- **Authentication & Demo Session (`login.html`)** — Credential validation backed by configurable settings (`admin` / `ledger123` default) plus one-click Demo Sign In.
- **Analytics Dashboard (`dashboard.html`)** — Live KPIs (Total Sales, Inventory Value, Profit Today, Low Stock Alerts), interactive 6-month Sales & Profit Bar/Line Chart.js visualization, quick product entry, recent sales feed, and date-range CSV export.
- **Sales Entry (`sales-entry.html`)** — Product selector showing live stock availability, unit price auto-fill, discount (%) and tax/GST (%) auto-calculation, estimated profit preview, automatic stock deduction, and transaction voiding (which restores stock).
- **Inventory Management (`inventory.html`)** — Add, edit, restock (+5), search, and filter products by stock status (`In Stock`, `Low Stock`, `Out of Stock`), plus an accurate Products Sold summary.
- **Reports & Exports (`reports.html`)** — Filter transactions by date range and payment method, inspect revenue/tax/net profit totals, print statements, and download UTF-8 BOM Excel-compatible CSV reports.
- **Settings & Backup (`settings.html`)** — Customize business name, currency symbol (`₹`, `$`, `€`, `£`), default tax rate, low-stock threshold, login credentials, JSON backup export/import, and demo data reset.

---

## Project Structure

```text
LedgerLive/
├── index.html          # Landing page
├── login.html          # Sign-in page
├── dashboard.html      # Main analytics & quick-action dashboard
├── sales-entry.html    # Point-of-sale transaction entry & history
├── inventory.html      # Stock control, search, filter & sold summary
├── reports.html        # Date-filtered ledger, print & CSV export
├── settings.html       # Store preferences, credentials & JSON backup
├── css/
│   ├── styles.css      # Shared dashboard/app layout & print styles
│   ├── landing.css     # Landing page styles
│   └── login.css       # Login page styles
├── js/
│   ├── store.js        # Persistent localStorage state & business logic
│   ├── layout.js       # Shared sidebar, toasts, formatting & escaping
│   ├── dashboard.js    # Dashboard controller
│   ├── sales-entry.js  # Sales Entry controller
│   ├── inventory.js    # Inventory controller
│   ├── reports.js      # Reports controller
│   └── settings.js     # Settings controller
├── LICENSE             # MIT License
└── README.md
```

---

## Running Locally

Because LedgerLive is a zero-build static web application, you can run it with any static file server (or open `index.html` directly, though a local HTTP server is recommended):

```bash
# Using Python
python -m http.server 8080

# Or using Node.js
npx serve .
```

Then visit `http://localhost:8080` in your browser.

### Default Demo Credentials

- **Username:** `admin`
- **Password:** `ledger123`

*(You can also click **One-Click Demo Sign In** on `login.html` or navigate directly to `dashboard.html`.)*

---

## License

This project is licensed under the [MIT License](LICENSE).
