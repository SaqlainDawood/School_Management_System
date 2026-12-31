# FRONTEND_CHANGELOG.md

## Phase 7 — Approved Three-Copy School Fee Voucher & Class-Wise Filtering
- **Added `src/components/fees/SchoolFeeVoucher.jsx`**: Implements the approved A4 landscape three-copy fee challan (`Student Copy`, `School Copy`, `Bank Copy`) with real record data binding, PKR amount-in-words display formatting, and safe bank-details handling.
- **Added `src/components/fees/SchoolFeeVoucher.css`**: Implements exact `297mm × 210mm` three-column layout, Midnight Navy/Royal Indigo styling, and `@media print` `.edu-print-portal` isolation.
- **Updated `src/components/modals/VoucherModal.jsx`**: Integrated `<SchoolFeeVoucher />`, added `.edu-print-portal` via `createPortal`, preserved `Payment Details` tab and `Server PDF` download, and added `autoPrint` support.
- **Updated `src/pages/admin/Fees.jsx`**: Added class-wise filter (`All Classes (Grouped)` + individual classes), search bar, class section headers with subtotals, and direct row print button (`FiPrinter`).
