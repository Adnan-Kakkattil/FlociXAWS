import {
  CreateBucketCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  ListBucketsCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { config, assertConfigured } from '../config.js';
import { isEnabled } from '../capabilities.js';
import { normalizeError } from '../errors.js';

function client(region) {
  assertConfigured();
  return new S3Client({
    region: region || config.region,
    endpoint: config.endpoint,
    forcePathStyle: config.forcePathStyle,
    credentials: config.credentials,
    // Do not use the host credential chain or public AWS.
    maxAttempts: 2,
  });
}

async function call(fn) {
  try {
    return await fn();
  } catch (err) {
    throw normalizeError(err);
  }
}

function unsupported(op) {
  const err = new Error(`S3 operation ${op} is not enabled for this Floci build.`);
  err.code = 'UNSUPPORTED';
  throw err;
}

export async function listBuckets(region) {
  if (!isEnabled('s3', 'ListBuckets')) unsupported('ListBuckets');
  return call(async () => {
    const out = await client(region).send(new ListBucketsCommand({}));
    return { buckets: out.Buckets ?? [] };
  });
}

export async function createBucket(name, region) {
  if (!isEnabled('s3', 'CreateBucket')) unsupported('CreateBucket');
  return call(async () => {
    const r = region || config.region;
    const input = { Bucket: name };
    if (r !== 'us-east-1') {
      input.CreateBucketConfiguration = { LocationConstraint: r };
    }
    await client(r).send(new CreateBucketCommand(input));
    return { name, region: r };
  });
}

export async function listObjects(bucket, region, prefix = '') {
  if (!isEnabled('s3', 'ListObjectsV2')) unsupported('ListObjectsV2');
  return call(async () => {
    const out = await client(region).send(
      new ListObjectsV2Command({
        Bucket: bucket,
        Prefix: prefix || undefined,
        Delimiter: '/',
      }),
    );
    return {
      objects: out.Contents ?? [],
      commonPrefixes: (out.CommonPrefixes ?? []).map((p) => p.Prefix).filter(Boolean),
    };
  });
}

export async function putObject(bucket, region, { key, body, contentType }) {
  if (!isEnabled('s3', 'PutObject')) unsupported('PutObject');
  return call(async () => {
    const bytes = Buffer.from(body);
    await client(region).send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: bytes,
        ContentType: contentType || 'application/octet-stream',
      }),
    );
    return { bucket, key, size: bytes.length };
  });
}

export async function headObject(bucket, region, key) {
  if (!isEnabled('s3', 'HeadObject')) unsupported('HeadObject');
  return call(async () => {
    const out = await client(region).send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    return {
      key,
      contentType: out.ContentType,
      contentLength: out.ContentLength,
      lastModified: out.LastModified,
      eTag: out.ETag,
    };
  });
}

export async function getObjectText(bucket, region, key) {
  if (!isEnabled('s3', 'GetObject')) unsupported('GetObject');
  return call(async () => {
    const out = await client(region).send(new GetObjectCommand({ Bucket: bucket, Key: key }));
    const bytes = await out.Body.transformToByteArray();
    return {
      key,
      contentType: out.ContentType,
      contentLength: out.ContentLength,
      bodyBase64: Buffer.from(bytes).toString('base64'),
    };
  });
}

export async function deleteObject(bucket, region, key) {
  if (!isEnabled('s3', 'DeleteObject')) unsupported('DeleteObject');
  return call(async () => {
    await client(region).send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
    return { deleted: true, key };
  });
}
