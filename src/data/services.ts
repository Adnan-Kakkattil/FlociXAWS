export const CATEGORIES = [
  'Analytics',
  'Application Integration',
  'Blockchain',
  'Business Applications',
  'Cloud Financial Management',
  'Compute',
  'Containers',
  'Customer Enablement',
  'Database',
  'Developer Tools',
  'End User Computing',
  'Front-end Web & Mobile',
  'Game Development',
  'Internet of Things',
  'Machine Learning',
  'Management & Governance',
  'Media Services',
  'Migration & Transfer',
  'Networking & Content Delivery',
  'Quantum Technologies',
  'Satellite',
  'Security, Identity, & Compliance',
  'Storage',
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface Service {
  id: string;
  name: string;
  description: string;
  category: Category;
  aliases: string[];
  /** Whether the lab can drive this service against Floci. */
  flociSupported: boolean;
}

const s = (
  id: string,
  name: string,
  description: string,
  category: Category,
  aliases: string[] = [],
  flociSupported = false,
): Service => ({ id, name, description, category, aliases, flociSupported });

export const SERVICES: Service[] = [
  // Storage
  s('s3', 'S3', 'Scalable storage in the cloud', 'Storage', ['bucket', 'object', 'simple storage service'], true),
  s('efs', 'EFS', 'Managed file storage for EC2', 'Storage', ['file system']),
  s('fsx', 'FSx', 'Fully managed file systems', 'Storage'),
  s('backup', 'AWS Backup', 'Centralized backup across AWS services', 'Storage'),
  s('glacier', 'S3 Glacier', 'Archive storage in the cloud', 'Storage', ['archive']),
  // Compute
  s('ec2', 'EC2', 'Virtual servers in the cloud', 'Compute', ['instance', 'virtual machine', 'vm']),
  s('lambda', 'Lambda', 'Run code without thinking about servers', 'Compute', ['function', 'serverless']),
  s('lightsail', 'Lightsail', 'Launch and manage virtual private servers', 'Compute'),
  s('batch', 'AWS Batch', 'Run batch jobs at any scale', 'Compute'),
  s('apprunner', 'AWS App Runner', 'Build and run production web applications at scale', 'Compute'),
  s('elasticbeanstalk', 'Elastic Beanstalk', 'Run and manage web apps', 'Compute', ['beanstalk']),
  // Containers
  s('ecs', 'Elastic Container Service', 'Highly secure, reliable, and scalable way to run containers', 'Containers', ['ecs', 'docker']),
  s('eks', 'Elastic Kubernetes Service', 'The most trusted way to start, run, and scale Kubernetes', 'Containers', ['eks', 'kubernetes', 'k8s']),
  s('ecr', 'Elastic Container Registry', 'Fully managed Docker container registry', 'Containers', ['ecr', 'image']),
  // Database
  s('rds', 'RDS', 'Managed relational database service', 'Database', ['mysql', 'postgres', 'sql']),
  s('dynamodb', 'DynamoDB', 'Managed NoSQL database', 'Database', ['nosql', 'table']),
  s('elasticache', 'ElastiCache', 'In-memory caching service', 'Database', ['redis', 'memcached']),
  s('documentdb', 'Amazon DocumentDB', 'Fully managed MongoDB-compatible database', 'Database', ['mongo']),
  s('neptune', 'Amazon Neptune', 'Fast, reliable graph database', 'Database', ['graph']),
  s('redshift', 'Amazon Redshift', 'Fast, simple, cost-effective data warehousing', 'Database', ['warehouse']),
  // Networking
  s('vpc', 'VPC', 'Isolated cloud resources', 'Networking & Content Delivery', ['network', 'subnet']),
  s('cloudfront', 'CloudFront', 'Global content delivery network', 'Networking & Content Delivery', ['cdn']),
  s('route53', 'Route 53', 'Scalable DNS and domain name registration', 'Networking & Content Delivery', ['dns', 'domain']),
  s('apigateway', 'API Gateway', 'Build, deploy and manage APIs', 'Networking & Content Delivery', ['api', 'rest']),
  s('globalview', 'AWS Global View', 'View resources across Regions in one place', 'Networking & Content Delivery'),
  s('elb', 'Elastic Load Balancing', 'Distribute incoming traffic across targets', 'Networking & Content Delivery', ['alb', 'nlb', 'load balancer']),
  // Security
  s('iam', 'IAM', 'Manage access to AWS resources', 'Security, Identity, & Compliance', ['user', 'role', 'policy', 'identity']),
  s('kms', 'Key Management Service', 'Create and control encryption keys', 'Security, Identity, & Compliance', ['kms', 'encryption']),
  s('secretsmanager', 'Secrets Manager', 'Rotate, manage, and retrieve secrets', 'Security, Identity, & Compliance', ['secret', 'password']),
  s('cognito', 'Cognito', 'Identity management for your apps', 'Security, Identity, & Compliance', ['auth', 'login', 'user pool']),
  s('guardduty', 'GuardDuty', 'Intelligent threat detection', 'Security, Identity, & Compliance'),
  s('securityhub', 'Security Hub', 'Unified security and compliance center', 'Security, Identity, & Compliance'),
  s('acm', 'Certificate Manager', 'Provision and manage SSL/TLS certificates', 'Security, Identity, & Compliance', ['certificate', 'ssl', 'tls']),
  // Application integration
  s('sqs', 'Simple Queue Service', 'Managed message queues', 'Application Integration', ['sqs', 'queue']),
  s('sns', 'Simple Notification Service', 'Pub/sub messaging and mobile notifications', 'Application Integration', ['sns', 'topic']),
  s('eventbridge', 'Amazon EventBridge', 'Serverless service for building event-driven applications', 'Application Integration', ['events', 'bus']),
  s('stepfunctions', 'Step Functions', 'Coordinate distributed applications', 'Application Integration', ['workflow', 'state machine']),
  // Management & governance
  s('cloudwatch', 'CloudWatch', 'Monitor resources and applications', 'Management & Governance', ['logs', 'metrics', 'alarm']),
  s('cloudformation', 'CloudFormation', 'Create and manage resources with templates', 'Management & Governance', ['stack', 'iac']),
  s('ssm', 'Systems Manager', 'Gain operational insights and take action', 'Management & Governance', ['parameter store']),
  s('servicequotas', 'Service Quotas', 'View and manage your quotas for AWS services', 'Management & Governance', ['limits']),
  s('usernotifications', 'AWS User Notifications', 'Set up and manage notification delivery', 'Management & Governance'),
  s('resourceexplorer', 'AWS Resource Explorer', 'Search and discover your AWS resources', 'Management & Governance'),
  s('cloudtrail', 'CloudTrail', 'Track user activity and API usage', 'Management & Governance', ['audit']),
  s('organizations', 'AWS Organizations', 'Central governance and management across AWS accounts', 'Management & Governance'),
  s('trustedadvisor', 'Trusted Advisor', 'Optimize performance and security', 'Management & Governance'),
  s('config', 'AWS Config', 'Track resources inventory and changes', 'Management & Governance'),
  // Cloud financial management
  s('billing', 'Billing and Cost Management', 'Manage your bills, budgets and cost optimization', 'Cloud Financial Management', ['cost', 'budget', 'invoice']),
  s('costexplorer', 'Cost Explorer', 'Analyze your AWS cost and usage', 'Cloud Financial Management'),
  // Developer tools
  s('codecommit', 'CodeCommit', 'Store code in private Git repositories', 'Developer Tools', ['git']),
  s('codebuild', 'CodeBuild', 'Build and test code', 'Developer Tools'),
  s('codepipeline', 'CodePipeline', 'Release software using continuous delivery', 'Developer Tools', ['ci', 'cd']),
  s('cloudshell', 'CloudShell', 'Command-line access to AWS resources', 'Developer Tools', ['terminal']),
  // Analytics
  s('athena', 'Athena', 'Query data in S3 using SQL', 'Analytics'),
  s('glue', 'AWS Glue', 'Prepare and load data', 'Analytics', ['etl']),
  s('kinesis', 'Kinesis', 'Work with real-time streaming data', 'Analytics', ['stream']),
  s('emr', 'Amazon EMR', 'Managed Hadoop framework', 'Analytics', ['spark', 'hadoop']),
  s('quicksight', 'QuickSight', 'Fast business analytics service', 'Analytics', ['bi', 'dashboard']),
  // Machine learning
  s('sagemaker', 'Amazon SageMaker AI', 'Build, train, and deploy machine learning models', 'Machine Learning', ['ml', 'model']),
  s('bedrock', 'Amazon Bedrock', 'Build generative AI applications with foundation models', 'Machine Learning', ['genai', 'llm']),
  s('rekognition', 'Amazon Rekognition', 'Search and analyze images and video', 'Machine Learning'),
  s('comprehend', 'Amazon Comprehend', 'Find insights and relationships in text', 'Machine Learning'),
  // Front-end, IoT, media, migration, misc
  s('amplify', 'AWS Amplify', 'Build and deploy full-stack web and mobile apps', 'Front-end Web & Mobile'),
  s('appsync', 'AWS AppSync', 'Serverless GraphQL and Pub/Sub APIs', 'Front-end Web & Mobile', ['graphql']),
  s('iotcore', 'IoT Core', 'Connect devices to the cloud', 'Internet of Things', ['iot']),
  s('mediaconvert', 'AWS Elemental MediaConvert', 'Convert file-based video content', 'Media Services', ['video']),
  s('dms', 'Database Migration Service', 'Migrate databases with minimal downtime', 'Migration & Transfer', ['dms']),
  s('transfer', 'AWS Transfer Family', 'Fully managed SFTP, FTPS and FTP service', 'Migration & Transfer', ['sftp']),
  s('workspaces', 'WorkSpaces', 'Desktop computing in the cloud', 'End User Computing'),
  s('connect', 'Amazon Connect', 'Cloud-based contact center', 'Business Applications'),
  s('gamelift', 'Amazon GameLift', 'Dedicated game server hosting', 'Game Development'),
  s('managedblockchain', 'Managed Blockchain', 'Create and manage scalable blockchain networks', 'Blockchain'),
  s('braket', 'Amazon Braket', 'Explore and experiment with quantum computing', 'Quantum Technologies'),
  s('groundstation', 'AWS Ground Station', 'Fully managed ground station as a service', 'Satellite'),
  s('activate', 'Activate for Startups', 'Credits, support and resources for startups', 'Customer Enablement'),
];

export const SERVICE_BY_ID: Record<string, Service> = Object.fromEntries(
  SERVICES.map((svc) => [svc.id, svc]),
);

export function searchServices(query: string, limit = 8): Service[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const scored: { svc: Service; score: number }[] = [];
  for (const svc of SERVICES) {
    const name = svc.name.toLowerCase();
    let score = 0;
    if (name === q || svc.id === q) score = 100;
    else if (name.startsWith(q)) score = 80;
    else if (svc.aliases.some((a) => a.startsWith(q))) score = 70;
    else if (name.includes(q)) score = 50;
    else if (svc.aliases.some((a) => a.includes(q))) score = 40;
    else if (svc.description.toLowerCase().includes(q)) score = 20;
    if (score) scored.push({ svc, score });
  }
  scored.sort((a, b) => b.score - a.score || a.svc.name.localeCompare(b.svc.name));
  return scored.slice(0, limit).map((x) => x.svc);
}
