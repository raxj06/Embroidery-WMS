# Embroidery Firm — Warehouse Management System (WMS)
## Product Requirements Document (PRD)
**Version:** 1.0 | **Date:** April 2026 | **Status:** Final

---

## Document Metadata

| Field | Value |
|-------|-------|
| Client | Embroidery Firm (Ahmedabad, Gujarat) |
| Platform | Web Application (Responsive PWA) |
| Users | 2–3 Owners/Partners (non-technical) |
| Language | English |
| Currency | Indian Rupee (₹) |
| Modules | 7 Core Modules |
| Reports | PDF + CSV downloads |
| GST | Registered firm; toggle on/off per invoice |

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Goals & Non-Goals](#2-goals--non-goals)
3. [User Profile](#3-user-profile)
4. [Module 1 — Dashboard](#4-module-1--dashboard)
5. [Module 2 — Inventory Management](#5-module-2--inventory-management)
6. [Module 3 — Customer Management](#6-module-3--customer-management)
7. [Module 4 — Billing & Invoicing](#7-module-4--billing--invoicing)
8. [Module 5 — Payments & Outstanding](#8-module-5--payments--outstanding)
9. [Module 6 — Expenses](#9-module-6--expenses)
10. [Module 7 — Reports & Downloads](#10-module-7--reports--downloads)
11. [GST Configuration](#11-gst-configuration)
12. [Technical Requirements](#12-technical-requirements)
13. [UI/UX Guidelines](#13-uiux-guidelines)
14. [Implementation Plan](#14-implementation-plan)

---

## 1. Project Overview

### Business Context

This is a Warehouse Management System (WMS) built for an embroidery manufacturing firm in Ahmedabad, Gujarat. The firm:
- Purchases raw textile materials (thread, fabric, etc.)
- Produces finished embroidery products
- Sells directly to wholesale customers on per-order invoice basis
- Mix of immediate and credit (pay-later) payments
- Is a registered GST firm; accountant handles filing externally

### Problem Statement

- No visibility into real-time stock levels of raw materials or finished goods
- Outstanding customer payments tracked manually — easy to miss or lose track
- No clear picture of profit & loss or cash flow at any given time
- Billing done on paper or WhatsApp — no formal invoice system
- Daily expenses (food, labour, transport) not tracked systematically
- GST reports must be manually compiled for the accountant
- No digital system exists currently — this is the first

### Scope Summary

| Area | Included |
|------|----------|
| Operations | Raw material purchase, finished goods storage, wholesale sales |
| Billing | Per-order invoicing with GST toggle |
| Payments | Immediate + credit; partial payment support |
| Inventory | Name-based tracking (no barcode) |
| Expenses | Daily operational expenses with categories |
| Reports | P&L, Cash Flow, Sales, Outstanding, GST, Inventory, Expenses |

---

## 2. Goals & Non-Goals

### Goals (In Scope)

| Goal | Benefit |
|------|---------|
| Simple dashboard with daily business snapshot | Owner sees today's numbers in under 10 seconds |
| Raw material & finished goods inventory | Know what's in stock without physical counting |
| Customer ledger with credit tracking | Know exactly who owes how much and since when |
| GST-enabled invoice generation | Create, print, and download professional invoices |
| Payment recording (full & partial) | Mark invoices paid with automatic balance update |
| Daily expenses log | Record food, labour, electricity, and other costs easily |
| All reports downloadable as PDF + CSV | No manual compilation needed |

### Non-Goals (Out of Scope)

- Machine-wise production tracking
- Employee management, payroll, or attendance
- Accounting software integration (Tally, etc.)
- E-commerce or customer-facing portal
- Multi-warehouse / multi-branch support
- Native mobile app (responsive web only)
- Complex user roles/permissions (shared access, trust-based)
- Automatic GST filing (report generation only)

---

## 3. User Profile

### Primary Users
2–3 business owners/partners. Non-technical. Comfortable with smartphones and WhatsApp but no prior business software experience.

| Attribute | Description |
|-----------|-------------|
| Technical Comfort | Low — uses phone, WhatsApp, basic apps only |
| Language | English (business); Gujarati (native) |
| Age Range | 35–60 years typically |
| Device Usage | Mobile (primary), Tablet, Desktop (occasional) |
| Usage Pattern | Multiple times per day — sales entry, stock checks |
| Key Frustration | Too many steps, confusing menus, technical errors |
| Trust Requirement | Numbers must feel correct and data must feel safe |

### Design Principles for This User

- Every action completable in 3 taps/clicks or fewer
- No abbreviations, no technical jargon — plain English only
- Large fonts, large buttons, high contrast
- Every form: clear labels + example placeholder text
- Errors in plain language, never error codes
- Confirmation message after every save

---

## 4. Module 1 — Dashboard

**Purpose:** Home screen. Shows the most important business numbers at a glance. No navigation needed to get the daily snapshot.

**Users:** All owners/partners (primary landing page)

### Features

#### Today's Sales Card
- Total sales amount for today
- Number of invoices raised today
- Tappable — opens today's invoice list

#### Cash In Hand
- Total payments received today (cash + bank)
- Compared to yesterday for quick trend awareness

#### Outstanding Payments Widget
- Total amount pending across all customers
- Count of invoices overdue (past credit period)
- Tappable — opens full outstanding list

#### Low Stock Alert
- Highlights raw materials or finished goods below minimum threshold
- Shows item name and current quantity only

#### This Month Summary
- Month-to-date: Total Sales, Total Expenses, Net Profit (Sales − COGS − Expenses)
- Simple three-number block, updated live

#### Quick Action Buttons
- `+ New Invoice`
- `+ Record Payment`
- `+ Add Expense`
- Always one tap away — the 3 most common daily actions

### Business Rules
- Dashboard data refreshes on every page load
- All amounts in ₹ with Indian comma formatting (e.g., ₹1,23,456)
- Low stock threshold is configurable per item in Inventory module
- Dashboard is read-only — no edit/delete actions here

---

## 5. Module 2 — Inventory Management

**Purpose:** Track raw materials purchased and finished goods available for sale. Simple name-based entry, no barcode scanning.

**Users:** All owners/partners

### Features

#### Raw Material Management
- Add new raw material (name, unit, quantity, purchase cost)
- Record new purchase — adds to existing stock
- View current stock level per material
- Set minimum stock alert level per item

#### Finished Goods Management
- Add new product/design (name, unit, selling price)
- Record production entry — adds to finished goods stock
- Record sales deduction — auto-reduces when invoice is raised
- View current stock level

#### Stock Adjustment
- Manual correction for damaged goods, miscounting, or wastage
- Requires a reason note (e.g., "damaged in storage")
- All adjustments logged with date and reason

#### Inventory History
- Full movement log for any item: purchases, sales, adjustments
- Filterable by date range

### Data Fields

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| Item Name | Text | Yes | e.g., "Red Embroidery Thread", "Cotton Base Fabric" |
| Category | Dropdown | Yes | Raw Material / Finished Good |
| Unit | Dropdown | Yes | kg / meter / roll / bundle / piece |
| Current Stock | Number | Auto | Calculated from purchases minus sales/usage |
| Purchase Cost (per unit) | Currency ₹ | Yes | For raw material — used in COGS calculation |
| Selling Price (per unit) | Currency ₹ | Yes | For finished goods — default price on invoice |
| Minimum Stock Alert | Number | No | Dashboard alert if stock falls below this |
| Last Updated | Date/Time | Auto | System-generated on every stock movement |

### Business Rules
- Stock cannot go below 0 — error shown if sale exceeds available stock
- Selling price is a default only — overridable on individual invoices
- Items cannot be deleted if they have existing transactions; only deactivation
- All sales invoices automatically decrease finished goods stock
- Raw material stock is reduced only via manual "Usage Entry" — not auto-deducted

### Reports from This Module

| Report | Description | PDF | CSV |
|--------|-------------|-----|-----|
| Current Inventory Report | All items with current stock levels and values | ✓ | ✓ |
| Low Stock Report | Items currently below minimum threshold | ✓ | ✓ |
| Stock Movement Report | All in/out movements for selected date range | ✓ | ✓ |
| Inventory Valuation Report | Current stock × purchase cost = total value | ✓ | ✓ |

---

## 6. Module 3 — Customer Management

**Purpose:** Manage wholesale customer details and track full purchase and payment history. Core of credit management.

**Users:** All owners/partners

### Features

#### Add / Edit Customer
- Basic details: name, phone, address, GSTIN (optional)
- Set credit limit (maximum outstanding allowed)
- Set credit period (days before payment is due)

#### Customer Ledger
- Full history of all invoices raised to this customer
- All payments received against those invoices
- Running balance: total outstanding at any point in time

#### Outstanding View
- All unpaid or partially paid invoices for a customer
- Shows: invoice date, amount, amount paid, amount pending, days overdue

#### Customer Search
- Search by name or phone number
- Recent customers shown at top for quick access

### Data Fields

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| Customer Name | Text | Yes | Full business name or owner name |
| Phone Number | Number | Yes | 10-digit Indian mobile; primary contact |
| Address | Text | No | Shown on invoice |
| GSTIN | Text | No | 15-digit; validated for format |
| Credit Limit (₹) | Currency | No | Max outstanding allowed; 0 = no limit |
| Credit Period (Days) | Number | No | Invoice becomes overdue after this many days |
| Total Outstanding | Currency | Auto | Calculated from unpaid invoices |
| Last Transaction | Date | Auto | Most recent invoice or payment date |

### Business Rules
- GSTIN required only if GST invoice is to be raised for that customer
- Warning (not block) if new invoice exceeds customer's credit limit
- Overdue invoices highlighted in red (past credit period)
- Customer cannot be deleted if they have any outstanding balance
- Phone number must be exactly 10 digits

### Reports from This Module

| Report | Description | PDF | CSV |
|--------|-------------|-----|-----|
| Customer Outstanding Report | All customers with pending balances, sorted by overdue amount | ✓ | ✓ |
| Customer Ledger Statement | Single customer full history — shareable with customer | ✓ | ✗ |
| Ageing Report | Outstanding grouped: 0–30, 31–60, 61–90, 90+ days | ✓ | ✓ |

---

## 7. Module 4 — Billing & Invoicing

**Purpose:** Create professional invoices for every sale. GST toggleable on/off per invoice. Invoices downloadable as PDF.

**Users:** All owners/partners

### Features

#### Create New Invoice
- Select customer from list (or add new on the fly)
- Add line items: select product, quantity, price (auto-fills from inventory)
- GST toggle: ON or OFF
- Payment type: Immediate or Credit
- Auto-generates sequential invoice number (e.g., INV-2026-0001)

#### GST Configuration on Invoice
- Toggle GST on/off per invoice
- Select GST rate per line item: 5%, 12%, or 18%
- Auto-calculates CGST + SGST (intra-state) or IGST (inter-state)
- GSTIN of buyer auto-filled from customer profile

#### Invoice Summary
- Shows: Subtotal, GST breakup (CGST/SGST or IGST), Total Amount
- Clearly shows amount due if credit, or "Paid" if immediate payment

#### Invoice Actions
- Download as PDF — professional format with firm name, address, GSTIN
- Mark as paid (redirects to payment entry)
- Duplicate invoice — create a similar invoice quickly
- Cancel invoice — with reason; cancelled invoices are never deleted

#### Invoice List & Search
- View all invoices with status: Paid / Partial / Unpaid / Cancelled
- Filter by customer, date range, status
- Search by invoice number

### Data Fields

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| Invoice Number | Text | Auto | Sequential: INV-YYYY-XXXX format |
| Invoice Date | Date | Yes | Defaults to today |
| Customer | Dropdown | Yes | From customer master |
| Line Items | Table | Yes | Product, Qty, Unit Price, GST%, Amount |
| GST Toggle | On/Off | Yes | Applies to entire invoice |
| GST Type | Radio | If GST On | CGST+SGST (intra-state) or IGST (inter-state) |
| Payment Type | Radio | Yes | Immediate / Credit |
| Notes | Text | No | Printed at bottom — e.g., payment terms |
| Total Amount | Currency | Auto | Sum of all line items including GST |

### Business Rules
- Invoice number must be unique and sequential — no gaps allowed (GST compliance)
- Once saved, line items cannot be edited — only cancellation allowed
- Credit invoices automatically create an outstanding entry in customer ledger
- Immediate payment invoices automatically record a payment entry
- GST rates: 5%, 12%, 18% — selectable per line item
- Cancelled invoice retains its number with status "Cancelled" — never deleted
- Finished goods stock is reduced automatically when invoice is saved

### Reports from This Module

| Report | Description | PDF | CSV |
|--------|-------------|-----|-----|
| Invoice PDF | GST-compliant invoice: firm header, itemised table, GST breakup, totals | ✓ | ✗ |
| Sales Register | All invoices in date range with GST columns — for accountant | ✓ | ✓ |

---

## 8. Module 5 — Payments & Outstanding

**Purpose:** Record payments received from customers. Supports partial payments. Automatically updates customer outstanding balance.

**Users:** All owners/partners

### Features

#### Record Payment
- Select customer → see all their unpaid/partial invoices
- Enter amount received, date, payment mode
- System auto-allocates payment to oldest invoice first (overridable)
- Add reference number (cheque no., UTR, etc.) if applicable

#### Payment History
- Full list of all payments with customer, date, amount, mode
- Link back to the invoice it was applied to
- Filter by date range, customer, payment mode

#### Outstanding Tracker
- Master view of all customers with any outstanding balance
- Sorted by highest outstanding amount by default
- Colour-coded: Red = overdue | Orange = due soon | Green = within period

### Data Fields

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| Customer | Dropdown | Yes | From customer master |
| Invoice(s) | Multi-select | Yes | Choose which invoices this payment covers |
| Amount Received (₹) | Currency | Yes | Can be partial — less than invoice total |
| Payment Date | Date | Yes | Defaults to today |
| Payment Mode | Dropdown | Yes | Cash / Bank Transfer / UPI / Cheque |
| Reference No. | Text | No | UTR, cheque number, transaction ID |
| Notes | Text | No | Any additional context |

### Business Rules
- Payment amount cannot exceed total outstanding on selected invoice(s)
- Partial payments fully supported — invoice shows "Partial" status
- Once fully paid, invoice status changes to "Paid" automatically
- Payments cannot be deleted — only a "Reverse Payment" entry with reason
- Cash payments increase the "Cash In Hand" figure on dashboard

### Reports from This Module

| Report | Description | PDF | CSV |
|--------|-------------|-----|-----|
| Outstanding Payments Report | All unpaid/partial invoices grouped by customer with ageing | ✓ | ✓ |
| Payment Received Report | All payments in date range — for daily cash reconciliation | ✓ | ✓ |
| Customer Statement | Invoice + payment history for one customer in a period | ✓ | ✗ |

---

## 9. Module 6 — Expenses

**Purpose:** Log daily business expenses quickly. Feeds directly into P&L calculation.

**Users:** All owners/partners

### Features

#### Add Expense
- Select category, enter amount, date (defaults to today), optional note
- Quick-add design — should take under 15 seconds

#### Expense Categories (pre-set; user can add more)
- Food & Refreshments
- Labour / Daily Wages
- Transport & Delivery
- Electricity & Utilities
- Raw Material Miscellaneous
- Machine Maintenance
- Office & Stationery
- Other

#### Expense Log
- Date-wise list of all expenses
- Filter by category and date range
- Monthly total per category shown at bottom

#### Monthly Expense Summary
- Total spending per category for selected month
- Compared to previous month for quick trend view

### Data Fields

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| Expense Date | Date | Yes | Defaults to today; no future dates allowed |
| Category | Dropdown | Yes | From pre-set list; user can add custom |
| Amount (₹) | Currency | Yes | Positive number only |
| Description / Note | Text | No | e.g., "Lunch for 5 workers", "Electricity bill July" |
| Added By | Text | Auto | Logged owner name if multiple accounts |

### Business Rules
- Expenses cannot have a future date — only today or past
- Expenses are not linked to GST — internal cost records only
- Deleted expenses are soft-deleted (hidden, not removed) for audit trail
- All expenses feed into P&L report under "Operating Expenses"

### Reports from This Module

| Report | Description | PDF | CSV |
|--------|-------------|-----|-----|
| Expense Summary Report | Category-wise totals for selected date range | ✓ | ✓ |
| Daily Expense Log | Itemised list of all expenses day by day | ✓ | ✓ |

---

## 10. Module 7 — Reports & Downloads

**Purpose:** Central hub for all business reports. All reports downloadable as PDF and/or CSV.

**Users:** All owners/partners; Accountant (receives downloaded files via WhatsApp/email)

### Complete Reports List

| Report Name | Description | PDF | CSV |
|-------------|-------------|-----|-----|
| P&L Statement | Revenue − COGS − Expenses = Net Profit for selected period | ✓ | ✓ |
| Cash Flow Statement | Cash in (sales/payments) vs Cash out (purchases/expenses) | ✓ | ✓ |
| Sales Summary | Total sales, GST collected, invoice count in date range | ✓ | ✓ |
| Sales Register | Itemised invoice list — GST-compliant format for accountant | ✓ | ✓ |
| Outstanding Payments | All unpaid/partial invoices by customer with ageing columns | ✓ | ✓ |
| Customer Ageing Report | Outstanding grouped: 0–30, 31–60, 61–90, 90+ days | ✓ | ✓ |
| Customer Statement | Full invoice + payment history for one customer | ✓ | ✗ |
| Inventory Stock Report | Current stock of all items with value | ✓ | ✓ |
| Low Stock Report | Items currently below minimum threshold | ✓ | ✓ |
| Stock Movement Report | All in/out movements in selected date range | ✓ | ✓ |
| Expense Summary | Category-wise expense totals for date range | ✓ | ✓ |
| GST Report | CGST, SGST, IGST collected — grouped by rate, for accountant | ✓ | ✓ |
| Payment Received Report | All payments in date range by customer and mode | ✓ | ✓ |

### Report Centre UI Rules
- Single screen listing all available reports
- Each report: date range selector + Download PDF + Download CSV buttons
- Preview table shown before downloading
- No login or extra steps to access reports

---

## 11. GST Configuration

### One-Time Setup (Settings Screen)

| Setting | Description |
|---------|-------------|
| Firm Name | Business name printed on all invoices |
| Firm GSTIN | 15-digit GST registration number |
| Firm Address | Registered business address for invoices |
| State Code | Gujarat = 24; used for CGST/SGST vs IGST logic |
| Default GST Rate | Pre-select common rate (e.g., 12%) to speed up invoicing |
| GST Toggle Default | Whether GST is ON or OFF by default for new invoices |

### GST Calculation Logic

- **Intra-state sale** (customer GSTIN state = firm state): CGST + SGST split equally
- **Inter-state sale** (different state code): IGST at full rate
- **B2C sale** (customer has no GSTIN): GST still applied at selected rate
- GST calculated per line item — different items can have different rates
- Invoice shows full GST breakup: Rate | CGST | SGST | IGST columns

### Available GST Rates
- 5%
- 12%
- 18%

---

## 12. Technical Requirements

### Platform
- Web application — accessible via browser (Chrome, Safari, Edge)
- Fully responsive — works on mobile, tablet, and desktop
- Progressive Web App (PWA) — installable on phone home screen
- Offline-friendly reads for already-loaded data

### Recommended Tech Stack

| Layer | Technology | Reason |
|-------|------------|--------|
| Frontend | React + TypeScript | Component-based, fast, widely supported |
| Styling | Tailwind CSS | Rapid UI, consistent design system |
| Backend | NestJS (Node.js) | Structured, scalable, TypeScript support |
| Database | PostgreSQL (Supabase) | Reliable relational DB, hosted, free tier |
| File Storage | Supabase Storage | PDF/CSV storage and download |
| PDF Generation | React-PDF / PDFMake | Server-side PDF for invoices and reports |
| CSV Export | PapaParse / json2csv | Lightweight, fast client-side CSV |
| Hosting | Vercel (Frontend) + Render (Backend) | Simple deployment, low cost |

### Security & Data
- Single shared login (email + password) for the business
- All data stored in PostgreSQL — nothing stored on client device
- HTTPS mandatory — all traffic encrypted in transit
- Daily automated database backup via Supabase
- No sensitive personal data stored (no bank accounts, no Aadhaar)

### Performance Requirements
- Page load under 3 seconds on mobile (4G connection)
- Invoice PDF generation under 5 seconds
- Handles ₹1 crore+ annual transaction volume without degradation
- Report generation for 1 year of data under 10 seconds

---

## 13. UI/UX Guidelines

### Design Principles
- Maximum 3 levels of navigation depth: Home → Section → Action
- Every screen: clear page title + single primary action button
- Forms: maximum 6 fields visible at once; group related fields
- Always show what will happen before confirming a destructive action
- Success = green message; Error = red message; always plain English

### Navigation Structure

| Nav Item | Sub-sections |
|----------|-------------|
| 🏠 Home | Dashboard (default landing page) |
| 📦 Inventory | Raw Materials → Finished Goods → Stock Adjustments |
| 👥 Customers | Customer List → Add Customer → Customer Ledger |
| 🧾 Billing | Invoice List → New Invoice → Invoice Detail |
| 💰 Payments | Record Payment → Payment History → Outstanding |
| 📋 Expenses | Expense Log → Add Expense → Category Summary |
| 📊 Reports | All reports on one screen with download buttons |
| ⚙️ Settings | Firm Details → GST Config → Expense Categories |

### Visual Standards
- Primary colour: Deep navy `#2E4057` — trust, stability
- Accent colour: Teal `#048A81` — action buttons, highlights
- Font: System font stack (SF Pro on iOS, Roboto on Android/Web)
- Minimum font size: 16px body text — readable without glasses
- Monetary values: Bold, right-aligned, ₹ prefix, Indian number format (e.g., ₹1,23,456)
- Buttons: Minimum 44×44px touch target on mobile

---

## 14. Implementation Plan

### Phases

| Phase | Duration | Deliverables | Priority |
|-------|----------|-------------|----------|
| Phase 1 | Weeks 1–2 | Project setup, DB schema, Auth, Settings, Inventory Module | Critical |
| Phase 2 | Weeks 3–4 | Customer Module, Billing & Invoicing, GST logic, PDF invoice | Critical |
| Phase 3 | Weeks 5–6 | Payments Module, Outstanding tracker, Dashboard | Critical |
| Phase 4 | Week 7 | Expenses Module, all Reports, PDF/CSV downloads | High |
| Phase 5 | Week 8 | UI polish, mobile responsiveness, testing, bug fixes | High |
| Phase 6 | Week 9 | Owner training, data entry support, go-live | Medium |

### Database Schema Overview

#### Core Tables
- `items` — inventory master (raw materials + finished goods)
- `stock_movements` — all in/out movements with type and reference
- `customers` — customer master with credit settings
- `invoices` — invoice header (customer, date, GST flag, status)
- `invoice_items` — line items per invoice (product, qty, price, gst_rate)
- `payments` — payment records linked to invoices
- `expenses` — daily expense log with category
- `settings` — firm GST details and app configuration

### Success Criteria
- Owner can create a GST invoice and download PDF in under 2 minutes
- Stock levels accurate within 1 day of go-live after historical data entry
- All 13 reports downloadable with accurate numbers
- Zero additional training needed for basic daily use after initial onboarding
- System handles ₹1 crore+ annual volume without performance issues

---

## Appendix: Key Business Rules Summary

### Inventory
- Stock cannot go below 0
- Raw material reduced only via manual usage entry
- Finished goods auto-reduced on invoice save

### Invoicing
- Invoice numbers must be sequential with no gaps (GST requirement)
- Saved invoices cannot be edited — only cancelled
- Cancelled invoices are never deleted

### Payments
- Partial payments supported on any invoice
- Payments cannot be deleted — only reversed with reason
- Cash payments update dashboard "Cash In Hand"

### Customers
- Customer with outstanding balance cannot be deleted
- Credit limit breach shows warning, does not block invoice
- Overdue = past credit period days from invoice date

### Expenses
- No future-dated expenses
- Soft-delete only — audit trail preserved
- Feeds into P&L as "Operating Expenses"

### GST
- Intra-state: CGST + SGST | Inter-state: IGST
- GST toggle per invoice (not per firm — can raise both GST and non-GST invoices)
- B2C sales (no GSTIN) still apply GST at selected rate

---

*Document Version 1.0 | April 2026 | Embroidery Firm WMS | Confidential*
