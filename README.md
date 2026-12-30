# CIN & LLPIN Checker

A fast, client-side web tool to validate and decode Indian **Corporate Identity Numbers (CIN)** and **Limited Liability Partnership Identification Numbers (LLPIN)** in bulk—built for Chartered Accountants, lawyers, and compliance teams.

## What It Checks & Decodes

- **Valid vs. Invalid (with exact diagnostics):** Pinpoints every structural or regulatory error in a line (wrong length, invalid listing flag, non-numeric NIC code, unknown State/ROC code, future/implausible incorporation year, unknown company type, all-zero registration number, missing LLPIN hyphen, or regulatory mismatches such as a Listed Private Limited `L...PTC` or an `OPC` incorporated before 2014).
- **Entity Kind:** Company (CIN) vs. LLP (LLPIN).
- **Listing Status:** Listed (`L`), Unlisted (`U`), or N/A for LLPINs.
- **State / ROC Jurisdiction:** Full Indian State, Union Territory, and split/legacy ROC code coverage (e.g., `MH`, `DL`, `KA`, `TN`, `TS`/`TG`, `OD`/`OR`, `PN`, `UW`, `WR`, `TZ`).
- **Year of Incorporation:** 4-digit year validation (`1850`–current year).
- **Company Type:** `PTC`, `PLC`, `OPC`, `GOI`, `SGC`, `NPL`, `FTC`, `FLC`, `ULL`, `ULT`, `GAP`, `GAT`.
- **NIC Industry Sector:** Maps the 5-digit NIC code's 2-digit division to its industry sector.
- **Bulk & Power-User Features:** Duplicate detection across lines, instant search & KPI filtering, expandable character-by-character segment breakdown, `.txt`/`.csv` import, CSV export, and paginated rendering for thousands of lines.

## Tech Stack

- **React 19 + TypeScript + Vite 8**
- **Tailwind CSS v4**
- **Vitest** for parser unit tests
- **Lucide React** for icons

## Local Development

```bash
npm install
npm run dev
```

## Run Tests, Lint & Build

```bash
npm test
npm run lint
npm run build
```

## Deploy

The production build outputs static files to `dist/` and can be deployed with zero backend configuration to:

- **Vercel:** Connect the GitHub repo (Framework Preset: Vite, Build Command: `npm run build`, Output Directory: `dist`).
- **Netlify:** Build command `npm run build`, Publish directory `dist`.
- **GitHub Pages:** Set `base` in `vite.config.ts` if deploying to a project subpath, then publish `dist/`.
