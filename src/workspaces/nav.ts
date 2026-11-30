import type { SideNavigationProps } from '@cloudscape-design/components';
import type { ModuleEntry } from '../data/modules';

type Item = SideNavigationProps.Item;

interface WorkspaceNav {
  header: { text: string; href: string };
  items: Item[];
}

const link = (text: string, href: string): Item => ({ type: 'link', text, href });
const section = (text: string, items: Item[]): Item => ({ type: 'section', text, items });

/** Service-specific left navigation keyed by workspace. */
export function navForModule(mod: ModuleEntry): WorkspaceNav {
  const r = (path: string) => `/console${path}`;
  const key = mod.route.split('?')[0];

  if (key.startsWith('/console/s3')) {
    return {
      header: { text: 'S3', href: r('/s3/buckets') },
      items: [
        section('Buckets', [
          link('General purpose buckets', r('/s3/buckets')),
          link('Directory buckets', r('/s3/directory-buckets')),
        ]),
        section('Access points', [
          link('Access Points', r('/s3/access-points')),
          link('Object Lambda Access Points', r('/s3/object-lambda')),
        ]),
        section('Tables and vectors', [
          link('Table buckets', r('/s3/table-buckets')),
          link('Vector buckets', r('/s3/vector-buckets')),
        ]),
        section('Storage management', [
          link('Storage Lens dashboards', r('/s3/storage-lens')),
          link('Batch Operations', r('/s3/batch')),
        ]),
        { type: 'divider' },
        link('Console Home', '/console/home'),
      ],
    };
  }

  if (key.startsWith('/console/ec2')) {
    return {
      header: { text: 'EC2', href: r('/ec2/instances') },
      items: [
        link('Dashboard', r('/ec2/dashboard')),
        section('Instances', [
          link('Instances', r('/ec2/instances')),
          link('Instance Connect', r('/ec2/instance-connect')),
          link('Launch Templates', r('/ec2/launch-templates')),
          link('Spot Requests', r('/ec2/spot')),
          link('Reserved Instances', r('/ec2/reserved-instances')),
          link('Dedicated Hosts', r('/ec2/dedicated-hosts')),
        ]),
        section('Images', [
          link('AMIs', r('/ec2/amis')),
          link('Snapshots', r('/ec2/snapshots')),
        ]),
        section('Elastic Block Store', [
          link('Volumes', r('/ec2/volumes')),
          link('Lifecycle Manager', r('/ec2/lifecycle-manager')),
        ]),
        section('Network & Security', [
          link('Security Groups', r('/ec2/security-groups')),
          link('Key Pairs', r('/ec2/key-pairs')),
          link('Elastic IPs', r('/ec2/elastic-ips')),
          link('Load Balancers', r('/ec2/load-balancers')),
          link('Classic Load Balancers', r('/ec2/load-balancers/classic')),
          link('Target Groups', r('/ec2/target-groups')),
        ]),
        section('Auto Scaling', [
          link('Auto Scaling Groups', r('/ec2/auto-scaling-groups')),
        ]),
        { type: 'divider' },
        link('Console Home', '/console/home'),
      ],
    };
  }

  if (key.startsWith('/console/lambda')) {
    return {
      header: { text: 'Lambda', href: r('/lambda/functions') },
      items: [
        link('Dashboard', r('/lambda/dashboard')),
        link('Functions', r('/lambda/functions')),
        link('Applications', r('/lambda/applications')),
        section('Floci lab', [
          link('MicroVMs', r('/lambda/floci/microvms')),
          link('Web Functions', r('/lambda/floci/web-functions')),
        ]),
        { type: 'divider' },
        link('Console Home', '/console/home'),
      ],
    };
  }

  if (key.startsWith('/console/dynamodb')) {
    return {
      header: { text: 'DynamoDB', href: r('/dynamodb/tables') },
      items: [
        link('Dashboard', r('/dynamodb/dashboard')),
        link('Tables', r('/dynamodb/tables')),
        link('Explore items', r('/dynamodb/explore')),
        link('Exports and imports', r('/dynamodb/exports')),
        link('Backups', r('/dynamodb/backups')),
        { type: 'divider' },
        link('Console Home', '/console/home'),
      ],
    };
  }

  if (key.startsWith('/console/sqs')) {
    return {
      header: { text: 'SQS', href: r('/sqs/queues') },
      items: [link('Queues', r('/sqs/queues')), { type: 'divider' }, link('Console Home', '/console/home')],
    };
  }

  if (key.startsWith('/console/sns')) {
    return {
      header: { text: 'SNS', href: r('/sns/topics') },
      items: [
        link('Topics', r('/sns/topics')),
        link('Subscriptions', r('/sns/subscriptions')),
        { type: 'divider' },
        link('Console Home', '/console/home'),
      ],
    };
  }

  if (key.startsWith('/console/iam')) {
    return {
      header: { text: 'IAM', href: r('/iam/dashboard') },
      items: [
        link('Dashboard', r('/iam/dashboard')),
        link('Users', r('/iam/users')),
        link('User groups', r('/iam/groups')),
        link('Roles', r('/iam/roles')),
        link('Policies', r('/iam/policies')),
        link('Identity providers', r('/iam/identity-providers')),
        link('Account settings', r('/iam/account-settings')),
        link('Access Analyzer', r('/iam/access-analyzer')),
        link('Session context (STS)', r('/iam/session-context')),
        { type: 'divider' },
        link('Console Home', '/console/home'),
      ],
    };
  }

  if (key.startsWith('/console/events')) {
    return {
      header: { text: 'EventBridge', href: r('/events/overview') },
      items: [
        link('Overview', r('/events/overview')),
        link('Event buses', r('/events/buses')),
        link('Rules', r('/events/rules')),
        link('Schedules', r('/events/schedules')),
        link('Schedule groups', r('/events/schedule-groups')),
        link('Pipes', r('/events/pipes')),
        { type: 'divider' },
        link('Console Home', '/console/home'),
      ],
    };
  }

  if (key.startsWith('/console/cloudwatch')) {
    return {
      header: { text: 'CloudWatch', href: r('/cloudwatch/metrics') },
      items: [
        link('All metrics', r('/cloudwatch/metrics')),
        link('Log groups', r('/cloudwatch/logs/groups')),
        link('RUM', r('/cloudwatch/rum')),
        link('X-Ray traces', r('/cloudwatch/xray/traces')),
        link('Cross-account observability', r('/cloudwatch/settings/cross-account')),
        { type: 'divider' },
        link('Console Home', '/console/home'),
      ],
    };
  }

  if (key.startsWith('/console/athena')) {
    return {
      header: { text: 'Athena', href: r('/athena/query-editor') },
      items: [
        link('Query editor', r('/athena/query-editor')),
        link('Saved queries', r('/athena/saved-queries')),
        link('Workgroups', r('/athena/workgroups')),
        link('Data sources', r('/athena/data-sources')),
        { type: 'divider' },
        link('Console Home', '/console/home'),
      ],
    };
  }

  if (key.startsWith('/console/states')) {
    return {
      header: { text: 'Step Functions', href: r('/states/state-machines') },
      items: [
        link('State machines', r('/states/state-machines')),
        link('Executions', r('/states/executions')),
        link('Activities', r('/states/activities')),
        { type: 'divider' },
        link('Console Home', '/console/home'),
      ],
    };
  }

  if (key.startsWith('/console/rds')) {
    return {
      header: { text: 'RDS', href: r('/rds/databases') },
      items: [
        link('Databases', r('/rds/databases')),
        link('Query Editor / Data API', r('/rds/data-api')),
        link('Snapshots', r('/rds/snapshots')),
        link('Parameter groups', r('/rds/parameter-groups')),
        link('Subnet groups', r('/rds/subnet-groups')),
        { type: 'divider' },
        link('Console Home', '/console/home'),
      ],
    };
  }

  if (key.startsWith('/console/ecs')) {
    return {
      header: { text: 'Elastic Container Service', href: r('/ecs/clusters') },
      items: [
        link('Clusters', r('/ecs/clusters')),
        link('Task definitions', r('/ecs/task-definitions')),
        link('Repositories (ECR)', r('/ecr/repositories')),
        { type: 'divider' },
        link('Console Home', '/console/home'),
      ],
    };
  }

  if (key.startsWith('/console/billing') || key.startsWith('/console/marketplace')) {
    return {
      header: { text: 'Billing and Cost Management', href: r('/billing/cost-explorer') },
      items: [
        link('Cost Explorer', r('/billing/cost-explorer')),
        link('Budgets', r('/billing/budgets')),
        link('Data Exports', r('/billing/data-exports')),
        link('Pricing', r('/billing/pricing')),
        link('Pricing Calculator', r('/billing/pricing-calculator')),
        link('AWS Marketplace', r('/marketplace/home')),
        { type: 'divider' },
        link('Console Home', '/console/home'),
      ],
    };
  }

  // Default: single landing link plus home.
  return {
    header: { text: mod.name, href: mod.route.split('?')[0] },
    items: [
      link(mod.screens[0] ?? 'Overview', mod.route.split('?')[0]),
      { type: 'divider' },
      link('Console Home', '/console/home'),
    ],
  };
}
