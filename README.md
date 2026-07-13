# Meshworks

Angular supplier explorer with shared purchase flows for **Supplier Profiles** and **Audit Credits**.

## Features

- Map / List supplier views with preserved search, filters, and sort
- Debounced search (400ms) that updates the supplier list and Shortlisted count from one API response
- Shared purchase dialog + validation for both purchase types (`PurchaseType` enum)
- After purchase, only summary/counts refresh — the current view and filters stay put
- Audit Credit UX: remaining limit hint, integer-only input, disabled Save until valid, confirmation step, success toast, loading spinner

## Run

```bash
npm install
npm start
```

Open http://localhost:4200/

## Test

```bash
npm test -- --watch=false --browsers=ChromeHeadless
```

## Build

```bash
npm run build
```
