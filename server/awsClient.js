import { config, assertConfigured } from './config.js';

/** Shared AWS SDK client options — always local Floci, never public AWS. */
export function clientOpts(region) {
  assertConfigured();
  return {
    region: region || config.region,
    endpoint: config.endpoint,
    credentials: config.credentials,
    maxAttempts: 2,
  };
}

export function s3Opts(region) {
  return { ...clientOpts(region), forcePathStyle: true };
}
