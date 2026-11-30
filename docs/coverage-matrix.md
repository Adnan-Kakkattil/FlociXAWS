# Coverage matrix

Generated against the route manifest (`EXPECTED_MODULE_COUNT = 138`, 13 categories).

Legend:
- **Visual**: `screenshot-matched` | `documentation-matched` | `approximate`
- **Ops**: `tested` | `unavailable` | `unverified` | `future`

| Module | Route | Parent | Screens | Visual | Verified ops | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| S3 | `/console/s3/buckets` | — | Bucket list, objects, upload, create | documentation-matched | ListBuckets, CreateBucket, ListObjectsV2, PutObject (unverified until Floci runs) | Adapter in `server/adapters/s3.js`; path-style; no public AWS fallback |
| S3 Vectors | `/console/s3/vector-buckets` | s3 | Vector buckets, indexes | approximate | unverified | Nested under S3 nav |
| S3 Tables | `/console/s3/table-buckets` | s3 | Table buckets, namespaces | approximate | unverified | Nested under S3 nav |
| Athena | `/console/athena/query-editor` | — | SQL editor shell | documentation-matched | unverified | Distinct editor layout |
| Step Functions | `/console/states/state-machines` | — | Graph placeholder | documentation-matched | unverified | Distinct graph layout |
| EMR on EKS | `/console/emr/on-eks/virtual-clusters` | — | Virtual clusters | approximate | future | Gated; discoverable |
| *(remaining 132 modules)* | see `src/data/modules.generated.ts` | varies | scaffolded IA | approximate | unverified | Generic workspace + service nav where defined |

## Asset substitutions

| Asset | Needed | Substitution |
| --- | --- | --- |
| AWS home wordmark | official SVG | Placeholder wordmark in `Icons.tsx` |
| Service artwork | console / Architecture icons | Labeled category-color tiles (`iconManifest.ts`) |
| Amazon Ember | font files | Open Sans / Arial fallback |

## Runtime

| Check | Status |
| --- | --- |
| Manifest count 138 / 13 | Pass (`npm run check:manifest`) |
| Direct URL per module | Pass (catch-all `/console/*` + manifest) |
| Global search | Pass (`searchModules`) |
| Service directory | Pass (`/console/services`) |
| Floci write → refresh → read (S3) | Blocked until Floci is running on this machine |
| Stop Floci → visible error, no AWS redirect | Adapter returns `UNREACHABLE`; SDK endpoint forced to `FLOCI_ENDPOINT_URL` |
