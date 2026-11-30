import { config } from './config.js';

const CONNECT_CODES = new Set([
  'ECONNREFUSED',
  'ENOTFOUND',
  'EAI_AGAIN',
  'ETIMEDOUT',
  'ECONNRESET',
  'UND_ERR_CONNECT_TIMEOUT',
  'TimeoutError',
]);

/** Turn AWS SDK / Node connection failures into a stable UNREACHABLE error. */
export function normalizeError(err) {
  if (!err) return err;
  if (err.code === 'UNCONFIGURED' || err.code === 'UNREACHABLE' || err.code === 'UNSUPPORTED' || err.code === 'VALIDATION') {
    return err;
  }

  const nested = [];
  if (Array.isArray(err.errors)) nested.push(...err.errors);
  if (err.cause) nested.push(err.cause);

  const codes = [err.code, err.name, err.Code, ...nested.map((e) => e?.code || e?.name)].filter(Boolean);
  const isConnect = codes.some((c) => CONNECT_CODES.has(c))
    || err.name === 'AggregateError'
    || /fetch failed|connect ECONNREFUSED|socket hang up/i.test(String(err.message || ''));

  if (isConnect) {
    const out = new Error(
      `Cannot reach Floci at ${config.endpoint || '(no endpoint)'}. Start it with: npm run floci:up`,
    );
    out.code = 'UNREACHABLE';
    out.cause = err;
    return out;
  }

  return err;
}

export function sendError(res, err) {
  const normalized = normalizeError(err);
  const code = normalized.code || normalized.Code || normalized.name || 'BACKEND';
  const status =
    code === 'UNCONFIGURED' || code === 'UNREACHABLE' ? 503
      : code === 'UNSUPPORTED' ? 501
        : code === 'VALIDATION' ? 400
          : code === 'NotFound' || code === 'NoSuchBucket' || code === 'NoSuchKey' || code === 'ResourceNotFoundException' ? 404
            : normalized.$metadata?.httpStatusCode || 500;

  res.status(status).json({
    error: normalized.message || String(normalized),
    code: ['NoSuchBucket', 'NoSuchKey', 'ResourceNotFoundException', 'NotFound'].includes(code) ? 'NOT_FOUND' : code,
    details: normalized.Code || normalized.name || undefined,
    setup: code === 'UNREACHABLE' || code === 'UNCONFIGURED'
      ? [
          'npm run floci:up',
          'Ensure FLOCI_ENDPOINT_URL=http://localhost:4566',
          'Restart adapter: npm run server',
        ]
      : undefined,
  });
}
