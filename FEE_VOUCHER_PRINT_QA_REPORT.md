# FEE_VOUCHER_PRINT_QA_REPORT.md

## 1. Print Architecture
- **Page Geometry:** `@page { size: A4 landscape; margin: 0; }`, `.edu-voucher-sheet { width: 297mm; min-height: 210mm; padding: 8mm; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4mm; }`
- **Copy Height:** `.edu-voucher-card { height: 194mm; }` (fits inside `210mm - 16mm` vertical padding on a single A4 landscape page).
- **Theme Isolation:** Printed output forces `#ffffff` paper background and `#0f172a` ink regardless of whether the application is in dark mode.
- **UI Isolation (`createPortal`):** `VoucherModal.jsx` renders a dedicated `.edu-print-portal` directly under `document.body`. During `@media print`, `body > *:not(.edu-print-portal)` is hidden with `display: none !important`, ensuring zero sidebar, navbar, modal overlay, or scrollbars appear in print/PDF output.

## 2. Non-Destructive Print & Download Guarantees
- Opening `VoucherModal` or clicking **Print / Save as PDF (A4)** triggers only `window.print()`. It makes zero `POST`/`PUT`/`DELETE` API calls and never creates duplicate fees or alters payment status.
- Clicking **Server PDF** calls the preserved `onDownloadPDF` (`GET /api/fees/:id/download-pdf`).

## 3. Browser / PDF Verification Status
- **Code & Build Verification:** `oxlint` passed with 0 warnings and 0 errors; `vite build` succeeded cleanly.
- **Live Headless Browser / PDF Capture:** Automated Chrome connection was unavailable in this environment (`DevToolsActivePort` missing because Chrome remote debugging is not active). Manual browser print/Save-as-PDF inspection should be performed in Chrome (`Ctrl+P` → Layout: Landscape, Paper: A4, Background graphics: On).
