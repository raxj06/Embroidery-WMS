# Changelog

All notable changes to this project will be documented in this file.

Format: [Date] - [Version] - [Type]

## [0.6.0] - 2026-04-09

### Added
- **Security Hardening**:
    - **Database RLS**: Migrated all core tables (`invoices`, `items`, `customers`, etc.) from "Public" to "Authenticated Only" access models.
    - **Deny-by-Default Sanitization**: Implemented a strict field-sanitization policy in the data layer to prevent unauthorized property injection or mass assignment.
- **Professional Logo Management**:
    - Replaced manual URL inputs with a full-featured logo upload UI in the Settings page.
    - Integrated with Supabase Storage for secure asset persistence.
    - Added logo preview, "Change", and "Remove" functionalities with automatic cleanup of old assets.
- **Seamless Printing**:
    - Refactored invoice printing to use a hidden iframe, triggering the print dialog directly without disruptive page redirects or new tabs.

### Fixed
- **Settings Fetch Logic**: Resolved a critical UUID syntax error (`22P02`) when fetching singleton app settings. Switched from a hardcoded string ID to a robust dynamic ID retrieval.
- **Data Integrity**: Stripped protected fields (like `id` and `created_at`) from update payloads to prevent accidental metadata corruption.

---

## [0.5.7] - 2026-04-05

### Added
- **Multi-Item Purchase Module**: 
    - Created `Purchases.tsx` for recording supplier bills with multiple items from the Item Master.
    - Integrated with `recordStockMovement` to automatically update stock levels and supplier payables in bulk.
    - Added "Purchases" to the main sidebar navigation.
- **Improved Sidebar Icons**: Optimized navigation icons (Truck for Purchases/Suppliers, Users for Customers).

### Changed
- **Inventory Refactor**: 
    - Simplified the Inventory stock modal to "Quick Adjust" for manual corrections and local "Production" tracking.
    - Redundant fields (Supplier, Bill Number) removed from quick adjustments, as they are now handled in the Purchases module.

### Fixed
- **RecordStockMovement Robustness**: Added safety checks to prevent `TypeError` when an item is not found in the database during movement recording.
- **Data Validation**: Hardened the purchase save loop to skip empty product rows and ensure numeric types for quantity/price.

## [0.5.5] - 2026-04-05

### Added
- **Integrated Supplier Management**:
    - **Stock Entry Enrichment**: Added `Supplier`, `Unit Price`, and `Bill Number` fields to the Stock Entry modal for "Purchase" transactions.
    - **Automated Payables**: Recording a "Purchase" now automatically increases the linked supplier's `total_payable` balance.
- **Unified Payment Dashboard**:
    - Refactored `Payments.tsx` with a dual-tab system to switch between **Customer Receipts** and **Supplier Payments**.
    - Centralized payment recording using `recordSupplierPayment` hook to ensure atomic balance reduction and ledger consistency.
- **Supplier UI Enhancements**:
    - Updated `Suppliers.tsx` to use the standardized payment recording workflow.
    - Added summary balances and improved transaction history views.

### Technical Details
- Expanded `StockMovement` and `SupplierPayment` types.
- Enhanced `recordStockMovement` in `inventory-hooks.ts` with financial logic.
- Implemented `recordSupplierPayment` in `supplier-hooks.ts`.

## [0.5.2] - 2026-04-05

### Changed
- **Invoice Layout Refinement**:
    - Removed "Bank Details" and "A/C Txn Details" sections from footer for a cleaner look.
    - Removed "Pack" column from invoice items table (PDF and Print).
    - Compacted "Invoice Value" and "Grand Total" summary section to the right side.
- Updated `invoice-pdf.ts` and `print-utils.ts` to reflect the new layout.

## [0.5.1] - 2026-04-05

### Added
- **Professional A5 Landscape Support**: Implemented a specialized print layout and PDF generation utility for billing documents.
- **`Download PDF` Action**: New button in Billing dashboard to export transactions as tax-compliant PDFs.
- **`Print A5` Action**: Optimized landscape print view for professional hardcopy billing.
- **Enhanced Type Safety**: Updated `Invoice` and `InvoiceItem` interfaces to include `discount` and `gst_rate` for robust financial calculations.

### Fixed
- Improved field mapping in Invoice tables to ensure consistency between data and document generation.

---

## [0.5.0] - 2026-04-05

### Added
- **Automated Financial Reconciliation**: Integrated `Payments.tsx` with `invoices` table. Recording a payment now automatically updates the linked invoices' `amount_paid` and `status` ('Paid' or 'Partial').
- **Dynamic Outstanding Balance**: Refactored `Customers.tsx` to dynamically calculate and display the total unpaid billing dues for each customer in real-time.
- **Enhanced Payment Allocation**: Implemented sequential payment distribution in the Payments module to handle multi-invoice settlements.

### Fixed
- **Billing Transparency**: Corrected the "Balance Due" calculation in the `Billing.tsx` invoice list, ensuring accurate tracking of outstanding customer debt.
- **Data Layer Utilities**: Added `getDocumentsByFilter` to `firestore.ts` for efficient record lookup by non-primary keys (e.g., `invoice_number`).

### Technical Details
- Implemented `totalOutstanding` calculation using `useInvoices` hook in `CustomersPage`.
- Hardened `handleSave` in `Payments` to fetch, update, and persist multiple invoice records atomically with error handling.

---

## [0.3.0] - 2026-04-05

### Fixed
- **Database Schema Mismatch**: Resolved `400 Bad Request` and `PGRST204` errors in Billing, Payments, and Inventory modules by synchronizing table columns with application logic.
- **Invoice Persistence**: Fixed `23502` null constraint violation on `subtotal` column in the `invoices` table.
- **Stock Movement Types**: Normalized `stock_movements.type` to support `In`, `Out`, and `Adjustment` values sent by the UI.
- **Data Stripping**: Updated `ALLOWED_COLUMNS` whitelist in `firestore.ts` to prevent removal of audited fields (e.g., `customer_name`, `invoice_ids`).

### Added
- **Default Database Values**: Added `0` defaults to `subtotal`, `total_gst`, and `total_amount` in `invoices` table for robustness.
- **Redundant Field Support**: Added `customer_name` to `invoices` and `payments` tables to optimize read performance and avoid complex joins.

### Technical Details
- Updated `Billing.tsx` to ensure `subtotal` and `total_gst` are calculated and saved in the form state.
- Audited `Payments.tsx` to match new schema for `payment_method` and `reference_number`.
- Applied SQL migrations to 5 tables (`invoices`, `payments`, `stock_movements`, `customers`, `items`).

---

## [0.2.0] - 2026-04-04

### Added
- **Professional Theme**: Implemented "Deep Navy (#2E4057) & Teal (#048A81)" visual system.
- **Enhanced Dashboard**: Real-time business metrics (MTD Sales, AR/AP, Inventory value).
- **Inventory Stock Tracking**: Real-time stock movement log and manual adjustment tools.
- **Itemized Billing**: GST-compliant invoices with item selection, quantity, and auto-calculations.
- **Sequential Invoicing**: Automatic 'INV-YYYY-XXXX' numbering logic.
- **Report Center**: 13 business-critical reports (P&L, GST, Sales Register, etc.) with export UI.

### Technical Details
- Refactored `Billing.tsx` with complex state for item list management.
- Improved `inventory-hooks.ts` to handle both relative movements and absolute adjustments.
- Built sophisticated `Reports.tsx` UI with advanced configuration options.
- Implemented defensive checks in UI components to prevent crashes on undefined props.

### Design Decisions
- Prioritized clarity and professional aesthetics over generic UI.
- Standardized spacing and typography for readability in warehouse/office environments.

---

## [0.1.0] - 2026-04-04
