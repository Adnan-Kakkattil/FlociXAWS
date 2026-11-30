/**
 * Live create → list verification against the local adapter + Floci.
 * Usage: node scripts/test-floci-services.mjs
 * Requires adapter on :8787 with FLOCI_ENDPOINT_URL set.
 */
const BASE = process.env.ADAPTER_URL || 'http://localhost:8787';
const REGION = process.env.AWS_DEFAULT_REGION || 'ap-south-1';
const stamp = Date.now().toString(36);

const CASES = [
  { service: 's3', body: { name: `lab-${stamp}-bucket` } },
  { service: 'sqs', body: { name: `lab-${stamp}-queue` } },
  { service: 'sns', body: { name: `lab-${stamp}-topic` } },
  { service: 'dynamodb', body: { name: `lab_${stamp}_table`, partitionKey: 'id' } },
  { service: 'iam', body: { name: `lab-${stamp}-user` } },
  { service: 'ssm', body: { name: `/lab/${stamp}/param`, value: 'hello', type: 'String' } },
  { service: 'secretsmanager', body: { name: `lab-${stamp}-secret`, secretString: '{"k":"v"}' } },
  { service: 'kms', body: { description: `lab ${stamp}`, alias: `lab-${stamp}` } },
  { service: 'logs', body: { name: `/lab/${stamp}` } },
  { service: 'events', body: { name: `lab-${stamp}-bus` } },
  { service: 'ecr', body: { name: `lab-${stamp}-repo` } },
  { service: 'stepfunctions', body: { name: `lab-${stamp}-sfn`, definition: '{"StartAt":"P","States":{"P":{"Type":"Pass","End":true}}}' } },
  { service: 'route53', body: { name: `${stamp}.lab.example.` } },
  { service: 'acm', body: { domainName: `${stamp}.lab.example` } },
  { service: 'ses', body: { email: `lab-${stamp}@example.com` } },
  { service: 'kinesis', body: { name: `lab-${stamp}-stream`, shardCount: 1 } },
  { service: 'ecs', body: { name: `lab-${stamp}-cluster` } },
  { service: 'cognito', body: { name: `lab-${stamp}-pool` } },
  { service: 'lambda', body: { name: `lab-${stamp}-fn`, runtime: 'nodejs20.x', handler: 'index.handler' } },
  { service: 'cloudformation', body: { name: `lab-${stamp}-stack`, templateBody: '{"AWSTemplateFormatVersion":"2010-09-09","Resources":{"B":{"Type":"AWS::S3::Bucket"}}}' } },
];

async function json(path, init) {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
  });
  const body = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, body };
}

const results = [];
const health = await json('/api/health');
if (!health.ok) {
  console.error('Adapter health failed', health.status, health.body);
  process.exit(1);
}
console.log(`Floci ${health.body.flociVersion} · catalog ${health.body.catalog?.length} services`);

for (const c of CASES) {
  const row = { service: c.service, create: '—', list: '—', note: '' };
  try {
    const created = await json(`/api/services/${c.service}/create`, {
      method: 'POST',
      body: JSON.stringify({ ...c.body, region: REGION }),
    });
    if (!created.ok) {
      row.create = 'FAIL';
      row.note = created.body.error || `HTTP ${created.status}`;
      results.push(row);
      console.log(`✖ ${c.service} create: ${row.note}`);
      continue;
    }
    row.create = 'OK';

    const listed = await json(`/api/services/${c.service}/list?region=${REGION}`);
    if (!listed.ok) {
      row.list = 'FAIL';
      row.note = listed.body.error || `HTTP ${listed.status}`;
    } else {
      const n = listed.body.items?.length ?? 0;
      row.list = n > 0 ? `OK (${n})` : 'EMPTY';
      if (n === 0) row.note = 'create succeeded but list empty';
    }
    console.log(`${row.list.startsWith('OK') && row.create === 'OK' ? '✔' : '⚠'} ${c.service}: create=${row.create} list=${row.list}${row.note ? ' · ' + row.note : ''}`);
  } catch (e) {
    row.create = 'ERROR';
    row.note = e.message;
    console.log(`✖ ${c.service}: ${e.message}`);
  }
  results.push(row);
}

const pass = results.filter((r) => r.create === 'OK' && String(r.list).startsWith('OK')).length;
const fail = results.length - pass;
console.log(`\n${pass}/${results.length} passed · ${fail} failed`);

import { writeFileSync } from 'node:fs';
writeFileSync(new URL('../docs/service-test-results.json', import.meta.url), JSON.stringify({ when: new Date().toISOString(), pass, fail, results }, null, 2));
process.exit(fail ? 1 : 0);
