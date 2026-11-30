const endpoint = process.env.FLOCI_ENDPOINT_URL || process.env.AWS_ENDPOINT_URL || '';

export const config = {
  port: Number(process.env.PORT || 8787),
  endpoint: endpoint.replace(/\/$/, ''),
  region: process.env.AWS_DEFAULT_REGION || 'ap-south-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'test',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'test',
  },
  /** Never fall back to public AWS. */
  forcePathStyle: true,
};

export function assertConfigured() {
  if (!config.endpoint) {
    const err = new Error('FLOCI_ENDPOINT_URL is not set. Start Floci and set FLOCI_ENDPOINT_URL=http://localhost:4566');
    err.code = 'UNCONFIGURED';
    throw err;
  }
}
