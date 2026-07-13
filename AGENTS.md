# AGENTS.md

## Cursor Cloud specific instructions

### Stack

- Angular 19 (standalone components), TypeScript, RxJS
- Package manager: npm (`package-lock.json`)

### Commands

- Install: `npm install`
- Dev server: `npm start` (http://localhost:4200/)
- Unit tests: `npm test -- --watch=false --browsers=ChromeHeadless`
- Production build: `npm run build`

### Notes

- Purchase flows share `PurchaseService.submitPurchase()` with a `PurchaseType` enum (`SupplierProfile` | `AuditCredit`).
- Supplier search returns list data and Shortlisted count together; search input is debounced at 400ms.
- After a purchase, refresh summary/counts only — do not reload the full supplier list or reset Map/List view state.
