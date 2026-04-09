# AI Context for Embroidery-WMS

## Project Overview
- **Purpose**: A professional Warehouse Management System (WMS) for Embroidery and Textile businesses.
- **Tech Stack**: React, Vite, TailwindCSS (for base), Lucide Icons, Supabase (PostgreSQL), Framer Motion (for animations), **DOMPurify (for XSS protection)**.
- **Aesthetic**: Deep Navy (#2E4057) & Teal (#048A81) theme. White clean backgrounds. Modern professional card-based UI.

## Current State
- **Version**: 0.6.0
- **Status**: In Development
- **Last Updated**: 2026-04-09

## Security
- **Database Access**: All tables are secured with Row Level Security (RLS). Access is restricted to **Authenticated Users only** (deny by default for public).
- **Frontend Sanitization**: The `firestore.ts` shim enforces a strict "Deny by Default" policy, stripping unknown fields and protecting sensitive columns like `id`.
- **XSS Protection**: All user-generated content is sanitized using `DOMPurify` before rendering or printing (e.g., in `src/lib/print-utils.ts`).
- **Auth Hardening**: "Test Mode" bypasses are strictly limited to `import.meta.env.VITE_TEST_MODE` and disabled by default in production.
- **HTTP Headers**: Content Security Policy (CSP), HSTS, and X-Frame-Options are configured in `vite.config.ts`.

## Architecture
- **Database**: Supabase PostgreSQL with tables for `items`, `customers`, `invoices`, `payments`, `expenses`, `suppliers`, `supplier_payments`, and `stock_movements`.
- **Data Layer**: `src/lib/firestore.ts` acts as a compatibility shim (Sham) over Supabase, mimicking Firestore patterns while enforcing a whitelist for database columns via `ALLOWED_COLUMNS`.
- **Billing Engine**: Itemized GST-compliant billing with sequential numbering and real-time calculations (subtotal, GST, discount). The invoice layout is a professional A5 landscape boxed grid (Rs. currency formatting).

## File Structure
- `src/components`: UI components (Button, Input, Modal, Table, etc.)
- `src/lib`: Logic, utility functions, and custom hooks.
- `src/pages`: Main application screens (Dashboard, Inventory, Billing, etc.)
- `src/types`: TypeScript definitions for the domain entities.

## Key Components
### Purchases (NEW)
- **Location**: `src/pages/Purchases.tsx`
- **Purpose**: Multi-item purchase bill entry that links to suppliers and automatically updates stock levels and payables.

### Billing
- **Location**: `src/pages/Billing.tsx`
- **Purpose**: Handles complex invoices with itemized rows, GST calculations, and sequential INV numbers.

### Inventory
- **Location**: `src/pages/Inventory.tsx`
- **Purpose**: Tracks raw materials and finished goods with stock movement tracking. Features "Quick Adjust" for non-purchase stock updates.

### Reports
- **Location**: `src/pages/Reports.tsx`
- **Purpose**: 13 business critical reports for financial and operational tracking.

## Known Issues
- PDF generation is currently client-side only (using `jspdf` and `jspdf-autotable`).
- Advanced analytics on dashboard are using mock data until more transactions are recorded.
- **Security**: Production headers should be mirrored at the CDN/Proxy level (Vercel/Nginx) as Vite headers only apply to dev/preview.

## Development Notes
- **Supplier Billing (v0.5.7)**: Dedicated `Purchases` module added for recording supplier bills with multiple items. `Inventory` quick entries are now for "Adjustments" (absolute stock corrections) or "Production".
- **Financial Integrity**: All stock inflows (Purchases) automatically increase the linked supplier's `total_payable`. Outflows (Sales) are recorded via the `Billing` module.
- **Supabase Session Handling**: Direct `fetch` calls in hooks (like `recordStockMovement`) use `(window as any).supabaseSession?.access_token` for authenticated storage/RPC calls.
- **UUID Sanitization**: Always use `null` instead of `""` for foreign key fields (ending in `_id`) to avoid Postgres `22P02` syntax errors. This is handled globally in `src/lib/firestore.ts`.
- **Field Naming**: The `payments` table strictly uses `mode` and `reference_no`. The UI must match these names to satisfy database constraints.
