/**
 * Generates src/data/modules.generated.ts from the route manifest.
 * Expands composite names that have distinct local routes so the automated
 * check can assert a stable entry count across 13 categories.
 */
import { writeFileSync } from 'node:fs';

const CATEGORIES = [
  'Storage',
  'Databases',
  'Compute',
  'Containers',
  'Networking & APIs',
  'Messaging & Events',
  'Identity',
  'Security & Secrets',
  'Observability',
  'Analytics',
  'AI & ML',
  'Developer Tools',
  'Cost & Billing',
];

/** @typedef {{ name: string, route: string, parent?: string, flociService?: string, future?: boolean, screens: string[], aliases?: string[] }} Mod */

/** @type {Record<string, Mod[]>} */
const byCat = {
  Storage: [
    { name: 'S3', route: '/s3/buckets', flociService: 's3', screens: ['Bucket list', 'Bucket → Objects', 'Prefix navigation', 'Upload', 'Object details', 'Versions', 'Properties', 'Permissions', 'Management', 'Create bucket'] },
    { name: 'AWS Backup', route: '/backup/overview', flociService: 'backup', screens: ['Overview', 'Backup plans', 'Backup vaults', 'Protected resources', 'Jobs'] },
    { name: 'Transfer Family', route: '/transfer/servers', flociService: 'transfer', screens: ['Server list', 'Server details', 'Users', 'Create server'] },
    { name: 'S3 Vectors', route: '/s3/vector-buckets', parent: 's3', flociService: 's3vectors', screens: ['Vector buckets', 'Bucket properties', 'Vector indexes', 'Index creation'] },
    { name: 'S3 Tables', route: '/s3/table-buckets', parent: 's3', flociService: 's3tables', screens: ['Table buckets', 'Namespaces', 'Tables', 'Table details'] },
    { name: 'EFS', route: '/efs/file-systems', flociService: 'efs', screens: ['File systems', 'Network', 'Access points', 'Policy', 'Create'] },
    { name: 'DataSync', route: '/datasync/tasks', flociService: 'datasync', screens: ['Tasks', 'Locations', 'Agents', 'Execution history', 'Create task'] },
    { name: 'Data Lifecycle Manager', route: '/ec2/lifecycle-manager', parent: 'ec2', flociService: 'dlm', screens: ['Policies', 'Policy type', 'Target tags', 'Schedules', 'Retention'] },
  ],
  Databases: [
    { name: 'DynamoDB', route: '/dynamodb/tables', flociService: 'dynamodb', screens: ['Tables', 'Explore items', 'Item editor', 'Indexes', 'Create table'] },
    { name: 'DynamoDB Streams', route: '/dynamodb/tables', parent: 'dynamodb', flociService: 'dynamodbstreams', screens: ['Stream settings in table details'], aliases: ['streams'] },
    { name: 'ElastiCache', route: '/elasticache/caches', flociService: 'elasticache', screens: ['Caches', 'Serverless', 'Node-based', 'Endpoints', 'Subnet groups', 'Snapshots'] },
    { name: 'RDS', route: '/rds/databases', flociService: 'rds', screens: ['Databases', 'Database details', 'Create database', 'Connectivity & security', 'Monitoring', 'Configuration'] },
    { name: 'Neptune', route: '/neptune/databases', flociService: 'neptune', screens: ['Clusters', 'Instances', 'Create', 'Endpoints', 'Snapshots'] },
    { name: 'RDS Data API', route: '/rds/data-api', parent: 'rds', flociService: 'rds-data', screens: ['Data API configuration', 'Query editor'] },
    { name: 'DocumentDB', route: '/documentdb/clusters', flociService: 'docdb', screens: ['Clusters', 'Instances', 'Create', 'Endpoints', 'Snapshots', 'Parameter groups'] },
    { name: 'MemoryDB', route: '/memorydb/clusters', flociService: 'memorydb', screens: ['Clusters', 'Users', 'ACLs', 'Subnet groups', 'Snapshots'] },
    { name: 'Timestream for InfluxDB', route: '/timestream/influxdb', flociService: 'timestream-influxdb', screens: ['DB instances', 'Deployment', 'Storage', 'Connectivity', 'Endpoints'] },
    { name: 'DMS', route: '/dms/tasks', flociService: 'dms', screens: ['Endpoints', 'Replication instances', 'Migration tasks', 'Table statistics'] },
    { name: 'Aurora DSQL', route: '/dsql/clusters', flociService: 'dsql', screens: ['Clusters', 'Create', 'Regional configuration', 'Endpoints'] },
  ],
  Compute: [
    { name: 'Lambda', route: '/lambda/functions', flociService: 'lambda', screens: ['Functions', 'Overview diagram', 'Code', 'Test', 'Monitor', 'Configuration', 'Aliases', 'Versions', 'Create', 'Invoke'] },
    { name: 'Lambda MicroVMs', route: '/lambda/floci/microvms', parent: 'lambda', flociService: 'lambda-microvms', screens: ['Floci runtime view', 'MicroVM controls', 'Status'] },
    { name: 'Lambda Web Functions', route: '/lambda/floci/web-functions', parent: 'lambda', flociService: 'lambda-web-functions', screens: ['Web-function model', 'Deployment', 'Invocation'] },
    { name: 'EC2', route: '/ec2/instances', flociService: 'ec2', screens: ['Dashboard', 'Instances', 'Images', 'Volumes', 'Snapshots', 'Security Groups', 'Key Pairs', 'Launch instance'] },
    { name: 'Lightsail', route: '/lightsail/instances', flociService: 'lightsail', screens: ['Resource cards', 'Create instance', 'Management tabs'] },
    { name: 'Auto Scaling', route: '/ec2/auto-scaling-groups', parent: 'ec2', flociService: 'autoscaling', screens: ['Auto Scaling groups', 'Create from launch template', 'Activity', 'Instances'] },
    { name: 'AWS Batch', route: '/batch/dashboard', flociService: 'batch', screens: ['Dashboard', 'Compute environments', 'Job queues', 'Job definitions', 'Jobs'] },
    { name: 'Elastic Beanstalk', route: '/elasticbeanstalk/applications', flociService: 'elasticbeanstalk', screens: ['Applications', 'Environments', 'Health', 'Events', 'Configuration', 'Versions'] },
    { name: 'Application Auto Scaling', route: '/application-autoscaling/targets', flociService: 'application-autoscaling', screens: ['Scalable targets', 'Policies', 'Scheduled actions'] },
    { name: 'EC2 Instance Connect', route: '/ec2/instance-connect', parent: 'ec2', flociService: 'ec2-instance-connect', screens: ['Select instance', 'Connect', 'Username', 'Terminal'] },
  ],
  Containers: [
    { name: 'ECS', route: '/ecs/clusters', flociService: 'ecs', screens: ['Clusters', 'Services', 'Tasks', 'Task definitions', 'Create service'] },
    { name: 'ECR', route: '/ecr/repositories', flociService: 'ecr', screens: ['Repositories', 'Images', 'Image details', 'Tags', 'Lifecycle policies'] },
    { name: 'EKS', route: '/eks/clusters', flociService: 'eks', screens: ['Clusters', 'Compute', 'Networking', 'Add-ons', 'Access', 'Node groups'] },
  ],
  'Networking & APIs': [
    { name: 'API Gateway REST', route: '/apigateway/rest-apis', flociService: 'apigateway', screens: ['API type chooser', 'REST API', 'Resources tree', 'Method', 'Integration', 'Deployment', 'Stages'] },
    { name: 'API Gateway v2', route: '/apigateway/v2-apis', flociService: 'apigatewayv2', screens: ['HTTP APIs', 'WebSocket APIs', 'Routes', 'Integrations', 'Stages'] },
    { name: 'API Gateway HTTP', route: '/apigateway/v2-apis?protocol=HTTP', parent: 'apigatewayv2', flociService: 'apigatewayv2', screens: ['HTTP routes', 'Integrations', 'Stages'], aliases: ['HTTP API'] },
    { name: 'API Gateway WebSocket', route: '/apigateway/v2-apis?protocol=WEBSOCKET', parent: 'apigatewayv2', flociService: 'apigatewayv2', screens: ['Route keys', 'Route selection'], aliases: ['WebSocket API'] },
    { name: 'ELB v2', route: '/ec2/load-balancers', parent: 'ec2', flociService: 'elbv2', screens: ['Load Balancers', 'Type chooser', 'Listeners', 'Target groups'] },
    { name: 'Route 53', route: '/route53/hosted-zones', flociService: 'route53', screens: ['Hosted zones', 'Records', 'Routing policy', 'Alias'] },
    { name: 'CloudFront', route: '/cloudfront/distributions', flociService: 'cloudfront', screens: ['Distributions', 'Origins', 'Behaviors', 'Error pages', 'Invalidations'] },
    { name: 'AppSync', route: '/appsync/apis', flociService: 'appsync', screens: ['APIs', 'Schema editor', 'Data sources', 'Resolvers', 'Queries'] },
    { name: 'Cloud Map', route: '/cloudmap/namespaces', flociService: 'servicediscovery', screens: ['Namespaces', 'Services', 'Instances'] },
    { name: 'ELB Classic', route: '/ec2/load-balancers/classic', parent: 'ec2', flociService: 'elb', screens: ['Classic load balancers', 'Listeners', 'Instances', 'Health checks'] },
    { name: 'Route 53 Resolver', route: '/route53/resolver', parent: 'route53', flociService: 'route53resolver', screens: ['Inbound endpoints', 'Outbound endpoints', 'Rules'] },
    { name: 'Global Accelerator', route: '/globalaccelerator/accelerators', flociService: 'globalaccelerator', screens: ['Accelerators', 'Listeners', 'Endpoint groups', 'Endpoints'] },
  ],
  'Messaging & Events': [
    { name: 'SQS', route: '/sqs/queues', flociService: 'sqs', screens: ['Queues', 'Queue details', 'Send and receive', 'Create queue'] },
    { name: 'SNS', route: '/sns/topics', flociService: 'sns', screens: ['Topics', 'Subscriptions', 'Publish', 'Create topic'] },
    { name: 'Kinesis', route: '/kinesis/data-streams', flociService: 'kinesis', screens: ['Data streams', 'Capacity', 'Shards', 'Consumers'] },
    { name: 'EventBridge', route: '/events/overview', flociService: 'events', screens: ['Overview', 'Event buses', 'Rules', 'Event pattern', 'Targets'] },
    { name: 'EventBridge Scheduler', route: '/events/schedules', parent: 'events', flociService: 'scheduler', screens: ['Schedules', 'Schedule groups', 'Time expression', 'Target'] },
    { name: 'EventBridge Pipes', route: '/events/pipes', parent: 'events', flociService: 'pipes', screens: ['Pipes', 'Source', 'Filtering', 'Enrichment', 'Target'] },
    { name: 'MSK (Kafka)', route: '/msk/clusters', flociService: 'kafka', screens: ['Clusters', 'Brokers', 'Networking', 'Client endpoints'] },
    { name: 'SES', route: '/ses/account-dashboard', flociService: 'ses', screens: ['Account dashboard', 'Verified identities', 'Configuration sets', 'Test email'] },
    { name: 'SES v2', route: '/ses/account-dashboard?api=v2', parent: 'ses', flociService: 'sesv2', screens: ['SES v2 operations'], aliases: ['SESv2'] },
    { name: 'IoT Core', route: '/iot/overview', flociService: 'iot', screens: ['Things', 'Thing groups', 'Certificates', 'Policies', 'MQTT test client'] },
    { name: 'Amazon MQ', route: '/mq/brokers', flociService: 'mq', screens: ['Brokers', 'Connections', 'Configuration', 'Users'] },
    { name: 'Amazon Connect', route: '/connect/instances', flociService: 'connect', screens: ['Instances', 'Configuration', 'Access URL'] },
    { name: 'AppIntegrations', route: '/connect/app-integrations', parent: 'connect', flociService: 'appintegrations', screens: ['Data integrations', 'Event integrations', 'Associations'] },
  ],
  Identity: [
    { name: 'IAM', route: '/iam/dashboard', flociService: 'iam', screens: ['Dashboard', 'Users', 'Groups', 'Roles', 'Policies', 'Policy editor'] },
    { name: 'STS', route: '/iam/session-context', parent: 'iam', flociService: 'sts', screens: ['Caller identity', 'Role switching', 'Lab STS inspector'] },
    { name: 'Cognito', route: '/cognito/user-pools', flociService: 'cognito-idp', screens: ['User pools', 'Identity pools', 'Users', 'Groups', 'App clients'] },
    { name: 'Cognito Identity Pools', route: '/cognito/identity-pools', parent: 'cognito', flociService: 'cognito-identity', screens: ['Identity pools', 'Auth providers'], aliases: ['Federated identities'] },
    { name: 'Organizations', route: '/organizations/accounts', flociService: 'organizations', screens: ['Tree', 'OUs', 'Accounts', 'Policies'] },
    { name: 'IAM Identity Center', route: '/identity-center/dashboard', flociService: 'sso-admin', screens: ['Dashboard', 'Users', 'Groups', 'Permission sets', 'Assignments'] },
    { name: 'Resource Access Manager', route: '/ram/resource-shares', flociService: 'ram', screens: ['Shared by me', 'Shared with me', 'Create resource share'] },
    { name: 'IAM Access Analyzer', route: '/iam/access-analyzer', parent: 'iam', flociService: 'accessanalyzer', screens: ['Analyzers', 'Findings'] },
    { name: 'AWS Account', route: '/account/settings', flociService: 'account', screens: ['Account details', 'Contacts', 'Regional preferences'] },
  ],
  'Security & Secrets': [
    { name: 'KMS', route: '/kms/keys', flociService: 'kms', screens: ['Customer managed keys', 'AWS managed keys', 'Aliases', 'Key policy', 'Rotation'] },
    { name: 'Secrets Manager', route: '/secretsmanager/secrets', flociService: 'secretsmanager', screens: ['Secrets', 'Versions', 'Rotation', 'Reveal value'] },
    { name: 'ACM', route: '/acm/certificates', flociService: 'acm', screens: ['Certificates', 'Request', 'Import', 'Validation'] },
    { name: 'WAF v2', route: '/waf/web-acls', flociService: 'wafv2', screens: ['Web ACLs', 'Rules', 'Rule groups', 'IP sets'] },
    { name: 'GuardDuty', route: '/guardduty/findings', flociService: 'guardduty', screens: ['Enablement', 'Findings', 'Detector settings'] },
    { name: 'CloudHSM', route: '/cloudhsm/clusters', flociService: 'cloudhsmv2', screens: ['Clusters', 'HSMs', 'Subnets', 'Backups'] },
    { name: 'Network Firewall', route: '/network-firewall/firewalls', flociService: 'network-firewall', screens: ['Firewalls', 'Policies', 'Rule groups'] },
    { name: 'Security Hub', route: '/securityhub/summary', flociService: 'securityhub', screens: ['Summary', 'Findings', 'Controls', 'Standards'] },
    { name: 'Detective', route: '/detective/graphs', flociService: 'detective', screens: ['Behavior graphs', 'Members', 'Investigations'] },
    { name: 'Inspector', route: '/inspector/dashboard', flociService: 'inspector2', screens: ['Dashboard', 'Findings', 'Coverage'] },
    { name: 'Macie', route: '/macie/summary', flociService: 'macie2', screens: ['Summary', 'S3 inventory', 'Discovery jobs', 'Findings'] },
    { name: 'Verified Permissions', route: '/verifiedpermissions/policy-stores', flociService: 'verifiedpermissions', screens: ['Policy stores', 'Schema', 'Policies', 'Templates'] },
    { name: 'AWS Signer', route: '/signer/signing-profiles', flociService: 'signer', screens: ['Signing profiles', 'Jobs'] },
    { name: 'Payment Cryptography', route: '/payment-cryptography/keys', flociService: 'payment-cryptography', screens: ['Key inventory', 'Attributes', 'Aliases'] },
    { name: 'Payment Cryptography Data', route: '/payment-cryptography/keys?panel=data', parent: 'payment-cryptography', flociService: 'payment-cryptography-data', screens: ['Local data-plane test panel'] },
  ],
  Observability: [
    { name: 'CloudWatch Logs', route: '/cloudwatch/logs/groups', flociService: 'logs', screens: ['Log groups', 'Log streams', 'Events', 'Queries'] },
    { name: 'CloudWatch Metrics', route: '/cloudwatch/metrics', flociService: 'cloudwatch', screens: ['All metrics', 'Namespaces', 'Graphed metrics'] },
    { name: 'CloudWatch RUM', route: '/cloudwatch/rum', flociService: 'rum', screens: ['App monitors', 'Performance', 'Errors'] },
    { name: 'AWS Config', route: '/config/resources', flociService: 'config', screens: ['Resource inventory', 'Timeline', 'Rules', 'Compliance'] },
    { name: 'CloudTrail', route: '/cloudtrail/event-history', flociService: 'cloudtrail', screens: ['Event history', 'Event record', 'Trails'] },
    { name: 'Managed Prometheus', route: '/prometheus/workspaces', flociService: 'amp', screens: ['Workspaces', 'Endpoints', 'Rule groups', 'Alert manager'] },
    { name: 'CloudWatch OAM', route: '/cloudwatch/settings/cross-account', flociService: 'oam', screens: ['Cross-account observability', 'Sinks', 'Links'] },
    { name: 'X-Ray', route: '/cloudwatch/xray/traces', flociService: 'xray', screens: ['Trace search', 'Service map', 'Segment timeline'] },
  ],
  Analytics: [
    { name: 'OpenSearch', route: '/opensearch/domains', flociService: 'opensearch', screens: ['Domains', 'Endpoints', 'Cluster configuration'] },
    { name: 'Athena', route: '/athena/query-editor', flociService: 'athena', screens: ['SQL editor', 'Catalog explorer', 'Workgroups', 'Results', 'History'] },
    { name: 'Glue', route: '/glue/data-catalog', flociService: 'glue', screens: ['Databases', 'Tables', 'Crawlers', 'ETL jobs', 'Runs'] },
    { name: 'Data Firehose', route: '/firehose/streams', flociService: 'firehose', screens: ['Streams', 'Source', 'Destination', 'Buffering'] },
    { name: 'EMR', route: '/emr/clusters', flociService: 'emr', screens: ['Clusters', 'Hardware', 'Steps', 'Applications'] },
    { name: 'MWAA (Airflow)', route: '/mwaa/environments', flociService: 'mwaa', screens: ['Environments', 'DAG location', 'Open Airflow UI'] },
    { name: 'Managed Flink', route: '/managed-flink/applications', flociService: 'kinesisanalyticsv2', screens: ['Applications', 'Runtime', 'Snapshots'] },
    { name: 'Redshift', route: '/redshift/clusters', flociService: 'redshift', screens: ['Clusters', 'Connectivity', 'Snapshots', 'Query editor'] },
    { name: 'EMR Serverless', route: '/emr/serverless/applications', flociService: 'emr-serverless', screens: ['Applications', 'Job runs'] },
    { name: 'EMR on EKS', route: '/emr/on-eks/virtual-clusters', flociService: 'emr-containers', future: true, screens: ['Virtual clusters', 'Job runs', 'EKS namespace'] },
    { name: 'Lake Formation', route: '/lakeformation/permissions', flociService: 'lakeformation', screens: ['Administration', 'Locations', 'Permissions'] },
    { name: 'Redshift Data API', route: '/redshift/data-api', parent: 'redshift', flociService: 'redshift-data', screens: ['Statements', 'Results', 'Lab API explorer'] },
    { name: 'Redshift Serverless', route: '/redshift/serverless', flociService: 'redshift-serverless', screens: ['Workgroups', 'Namespaces', 'Capacity'] },
    { name: 'QuickSight', route: '/quicksight/home', flociService: 'quicksight', screens: ['Home', 'Datasets', 'Analyses', 'Dashboards'] },
  ],
  'AI & ML': [
    { name: 'Bedrock', route: '/bedrock/overview', flociService: 'bedrock', screens: ['Model catalog', 'Model details'] },
    { name: 'Bedrock Runtime', route: '/bedrock/playground', parent: 'bedrock', flociService: 'bedrock-runtime', screens: ['Playground', 'Inference parameters', 'Prompt', 'Response'] },
    { name: 'Textract', route: '/textract/home', flociService: 'textract', screens: ['Document analysis', 'Preview', 'Extracted text'] },
    { name: 'Transcribe', route: '/transcribe/jobs', flociService: 'transcribe', screens: ['Jobs', 'Create job', 'Transcript'] },
    { name: 'Bedrock AgentCore', route: '/bedrock-agentcore/overview', flociService: 'bedrock-agentcore', screens: ['Runtimes', 'Gateways', 'Tools', 'Memory'] },
    { name: 'Comprehend', route: '/comprehend/analysis', flociService: 'comprehend', screens: ['Text analysis', 'Async jobs'] },
    { name: 'Rekognition', route: '/rekognition/home', flociService: 'rekognition', screens: ['Image analysis', 'Labels', 'Bounding overlays'] },
    { name: 'Translate', route: '/translate/real-time', flociService: 'translate', screens: ['Real-time translate', 'Batch jobs'] },
    { name: 'SageMaker', route: '/sagemaker/overview', flociService: 'sagemaker', screens: ['Overview', 'Models', 'Endpoints', 'Jobs'] },
  ],
  'Developer Tools': [
    { name: 'SSM Parameter Store', route: '/systems-manager/parameters', flociService: 'ssm', screens: ['Parameters', 'Hierarchy', 'SecureString reveal', 'Versions'] },
    { name: 'CloudFormation', route: '/cloudformation/stacks', flociService: 'cloudformation', screens: ['Stacks', 'Events', 'Resources', 'Outputs', 'Parameters', 'Template', 'Change sets'] },
    { name: 'Step Functions', route: '/states/state-machines', flociService: 'stepfunctions', screens: ['State machines', 'Definition', 'Graph', 'Executions'] },
    { name: 'AppConfig', route: '/systems-manager/appconfig', flociService: 'appconfig', screens: ['Applications', 'Environments', 'Profiles', 'Deployments'] },
    { name: 'AppConfig Data', route: '/systems-manager/appconfig?panel=data', parent: 'appconfig', flociService: 'appconfigdata', screens: ['Configuration retrieval'] },
    { name: 'CodeBuild', route: '/codebuild/projects', flociService: 'codebuild', screens: ['Projects', 'Build history', 'Phases', 'Logs'] },
    { name: 'CodeDeploy', route: '/codedeploy/applications', flociService: 'codedeploy', screens: ['Applications', 'Deployment groups', 'Deployments'] },
    { name: 'Resource Groups Tagging', route: '/resource-groups/tag-editor', flociService: 'resourcegroupstaggingapi', screens: ['Tag Editor', 'Bulk tag editing'] },
    { name: 'CodePipeline', route: '/codepipeline/pipelines', flociService: 'codepipeline', screens: ['Pipelines', 'Stages', 'Actions', 'Executions'] },
    { name: 'Cloud Control API', route: '/cloudcontrol/resource-operations', flociService: 'cloudcontrol', screens: ['Resource types', 'Desired state', 'Operations'] },
    { name: 'SWF', route: '/swf/domains', flociService: 'swf', screens: ['Domains', 'Workflow types', 'Activity types', 'Executions'] },
    { name: 'Control Tower', route: '/controltower/dashboard', flociService: 'controltower', screens: ['Dashboard', 'Landing zone', 'Controls'] },
    { name: 'Service Catalog', route: '/servicecatalog/portfolios', flociService: 'servicecatalog', screens: ['Portfolios', 'Products', 'Provisioned products'] },
    { name: 'Service Quotas', route: '/servicequotas/services', flociService: 'service-quotas', screens: ['Services', 'Quotas', 'Quota details'] },
    { name: 'Resource Explorer', route: '/resource-explorer/search', flociService: 'resource-explorer-2', screens: ['Search', 'Views', 'Indexes'] },
    { name: 'Fault Injection Service', route: '/fis/experiment-templates', flociService: 'fis', screens: ['Experiment templates', 'Experiments'] },
    { name: 'CodeGuru Reviewer', route: '/codeguru-reviewer/repositories', flociService: 'codeguru-reviewer', screens: ['Repositories', 'Code reviews', 'Recommendations'] },
    { name: 'Control Catalog', route: '/controlcatalog/controls', flociService: 'controlcatalog', screens: ['Controls', 'Objectives', 'Domains'] },
    { name: 'CodeArtifact', route: '/codeartifact/domains', flociService: 'codeartifact', screens: ['Domains', 'Repositories', 'Packages', 'Versions'] },
    { name: 'AWS Resource Groups', route: '/resource-groups/groups', flociService: 'resource-groups', screens: ['Groups', 'Criteria', 'Members'] },
  ],
  'Cost & Billing': [
    { name: 'Cost Explorer', route: '/billing/cost-explorer', flociService: 'ce', screens: ['Cost chart', 'Data table', 'Filters', 'Group-by'] },
    { name: 'Pricing', route: '/billing/pricing', flociService: 'pricing', screens: ['Price List queries', 'Lab price lookup'] },
    { name: 'CUR + BCM Data Exports', route: '/billing/data-exports', flociService: 'bcm-data-exports', screens: ['Data Exports', 'Delivery', 'S3 destination'] },
    { name: 'AWS Budgets', route: '/billing/budgets', flociService: 'budgets', screens: ['Budgets', 'Alerts', 'Subscribers'] },
    { name: 'BCM Pricing Calculator', route: '/billing/pricing-calculator', flociService: 'bcm-pricing-calculator', screens: ['Estimates', 'Workload configuration'] },
    { name: 'AWS Marketplace', route: '/marketplace/home', flociService: 'marketplace', screens: ['Catalog', 'Agreements', 'Subscriptions'] },
  ],
};

const modules = [];
for (const category of CATEGORIES) {
  for (const m of byCat[category]) {
    const id = m.route
      .replace(/^\//, '')
      .replace(/[/?=&]/g, '-')
      .replace(/-+/g, '-')
      .replace(/-$/, '');
    modules.push({
      id: `${category.toLowerCase().replace(/[^a-z]+/g, '-')}/${id}`,
      name: m.name,
      category,
      route: m.route.startsWith('/console') ? m.route : `/console${m.route}`,
      parent: m.parent ?? null,
      flociService: m.flociService ?? null,
      future: Boolean(m.future),
      screens: m.screens,
      aliases: m.aliases ?? [],
    });
  }
}

const counts = Object.fromEntries(CATEGORIES.map((c) => [c, byCat[c].length]));
const total = modules.length;
console.log('categories', CATEGORIES.length);
console.log('total', total);
console.log(counts);

if (CATEGORIES.length !== 13) throw new Error('Expected 13 categories');

const out = `/* eslint-disable */
/** Auto-generated by scripts/gen-manifest.mjs — do not edit by hand. */
export const CATEGORIES = ${JSON.stringify(CATEGORIES, null, 2)} as const;
export type ModuleCategory = (typeof CATEGORIES)[number];

export interface ModuleEntry {
  id: string;
  name: string;
  category: ModuleCategory;
  /** Absolute console route, e.g. /console/s3/buckets */
  route: string;
  parent: string | null;
  flociService: string | null;
  future: boolean;
  screens: string[];
  aliases: string[];
}

export const MODULES: ModuleEntry[] = ${JSON.stringify(modules, null, 2)};

export const EXPECTED_CATEGORY_COUNT = 13;
export const EXPECTED_MODULE_COUNT = ${total};

export const MODULE_BY_ROUTE: Record<string, ModuleEntry> = Object.fromEntries(
  MODULES.map((m) => [m.route.split('?')[0], m]),
);

export function modulesForCategory(category: ModuleCategory) {
  return MODULES.filter((m) => m.category === category);
}
`;

writeFileSync(new URL('../src/data/modules.generated.ts', import.meta.url), out);
writeFileSync(new URL('../docs/module-counts.json', import.meta.url), JSON.stringify({ categories: CATEGORIES.length, modules: total, counts }, null, 2));
