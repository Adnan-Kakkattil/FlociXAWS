import cors from 'cors';
import express from 'express';
import { CAPABILITIES } from './capabilities.js';
import { config } from './config.js';
import * as s3 from './adapters/s3.js';
import { listCatalog, probeCaller, runService } from './adapters/handlers.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '25mb' }));

function sendError(res, err) {
  const code = err.code || err.Code || err.name || 'BACKEND';
  const status =
    code === 'UNCONFIGURED' ? 503
      : code === 'UNREACHABLE' ? 503
        : code === 'UNSUPPORTED' ? 501
          : code === 'VALIDATION' ? 400
            : code === 'NotFound' || code === 'NoSuchBucket' || code === 'NoSuchKey' || code === 'ResourceNotFoundException' ? 404
              : err.$metadata?.httpStatusCode || 500;
  res.status(status).json({
    error: err.message || String(err),
    code: ['NoSuchBucket', 'NoSuchKey', 'ResourceNotFoundException', 'NotFound'].includes(code) ? 'NOT_FOUND' : code,
    details: err.Code || err.name || undefined,
  });
}

async function flociHealth() {
  if (!config.endpoint) return null;
  const res = await fetch(`${config.endpoint}/_floci/health`);
  if (!res.ok) throw new Error(`Floci health HTTP ${res.status}`);
  return res.json();
}

app.get('/api/health', async (_req, res) => {
  if (!config.endpoint) {
    return res.status(503).json({
      code: 'UNCONFIGURED',
      error: 'FLOCI_ENDPOINT_URL is not set. Example: FLOCI_ENDPOINT_URL=http://localhost:4566',
      setup: [
        'Start Floci: wsl docker run -d --name floci -p 4566:4566 -v /var/run/docker.sock:/var/run/docker.sock floci/floci:latest',
        'Set FLOCI_ENDPOINT_URL=http://localhost:4566',
        'Set AWS_ACCESS_KEY_ID=test and AWS_SECRET_ACCESS_KEY=test',
        'Restart the adapter: npm run server',
      ],
    });
  }

  try {
    const health = await flociHealth();
    let identity = null;
    try { identity = await probeCaller(config.region); } catch { /* STS may still warm up */ }
    res.json({
      ok: true,
      endpoint: config.endpoint,
      region: config.region,
      flociVersion: health?.version,
      flociEdition: health?.edition,
      services: health?.services ?? {},
      identity,
      capabilities: CAPABILITIES,
      catalog: Object.keys(listCatalog()),
    });
  } catch (err) {
    res.status(503).json({
      code: 'UNREACHABLE',
      error: `Floci at ${config.endpoint} did not respond: ${err.message}`,
      endpoint: config.endpoint,
    });
  }
});

app.get('/api/capabilities', async (_req, res) => {
  try {
    const health = config.endpoint ? await flociHealth().catch(() => null) : null;
    res.json({
      capabilities: CAPABILITIES,
      catalog: listCatalog(),
      endpointConfigured: Boolean(config.endpoint),
      flociServices: health?.services ?? {},
      flociVersion: health?.version ?? null,
    });
  } catch (err) {
    sendError(res, err);
  }
});

app.get('/api/services/:service/list', async (req, res) => {
  try {
    const region = String(req.query.region || config.region);
    res.json(await runService(req.params.service, 'list', region, {}));
  } catch (err) {
    sendError(res, err);
  }
});

app.post('/api/services/:service/create', async (req, res) => {
  try {
    const region = String(req.body?.region || req.query.region || config.region);
    const result = await runService(req.params.service, 'create', region, req.body || {});
    res.status(201).json({ item: result });
  } catch (err) {
    sendError(res, err);
  }
});

/* ---- dedicated S3 object APIs (learning flow) ---- */
app.get('/api/s3/buckets', async (req, res) => {
  try { res.json(await s3.listBuckets(req.query.region)); }
  catch (err) { sendError(res, err); }
});
app.post('/api/s3/buckets', async (req, res) => {
  try {
    const name = String(req.body?.name || '').trim();
    if (!name) { const err = new Error('Bucket name is required.'); err.code = 'VALIDATION'; throw err; }
    res.status(201).json(await s3.createBucket(name, req.body?.region));
  } catch (err) { sendError(res, err); }
});
app.get('/api/s3/buckets/:bucket/objects', async (req, res) => {
  try { res.json(await s3.listObjects(req.params.bucket, req.query.region, req.query.prefix || '')); }
  catch (err) { sendError(res, err); }
});
app.post('/api/s3/buckets/:bucket/objects', async (req, res) => {
  try {
    const { key, body, contentType, region } = req.body || {};
    if (!key) { const err = new Error('Object key is required.'); err.code = 'VALIDATION'; throw err; }
    if (!Array.isArray(body)) { const err = new Error('Object body must be an array of bytes.'); err.code = 'VALIDATION'; throw err; }
    res.status(201).json(await s3.putObject(req.params.bucket, region, { key, body, contentType }));
  } catch (err) { sendError(res, err); }
});
app.get('/api/s3/buckets/:bucket/object', async (req, res) => {
  try {
    const key = String(req.query.key || '');
    if (!key) { const err = new Error('Query parameter key is required.'); err.code = 'VALIDATION'; throw err; }
    res.json(await s3.headObject(req.params.bucket, req.query.region, key));
  } catch (err) { sendError(res, err); }
});
app.delete('/api/s3/buckets/:bucket/object', async (req, res) => {
  try {
    const key = String(req.query.key || '');
    if (!key) { const err = new Error('Query parameter key is required.'); err.code = 'VALIDATION'; throw err; }
    res.json(await s3.deleteObject(req.params.bucket, req.query.region, key));
  } catch (err) { sendError(res, err); }
});

app.listen(config.port, () => {
  console.log(`[floci-adapter] http://localhost:${config.port}`);
  console.log(`[floci-adapter] endpoint=${config.endpoint || '(not configured)'}`);
});
