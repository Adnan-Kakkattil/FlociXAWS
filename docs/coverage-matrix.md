# Coverage matrix

Manifest: **138 modules / 13 categories** (`npm run check:manifest`).

Floci under test: **2.6.0** (`floci/floci:latest`).

## Live create → list (adapter)

Run: `FLOCI_ENDPOINT_URL=http://localhost:4566 npm run server` then `npm run test:services`.

| Service | Create | List | Visual | Notes |
| --- | --- | --- | --- | --- |
| s3 | tested | tested | documentation-matched | Dedicated object browser + upload |
| sqs | tested | tested | approximate | Dynamic form UI |
| sns | tested | tested | approximate | Dynamic form UI |
| dynamodb | tested | tested | approximate | Partition/sort key form |
| iam | tested | tested | approximate | Create user |
| ssm | tested | tested | approximate | Parameter Store |
| secretsmanager | tested | tested | approximate | Secret string form |
| kms | tested | tested | approximate | Key + optional alias |
| logs | tested | tested | approximate | Log groups |
| events | tested | tested | approximate | Event buses |
| ecr | tested | tested | approximate | Repositories |
| stepfunctions | tested | tested | documentation-matched | Graph shell + live list/create |
| route53 | tested | tested | approximate | Hosted zones |
| acm | tested | tested | approximate | Request certificate |
| ses | tested | tested | approximate | Verify email identity |
| kinesis | tested | tested | approximate | Streams |
| ecs | tested | tested | approximate | Clusters |
| cognito | tested | tested | approximate | User pools |
| lambda | tested | tested | approximate | Zip via JSZip |
| cloudformation | tested | tested | approximate | Stack from template |
| efs / ec2 / rds / scheduler / service-quotas | cataloged | partial | approximate | Handlers present; Docker-backed ops need socket |
| Remaining modules | unavailable adapter | discoverable | approximate | Scaffolded workspace + availability message |

Latest results: `docs/service-test-results.json` (20/20 passed on last run).

## Asset substitutions

| Asset | Substitution |
| --- | --- |
| AWS wordmark | Placeholder SVG in `Icons.tsx` |
| Service icons | Category-color tiles (`iconManifest.ts`) |
