/**
 * Capability registry. A successful List does not imply Create/Delete/etc.
 * Values are refined at runtime by probing the installed Floci build.
 */
export const CAPABILITIES = {
  s3: {
    ListBuckets: 'supported',
    CreateBucket: 'supported',
    DeleteBucket: 'supported',
    ListObjectsV2: 'supported',
    PutObject: 'supported',
    GetObject: 'supported',
    DeleteObject: 'supported',
    HeadObject: 'supported',
  },
  'emr-containers': {
    ListVirtualClusters: 'future',
    CreateVirtualCluster: 'future',
  },
};

export function isEnabled(service, operation) {
  const status = CAPABILITIES[service]?.[operation];
  return status === 'supported';
}
