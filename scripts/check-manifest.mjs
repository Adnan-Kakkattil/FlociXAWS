import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

// Evaluate the generated TS as JSON-ish by stripping types with a light transform,
// then importing via dynamic data. Prefer reading the JSON companion for the CI gate.
const counts = JSON.parse(readFileSync(new URL('../docs/module-counts.json', import.meta.url), 'utf8'));
const src = readFileSync(new URL('../src/data/modules.generated.ts', import.meta.url), 'utf8');
const match = src.match(/EXPECTED_MODULE_COUNT = (\d+)/);
const expected = Number(match?.[1] ?? 0);
const routeMatches = [...src.matchAll(/"route": "(\/console[^"]+)"/g)].map((m) => m[1]);
const names = [...src.matchAll(/"name": "([^"]+)"/g)].map((m) => m[1]);
const uniqueRoutes = new Set(routeMatches.map((r) => r.split('?')[0]));
const uniqueNames = new Set(names);

const errors = [];
if (counts.categories !== 13) errors.push(`categories ${counts.categories} !== 13`);
if (counts.modules !== 138) errors.push(`modules ${counts.modules} !== 138`);
if (expected !== 138) errors.push(`EXPECTED_MODULE_COUNT ${expected} !== 138`);
if (names.length !== 138) errors.push(`name entries ${names.length} !== 138`);
if (uniqueNames.size !== 138) errors.push(`duplicate module names: ${names.length - uniqueNames.size}`);

if (errors.length) {
  console.error('Manifest check FAILED:');
  for (const e of errors) console.error(' -', e);
  process.exit(1);
}

console.log(`Manifest OK: ${counts.modules} modules across ${counts.categories} categories.`);
console.log(`Distinct base routes: ${uniqueRoutes.size}`);
void createRequire;
