# FlociXAWS

Local AWS Management Console learning lab backed by [Floci](https://github.com/floci-io/floci).

## Quick start

```bash
npm install
npm --prefix server install
npm run check:manifest
# Terminal A — Floci adapter (never talks to public AWS)
set FLOCI_ENDPOINT_URL=http://localhost:4566
npm run server
# Terminal B — UI
npm run dev
```

Open http://localhost:5173/console/home?region=ap-south-1

## Scope

- **138 modules** across **13** Floci categories (see `docs/coverage-matrix.md`)
- Console Home shell preserved (header, search, favorites, widget board, region, account)
- S3 learning flow: Buckets ? Create ? Objects ? Upload via `server/adapters/s3.js`
- Nested capabilities (S3 Vectors/Tables, DynamoDB Streams, EC2 Instance Connect, …) resolve to the correct parent workspace

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Vite UI with `/api` proxy to the adapter |
| `npm run server` | Floci backend adapter on :8787 |
| `npm run check:manifest` | Assert 138 modules / 13 categories |
| `npm run build` | Type-check + production build |
