# FlociXAWS

Local AWS Management Console learning lab backed by [Floci](https://github.com/floci-io/floci).

## Quick start (Windows + WSL Docker)

```bash
# 1) Floci (WSL)
npm run floci:up

# 2) Backend adapter (PowerShell) — never calls public AWS
$env:FLOCI_ENDPOINT_URL='http://127.0.0.1:4566'
$env:AWS_ACCESS_KEY_ID='test'
$env:AWS_SECRET_ACCESS_KEY='test'
$env:AWS_DEFAULT_REGION='ap-south-1'
npm --prefix server install
npm run server

# 3) UI
npm install
npm run dev
```

Open http://localhost:5173/console/home?region=ap-south-1

## Verify services

```bash
npm run test:services    # create ? list against live Floci (expects adapter on :8787)
npm run check:manifest   # 138 modules / 13 categories
```

## What's wired

- **138 modules** discoverable via search, Services menu, directory, and deep links
- **Live Floci adapters** with list + create forms for: S3, SQS, SNS, DynamoDB, IAM, SSM, Secrets Manager, KMS, Lambda, CloudWatch Logs, EventBridge, CloudFormation, ECR, Step Functions, Route 53, ACM, SES, Kinesis, ECS, Cognito (+ S3 object upload flow)
- Dynamic forms render from the server catalog (`/api/capabilities`) so supported create fields stay in sync with the adapter

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run floci:up` | Start Floci container in WSL |
| `npm run floci:down` | Remove Floci container |
| `npm run server` | Adapter on :8787 |
| `npm run dev` | Vite UI (proxies `/api`) |
| `npm run test:services` | Live create/list suite |
| `npm run check:manifest` | Manifest count gate |
