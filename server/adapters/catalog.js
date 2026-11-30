/**
 * Declarative operation catalog: each module exposes list + create (when supported).
 * The UI renders forms from `create.fields`. Adapters implement the handlers.
 */
export const CATALOG = {
  s3: {
    label: 'S3',
    list: { op: 'ListBuckets', path: '/api/services/s3/list' },
    create: {
      op: 'CreateBucket',
      path: '/api/services/s3/create',
      fields: [
        { name: 'name', label: 'Bucket name', type: 'text', required: true },
      ],
    },
    resourceName: 'buckets',
    columns: [
      { id: 'Name', header: 'Name' },
      { id: 'CreationDate', header: 'Creation date' },
    ],
  },
  sqs: {
    label: 'SQS',
    list: { op: 'ListQueues', path: '/api/services/sqs/list' },
    create: {
      op: 'CreateQueue',
      path: '/api/services/sqs/create',
      fields: [
        { name: 'name', label: 'Queue name', type: 'text', required: true },
        { name: 'fifo', label: 'FIFO queue', type: 'checkbox', default: false },
      ],
    },
    resourceName: 'queues',
    columns: [{ id: 'QueueUrl', header: 'Queue URL' }],
  },
  sns: {
    label: 'SNS',
    list: { op: 'ListTopics', path: '/api/services/sns/list' },
    create: {
      op: 'CreateTopic',
      path: '/api/services/sns/create',
      fields: [{ name: 'name', label: 'Topic name', type: 'text', required: true }],
    },
    resourceName: 'topics',
    columns: [{ id: 'TopicArn', header: 'Topic ARN' }],
  },
  dynamodb: {
    label: 'DynamoDB',
    list: { op: 'ListTables', path: '/api/services/dynamodb/list' },
    create: {
      op: 'CreateTable',
      path: '/api/services/dynamodb/create',
      fields: [
        { name: 'name', label: 'Table name', type: 'text', required: true },
        { name: 'partitionKey', label: 'Partition key', type: 'text', required: true, default: 'id' },
        { name: 'sortKey', label: 'Sort key (optional)', type: 'text' },
      ],
    },
    resourceName: 'tables',
    columns: [{ id: 'TableName', header: 'Name' }],
  },
  iam: {
    label: 'IAM',
    list: { op: 'ListUsers', path: '/api/services/iam/list' },
    create: {
      op: 'CreateUser',
      path: '/api/services/iam/create',
      fields: [{ name: 'name', label: 'User name', type: 'text', required: true }],
    },
    resourceName: 'users',
    columns: [
      { id: 'UserName', header: 'User name' },
      { id: 'UserId', header: 'User ID' },
      { id: 'Arn', header: 'ARN' },
    ],
  },
  ssm: {
    label: 'SSM Parameter Store',
    list: { op: 'DescribeParameters', path: '/api/services/ssm/list' },
    create: {
      op: 'PutParameter',
      path: '/api/services/ssm/create',
      fields: [
        { name: 'name', label: 'Name', type: 'text', required: true },
        { name: 'value', label: 'Value', type: 'text', required: true },
        { name: 'type', label: 'Type', type: 'select', options: ['String', 'StringList', 'SecureString'], default: 'String' },
      ],
    },
    resourceName: 'parameters',
    columns: [
      { id: 'Name', header: 'Name' },
      { id: 'Type', header: 'Type' },
    ],
  },
  secretsmanager: {
    label: 'Secrets Manager',
    list: { op: 'ListSecrets', path: '/api/services/secretsmanager/list' },
    create: {
      op: 'CreateSecret',
      path: '/api/services/secretsmanager/create',
      fields: [
        { name: 'name', label: 'Secret name', type: 'text', required: true },
        { name: 'secretString', label: 'Secret value', type: 'textarea', required: true },
      ],
    },
    resourceName: 'secrets',
    columns: [
      { id: 'Name', header: 'Name' },
      { id: 'ARN', header: 'ARN' },
    ],
  },
  kms: {
    label: 'KMS',
    list: { op: 'ListKeys', path: '/api/services/kms/list' },
    create: {
      op: 'CreateKey',
      path: '/api/services/kms/create',
      fields: [
        { name: 'description', label: 'Description', type: 'text' },
        { name: 'alias', label: 'Alias (optional)', type: 'text' },
      ],
    },
    resourceName: 'keys',
    columns: [
      { id: 'KeyId', header: 'Key ID' },
      { id: 'KeyArn', header: 'Key ARN' },
    ],
  },
  lambda: {
    label: 'Lambda',
    list: { op: 'ListFunctions', path: '/api/services/lambda/list' },
    create: {
      op: 'CreateFunction',
      path: '/api/services/lambda/create',
      fields: [
        { name: 'name', label: 'Function name', type: 'text', required: true },
        { name: 'runtime', label: 'Runtime', type: 'select', options: ['nodejs20.x', 'python3.12', 'nodejs18.x'], default: 'nodejs20.x' },
        { name: 'handler', label: 'Handler', type: 'text', default: 'index.handler', required: true },
      ],
    },
    resourceName: 'functions',
    columns: [
      { id: 'FunctionName', header: 'Name' },
      { id: 'Runtime', header: 'Runtime' },
      { id: 'LastModified', header: 'Last modified' },
    ],
  },
  logs: {
    label: 'CloudWatch Logs',
    list: { op: 'DescribeLogGroups', path: '/api/services/logs/list' },
    create: {
      op: 'CreateLogGroup',
      path: '/api/services/logs/create',
      fields: [{ name: 'name', label: 'Log group name', type: 'text', required: true }],
    },
    resourceName: 'logGroups',
    columns: [
      { id: 'logGroupName', header: 'Log group' },
      { id: 'storedBytes', header: 'Stored bytes' },
    ],
  },
  events: {
    label: 'EventBridge',
    list: { op: 'ListEventBuses', path: '/api/services/events/list' },
    create: {
      op: 'CreateEventBus',
      path: '/api/services/events/create',
      fields: [{ name: 'name', label: 'Event bus name', type: 'text', required: true }],
    },
    resourceName: 'buses',
    columns: [
      { id: 'Name', header: 'Name' },
      { id: 'Arn', header: 'ARN' },
    ],
  },
  cloudformation: {
    label: 'CloudFormation',
    list: { op: 'ListStacks', path: '/api/services/cloudformation/list' },
    create: {
      op: 'CreateStack',
      path: '/api/services/cloudformation/create',
      fields: [
        { name: 'name', label: 'Stack name', type: 'text', required: true },
        { name: 'templateBody', label: 'Template body (JSON/YAML)', type: 'textarea', required: true, default: '{\"AWSTemplateFormatVersion\":\"2010-09-09\",\"Resources\":{\"Bucket\":{\"Type\":\"AWS::S3::Bucket\"}}}' },
      ],
    },
    resourceName: 'stacks',
    columns: [
      { id: 'StackName', header: 'Stack name' },
      { id: 'StackStatus', header: 'Status' },
    ],
  },
  ecr: {
    label: 'ECR',
    list: { op: 'DescribeRepositories', path: '/api/services/ecr/list' },
    create: {
      op: 'CreateRepository',
      path: '/api/services/ecr/create',
      fields: [{ name: 'name', label: 'Repository name', type: 'text', required: true }],
    },
    resourceName: 'repositories',
    columns: [
      { id: 'repositoryName', header: 'Name' },
      { id: 'repositoryUri', header: 'URI' },
    ],
  },
  stepfunctions: {
    label: 'Step Functions',
    list: { op: 'ListStateMachines', path: '/api/services/stepfunctions/list' },
    create: {
      op: 'CreateStateMachine',
      path: '/api/services/stepfunctions/create',
      fields: [
        { name: 'name', label: 'State machine name', type: 'text', required: true },
        { name: 'definition', label: 'Definition (ASL JSON)', type: 'textarea', required: true, default: '{\"Comment\":\"Demo\",\"StartAt\":\"Pass\",\"States\":{\"Pass\":{\"Type\":\"Pass\",\"End\":true}}}' },
      ],
    },
    resourceName: 'stateMachines',
    columns: [
      { id: 'name', header: 'Name' },
      { id: 'stateMachineArn', header: 'ARN' },
    ],
  },
  route53: {
    label: 'Route 53',
    list: { op: 'ListHostedZones', path: '/api/services/route53/list' },
    create: {
      op: 'CreateHostedZone',
      path: '/api/services/route53/create',
      fields: [
        { name: 'name', label: 'Domain name', type: 'text', required: true },
        { name: 'privateZone', label: 'Private zone', type: 'checkbox', default: false },
      ],
    },
    resourceName: 'hostedZones',
    columns: [
      { id: 'Name', header: 'Name' },
      { id: 'Id', header: 'Hosted zone ID' },
    ],
  },
  acm: {
    label: 'ACM',
    list: { op: 'ListCertificates', path: '/api/services/acm/list' },
    create: {
      op: 'RequestCertificate',
      path: '/api/services/acm/create',
      fields: [{ name: 'domainName', label: 'Domain name', type: 'text', required: true }],
    },
    resourceName: 'certificates',
    columns: [
      { id: 'DomainName', header: 'Domain' },
      { id: 'CertificateArn', header: 'ARN' },
      { id: 'Status', header: 'Status' },
    ],
  },
  ses: {
    label: 'SES',
    list: { op: 'ListIdentities', path: '/api/services/ses/list' },
    create: {
      op: 'VerifyEmailIdentity',
      path: '/api/services/ses/create',
      fields: [{ name: 'email', label: 'Email address', type: 'text', required: true }],
    },
    resourceName: 'identities',
    columns: [{ id: 'Identity', header: 'Identity' }],
  },
  kinesis: {
    label: 'Kinesis',
    list: { op: 'ListStreams', path: '/api/services/kinesis/list' },
    create: {
      op: 'CreateStream',
      path: '/api/services/kinesis/create',
      fields: [
        { name: 'name', label: 'Stream name', type: 'text', required: true },
        { name: 'shardCount', label: 'Shard count', type: 'number', default: 1 },
      ],
    },
    resourceName: 'streams',
    columns: [{ id: 'StreamName', header: 'Stream name' }],
  },
  efs: {
    label: 'EFS',
    list: { op: 'DescribeFileSystems', path: '/api/services/efs/list' },
    create: {
      op: 'CreateFileSystem',
      path: '/api/services/efs/create',
      fields: [
        { name: 'creationToken', label: 'Creation token', type: 'text', required: true },
        { name: 'performanceMode', label: 'Performance mode', type: 'select', options: ['generalPurpose', 'maxIO'], default: 'generalPurpose' },
      ],
    },
    resourceName: 'fileSystems',
    columns: [
      { id: 'FileSystemId', header: 'File system ID' },
      { id: 'LifeCycleState', header: 'State' },
    ],
  },
  ec2: {
    label: 'EC2',
    list: { op: 'DescribeInstances', path: '/api/services/ec2/list' },
    create: {
      op: 'RunInstances',
      path: '/api/services/ec2/create',
      fields: [
        { name: 'imageId', label: 'AMI / image ID', type: 'text', required: true, default: 'ami-00000000' },
        { name: 'instanceType', label: 'Instance type', type: 'text', default: 't3.micro' },
        { name: 'minCount', label: 'Min count', type: 'number', default: 1 },
        { name: 'maxCount', label: 'Max count', type: 'number', default: 1 },
      ],
    },
    resourceName: 'instances',
    columns: [
      { id: 'InstanceId', header: 'Instance ID' },
      { id: 'InstanceType', header: 'Type' },
      { id: 'State', header: 'State' },
    ],
  },
  ecs: {
    label: 'ECS',
    list: { op: 'ListClusters', path: '/api/services/ecs/list' },
    create: {
      op: 'CreateCluster',
      path: '/api/services/ecs/create',
      fields: [{ name: 'name', label: 'Cluster name', type: 'text', required: true }],
    },
    resourceName: 'clusters',
    columns: [{ id: 'clusterArn', header: 'Cluster ARN' }],
  },
  rds: {
    label: 'RDS',
    list: { op: 'DescribeDBInstances', path: '/api/services/rds/list' },
    create: {
      op: 'CreateDBInstance',
      path: '/api/services/rds/create',
      fields: [
        { name: 'dbInstanceIdentifier', label: 'DB instance identifier', type: 'text', required: true },
        { name: 'engine', label: 'Engine', type: 'select', options: ['postgres', 'mysql', 'mariadb'], default: 'postgres' },
        { name: 'masterUsername', label: 'Master username', type: 'text', required: true, default: 'admin' },
        { name: 'masterUserPassword', label: 'Master password', type: 'password', required: true, default: 'Password1!' },
        { name: 'dbInstanceClass', label: 'Instance class', type: 'text', default: 'db.t3.micro' },
        { name: 'allocatedStorage', label: 'Allocated storage (GB)', type: 'number', default: 20 },
      ],
    },
    resourceName: 'databases',
    columns: [
      { id: 'DBInstanceIdentifier', header: 'Identifier' },
      { id: 'Engine', header: 'Engine' },
      { id: 'DBInstanceStatus', header: 'Status' },
    ],
  },
  cognito: {
    label: 'Cognito',
    list: { op: 'ListUserPools', path: '/api/services/cognito/list' },
    create: {
      op: 'CreateUserPool',
      path: '/api/services/cognito/create',
      fields: [{ name: 'name', label: 'User pool name', type: 'text', required: true }],
    },
    resourceName: 'userPools',
    columns: [
      { id: 'Name', header: 'Name' },
      { id: 'Id', header: 'ID' },
    ],
  },
  scheduler: {
    label: 'EventBridge Scheduler',
    list: { op: 'ListSchedules', path: '/api/services/scheduler/list' },
    create: null,
    resourceName: 'schedules',
    columns: [
      { id: 'Name', header: 'Name' },
      { id: 'GroupName', header: 'Group' },
      { id: 'State', header: 'State' },
    ],
  },
  'service-quotas': {
    label: 'Service Quotas',
    list: { op: 'ListServices', path: '/api/services/service-quotas/list' },
    create: null,
    resourceName: 'services',
    columns: [
      { id: 'ServiceCode', header: 'Service code' },
      { id: 'ServiceName', header: 'Service name' },
    ],
  },
};
