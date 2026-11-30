import { SERVICE_BY_ID, type Category } from './services';

/**
 * Local asset manifest keyed by stable service ID.
 *
 * Exact console / Architecture-icon SVGs are not bundled yet. Until a file is
 * dropped into `src/assets/services/<id>.svg` and `exact` is flipped to true,
 * services render a labeled fallback tile. Every fallback is recorded in
 * MISSING_ICON_INVENTORY so the substitution is visible and auditable.
 */
const CATEGORY_COLOR: Record<Category, string> = {
  Analytics: '#8C4FFF',
  'Application Integration': '#E7157B',
  Blockchain: '#ED7100',
  'Business Applications': '#DD344C',
  'Cloud Financial Management': '#7AA116',
  Compute: '#ED7100',
  Containers: '#ED7100',
  'Customer Enablement': '#DD344C',
  Database: '#C925D1',
  'Developer Tools': '#C925D1',
  'End User Computing': '#7AA116',
  'Front-end Web & Mobile': '#DD344C',
  'Game Development': '#E7157B',
  'Internet of Things': '#7AA116',
  'Machine Learning': '#01A88D',
  'Management & Governance': '#E7157B',
  'Media Services': '#ED7100',
  'Migration & Transfer': '#7AA116',
  'Networking & Content Delivery': '#8C4FFF',
  'Quantum Technologies': '#ED7100',
  Satellite: '#232F3E',
  'Security, Identity, & Compliance': '#DD344C',
  Storage: '#7AA116',
};

export interface IconAsset {
  serviceId: string;
  /** Short label drawn on the fallback tile. */
  label: string;
  color: string;
  /** True once an official SVG has been bundled for this service. */
  exact: boolean;
  source: 'console-svg' | 'architecture-icon' | 'fallback';
}

const SHORT_LABELS: Record<string, string> = {
  s3: 'S3', ec2: 'EC2', iam: 'IAM', vpc: 'VPC', rds: 'RDS', sqs: 'SQS', sns: 'SNS', kms: 'KMS',
  ecs: 'ECS', eks: 'EKS', ecr: 'ECR', ssm: 'SSM', acm: 'ACM', dms: 'DMS', emr: 'EMR', efs: 'EFS',
  fsx: 'FSx', elb: 'ELB', dynamodb: 'DDB', lambda: 'λ', cloudwatch: 'CW', cloudfront: 'CF',
  route53: 'R53', billing: '$', costexplorer: '$', cloudformation: 'CFN', apigateway: 'API',
};

function initials(name: string) {
  const words = name.replace(/^(AWS|Amazon)\s+/i, '').split(/\s+/);
  return (words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2)).toUpperCase();
}

export function iconFor(serviceId: string): IconAsset {
  const svc = SERVICE_BY_ID[serviceId];
  return {
    serviceId,
    label: SHORT_LABELS[serviceId] ?? (svc ? initials(svc.name) : '?'),
    color: svc ? CATEGORY_COLOR[svc.category] : '#5F6B7A',
    exact: false,
    source: 'fallback',
  };
}

export const MISSING_ICON_INVENTORY = Object.keys(SERVICE_BY_ID).map((id) => ({
  serviceId: id,
  needed: 'console-svg or architecture-icon',
  substitution: 'labeled category-color tile',
}));
