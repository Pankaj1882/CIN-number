# CIN Checker — Indian Company & LLP Identity Decoder

A client-side React + TypeScript utility for structural validation and decoding of Indian Corporate Identity Numbers (CINs) and commonly formatted LLP Identification Numbers (LLPINs).

## Features

- Batch input: one identifier per line, up to 5,000 non-empty rows.
- CIN segment parsing, state/classification lookup, and warnings for unmapped industry descriptions.
- LLPIN shape validation with explicit caveat that the reviewed MCA sources do not publish a definitive public grammar.
- Independent segment errors, duplicate marking, filters, expandable details, CSV export and copy results.
- CSV quoting and spreadsheet formula-injection mitigation.
- Responsive desktop table and mobile result cards.
- No backend, account, database, external API or identifier upload.

## Local development

Requires Node.js 20+.

```bash
npm install
npm run dev
```

## Quality checks

```bash
npm run test
npm run lint
npm run build
```

## Deployment (Vercel)

1. Push this repository to GitHub.
2. Import the repository in Vercel.
3. Framework preset: Vite.
4. Build command: `npm run build`.
5. Output directory: `dist`.
6. Deploy. `vercel.json` includes an SPA fallback rewrite.

## Important limitation

A successful result means only that the identifier matches this application's documented structural rules. It does not verify MCA allocation, company existence, active status, registered office, filing compliance or current stock-exchange listing status. See [RESEARCH.md](./RESEARCH.md) for source hierarchy, mappings and assumptions.
