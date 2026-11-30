import { CreateBucketCommand, ListBucketsCommand, S3Client } from '@aws-sdk/client-s3';
import { CreateQueueCommand, ListQueuesCommand, SQSClient } from '@aws-sdk/client-sqs';
import { CreateTopicCommand, ListTopicsCommand, SNSClient } from '@aws-sdk/client-sns';
import { CreateTableCommand, DynamoDBClient, ListTablesCommand } from '@aws-sdk/client-dynamodb';
import { CreateUserCommand, IAMClient, ListUsersCommand } from '@aws-sdk/client-iam';
import { DescribeParametersCommand, PutParameterCommand, SSMClient } from '@aws-sdk/client-ssm';
import { CreateSecretCommand, ListSecretsCommand, SecretsManagerClient } from '@aws-sdk/client-secrets-manager';
import { CreateAliasCommand, CreateKeyCommand, KMSClient, ListKeysCommand } from '@aws-sdk/client-kms';
import { CreateFunctionCommand, LambdaClient, ListFunctionsCommand } from '@aws-sdk/client-lambda';
import { CloudWatchLogsClient, CreateLogGroupCommand, DescribeLogGroupsCommand } from '@aws-sdk/client-cloudwatch-logs';
import { CreateEventBusCommand, EventBridgeClient, ListEventBusesCommand } from '@aws-sdk/client-eventbridge';
import { CloudFormationClient, CreateStackCommand, ListStacksCommand } from '@aws-sdk/client-cloudformation';
import { CreateRepositoryCommand, DescribeRepositoriesCommand, ECRClient } from '@aws-sdk/client-ecr';
import { CreateStateMachineCommand, ListStateMachinesCommand, SFNClient } from '@aws-sdk/client-sfn';
import { CreateHostedZoneCommand, ListHostedZonesCommand, Route53Client } from '@aws-sdk/client-route-53';
import { ACMClient, ListCertificatesCommand, RequestCertificateCommand } from '@aws-sdk/client-acm';
import { ListIdentitiesCommand, SESClient, VerifyEmailIdentityCommand } from '@aws-sdk/client-ses';
import { CreateStreamCommand, KinesisClient, ListStreamsCommand } from '@aws-sdk/client-kinesis';
import { CreateFileSystemCommand, DescribeFileSystemsCommand, EFSClient } from '@aws-sdk/client-efs';
import { DescribeInstancesCommand, EC2Client, RunInstancesCommand } from '@aws-sdk/client-ec2';
import { CreateClusterCommand, ECSClient, ListClustersCommand } from '@aws-sdk/client-ecs';
import { CreateDBInstanceCommand, DescribeDBInstancesCommand, RDSClient } from '@aws-sdk/client-rds';
import { CognitoIdentityProviderClient, CreateUserPoolCommand, ListUserPoolsCommand } from '@aws-sdk/client-cognito-identity-provider';
import { ListSchedulesCommand, SchedulerClient } from '@aws-sdk/client-scheduler';
import { ListServicesCommand, ServiceQuotasClient } from '@aws-sdk/client-service-quotas';
import { STSClient, GetCallerIdentityCommand } from '@aws-sdk/client-sts';
import JSZip from 'jszip';
import { clientOpts, s3Opts } from '../awsClient.js';
import { normalizeError } from '../errors.js';
import { CATALOG } from './catalog.js';

async function zip() {
  const archive = new JSZip();
  archive.file('index.js', 'exports.handler=async()=>({statusCode:200,body:"ok"});\n');
  return Buffer.from(await archive.generateAsync({ type: 'uint8array', compression: 'DEFLATE' }));
}

const handlers = {
  async s3_list(region) {
    const out = await new S3Client(s3Opts(region)).send(new ListBucketsCommand({}));
    return { items: out.Buckets ?? [] };
  },
  async s3_create(region, body) {
    const name = String(body.name || '').trim();
    if (!name) throw Object.assign(new Error('Bucket name is required'), { code: 'VALIDATION' });
    const input = { Bucket: name };
    if (region && region !== 'us-east-1') input.CreateBucketConfiguration = { LocationConstraint: region };
    await new S3Client(s3Opts(region)).send(new CreateBucketCommand(input));
    return { Name: name };
  },

  async sqs_list(region) {
    const out = await new SQSClient(clientOpts(region)).send(new ListQueuesCommand({}));
    return { items: (out.QueueUrls ?? []).map((QueueUrl) => ({ QueueUrl })) };
  },
  async sqs_create(region, body) {
    let name = String(body.name || '').trim();
    if (!name) throw Object.assign(new Error('Queue name is required'), { code: 'VALIDATION' });
    const attrs = {};
    if (body.fifo) {
      if (!name.endsWith('.fifo')) name += '.fifo';
      attrs.FifoQueue = 'true';
      attrs.ContentBasedDeduplication = 'true';
    }
    const out = await new SQSClient(clientOpts(region)).send(new CreateQueueCommand({ QueueName: name, Attributes: attrs }));
    return { QueueUrl: out.QueueUrl };
  },

  async sns_list(region) {
    const out = await new SNSClient(clientOpts(region)).send(new ListTopicsCommand({}));
    return { items: out.Topics ?? [] };
  },
  async sns_create(region, body) {
    const name = String(body.name || '').trim();
    if (!name) throw Object.assign(new Error('Topic name is required'), { code: 'VALIDATION' });
    const out = await new SNSClient(clientOpts(region)).send(new CreateTopicCommand({ Name: name }));
    return { TopicArn: out.TopicArn };
  },

  async dynamodb_list(region) {
    const out = await new DynamoDBClient(clientOpts(region)).send(new ListTablesCommand({}));
    return { items: (out.TableNames ?? []).map((TableName) => ({ TableName })) };
  },
  async dynamodb_create(region, body) {
    const name = String(body.name || '').trim();
    const pk = String(body.partitionKey || 'id').trim();
    const sk = String(body.sortKey || '').trim();
    if (!name) throw Object.assign(new Error('Table name is required'), { code: 'VALIDATION' });
    const AttributeDefinitions = [{ AttributeName: pk, AttributeType: 'S' }];
    const KeySchema = [{ AttributeName: pk, KeyType: 'HASH' }];
    if (sk) {
      AttributeDefinitions.push({ AttributeName: sk, AttributeType: 'S' });
      KeySchema.push({ AttributeName: sk, KeyType: 'RANGE' });
    }
    await new DynamoDBClient(clientOpts(region)).send(new CreateTableCommand({
      TableName: name,
      AttributeDefinitions,
      KeySchema,
      BillingMode: 'PAY_PER_REQUEST',
    }));
    return { TableName: name };
  },

  async iam_list(region) {
    const out = await new IAMClient(clientOpts(region)).send(new ListUsersCommand({}));
    return { items: out.Users ?? [] };
  },
  async iam_create(region, body) {
    const name = String(body.name || '').trim();
    if (!name) throw Object.assign(new Error('User name is required'), { code: 'VALIDATION' });
    const out = await new IAMClient(clientOpts(region)).send(new CreateUserCommand({ UserName: name }));
    return out.User;
  },

  async ssm_list(region) {
    const out = await new SSMClient(clientOpts(region)).send(new DescribeParametersCommand({}));
    return { items: out.Parameters ?? [] };
  },
  async ssm_create(region, body) {
    const name = String(body.name || '').trim();
    const value = String(body.value ?? '');
    const type = body.type || 'String';
    if (!name) throw Object.assign(new Error('Parameter name is required'), { code: 'VALIDATION' });
    await new SSMClient(clientOpts(region)).send(new PutParameterCommand({ Name: name, Value: value, Type: type, Overwrite: true }));
    return { Name: name, Type: type };
  },

  async secretsmanager_list(region) {
    const out = await new SecretsManagerClient(clientOpts(region)).send(new ListSecretsCommand({}));
    return { items: out.SecretList ?? [] };
  },
  async secretsmanager_create(region, body) {
    const name = String(body.name || '').trim();
    if (!name) throw Object.assign(new Error('Secret name is required'), { code: 'VALIDATION' });
    const out = await new SecretsManagerClient(clientOpts(region)).send(new CreateSecretCommand({
      Name: name,
      SecretString: String(body.secretString ?? ''),
    }));
    return { Name: out.Name, ARN: out.ARN };
  },

  async kms_list(region) {
    const out = await new KMSClient(clientOpts(region)).send(new ListKeysCommand({}));
    return { items: out.Keys ?? [] };
  },
  async kms_create(region, body) {
    const client = new KMSClient(clientOpts(region));
    const out = await client.send(new CreateKeyCommand({ Description: body.description || 'lab key' }));
    const key = out.KeyMetadata;
    if (body.alias) {
      const alias = String(body.alias).startsWith('alias/') ? body.alias : `alias/${body.alias}`;
      await client.send(new CreateAliasCommand({ AliasName: alias, TargetKeyId: key.KeyId }));
    }
    return { KeyId: key.KeyId, KeyArn: key.Arn };
  },

  async lambda_list(region) {
    const out = await new LambdaClient(clientOpts(region)).send(new ListFunctionsCommand({}));
    return { items: out.Functions ?? [] };
  },
  async lambda_create(region, body) {
    const name = String(body.name || '').trim();
    if (!name) throw Object.assign(new Error('Function name is required'), { code: 'VALIDATION' });
    const out = await new LambdaClient(clientOpts(region)).send(new CreateFunctionCommand({
      FunctionName: name,
      Runtime: body.runtime || 'nodejs20.x',
      Role: 'arn:aws:iam::000000000000:role/lambda-role',
      Handler: body.handler || 'index.handler',
      Code: { ZipFile: await zip() },
    }));
    return out;
  },

  async logs_list(region) {
    const out = await new CloudWatchLogsClient(clientOpts(region)).send(new DescribeLogGroupsCommand({}));
    return { items: out.logGroups ?? [] };
  },
  async logs_create(region, body) {
    const name = String(body.name || '').trim();
    if (!name) throw Object.assign(new Error('Log group name is required'), { code: 'VALIDATION' });
    await new CloudWatchLogsClient(clientOpts(region)).send(new CreateLogGroupCommand({ logGroupName: name }));
    return { logGroupName: name };
  },

  async events_list(region) {
    const out = await new EventBridgeClient(clientOpts(region)).send(new ListEventBusesCommand({}));
    return { items: out.EventBuses ?? [] };
  },
  async events_create(region, body) {
    const name = String(body.name || '').trim();
    if (!name) throw Object.assign(new Error('Event bus name is required'), { code: 'VALIDATION' });
    const out = await new EventBridgeClient(clientOpts(region)).send(new CreateEventBusCommand({ Name: name }));
    return { Name: name, Arn: out.EventBusArn };
  },

  async cloudformation_list(region) {
    const out = await new CloudFormationClient(clientOpts(region)).send(new ListStacksCommand({}));
    return { items: out.StackSummaries ?? [] };
  },
  async cloudformation_create(region, body) {
    const name = String(body.name || '').trim();
    if (!name) throw Object.assign(new Error('Stack name is required'), { code: 'VALIDATION' });
    await new CloudFormationClient(clientOpts(region)).send(new CreateStackCommand({
      StackName: name,
      TemplateBody: body.templateBody,
    }));
    return { StackName: name };
  },

  async ecr_list(region) {
    const out = await new ECRClient(clientOpts(region)).send(new DescribeRepositoriesCommand({}));
    return { items: out.repositories ?? [] };
  },
  async ecr_create(region, body) {
    const name = String(body.name || '').trim();
    if (!name) throw Object.assign(new Error('Repository name is required'), { code: 'VALIDATION' });
    const out = await new ECRClient(clientOpts(region)).send(new CreateRepositoryCommand({ repositoryName: name }));
    return out.repository;
  },

  async stepfunctions_list(region) {
    const out = await new SFNClient(clientOpts(region)).send(new ListStateMachinesCommand({}));
    return { items: out.stateMachines ?? [] };
  },
  async stepfunctions_create(region, body) {
    const name = String(body.name || '').trim();
    if (!name) throw Object.assign(new Error('State machine name is required'), { code: 'VALIDATION' });
    const out = await new SFNClient(clientOpts(region)).send(new CreateStateMachineCommand({
      name,
      definition: body.definition,
      roleArn: 'arn:aws:iam::000000000000:role/sfn-role',
      type: 'STANDARD',
    }));
    return { name, stateMachineArn: out.stateMachineArn };
  },

  async route53_list(region) {
    const out = await new Route53Client(clientOpts(region)).send(new ListHostedZonesCommand({}));
    return { items: (out.HostedZones ?? []).map((z) => ({ Name: z.Name, Id: z.Id })) };
  },
  async route53_create(region, body) {
    const name = String(body.name || '').trim();
    if (!name) throw Object.assign(new Error('Domain name is required'), { code: 'VALIDATION' });
    const out = await new Route53Client(clientOpts(region)).send(new CreateHostedZoneCommand({
      Name: name,
      CallerReference: `${Date.now()}`,
      HostedZoneConfig: { PrivateZone: Boolean(body.privateZone) },
    }));
    return { Name: out.HostedZone?.Name, Id: out.HostedZone?.Id };
  },

  async acm_list(region) {
    const out = await new ACMClient(clientOpts(region)).send(new ListCertificatesCommand({}));
    return { items: out.CertificateSummaryList ?? [] };
  },
  async acm_create(region, body) {
    const domainName = String(body.domainName || '').trim();
    if (!domainName) throw Object.assign(new Error('Domain name is required'), { code: 'VALIDATION' });
    const out = await new ACMClient(clientOpts(region)).send(new RequestCertificateCommand({
      DomainName: domainName,
      ValidationMethod: 'DNS',
    }));
    return { CertificateArn: out.CertificateArn, DomainName: domainName };
  },

  async ses_list(region) {
    const out = await new SESClient(clientOpts(region)).send(new ListIdentitiesCommand({}));
    return { items: (out.Identities ?? []).map((Identity) => ({ Identity })) };
  },
  async ses_create(region, body) {
    const email = String(body.email || '').trim();
    if (!email) throw Object.assign(new Error('Email is required'), { code: 'VALIDATION' });
    await new SESClient(clientOpts(region)).send(new VerifyEmailIdentityCommand({ EmailAddress: email }));
    return { Identity: email };
  },

  async kinesis_list(region) {
    const out = await new KinesisClient(clientOpts(region)).send(new ListStreamsCommand({}));
    return { items: (out.StreamNames ?? []).map((StreamName) => ({ StreamName })) };
  },
  async kinesis_create(region, body) {
    const name = String(body.name || '').trim();
    if (!name) throw Object.assign(new Error('Stream name is required'), { code: 'VALIDATION' });
    await new KinesisClient(clientOpts(region)).send(new CreateStreamCommand({
      StreamName: name,
      ShardCount: Number(body.shardCount || 1),
    }));
    return { StreamName: name };
  },

  async efs_list(region) {
    const out = await new EFSClient(clientOpts(region)).send(new DescribeFileSystemsCommand({}));
    return { items: out.FileSystems ?? [] };
  },
  async efs_create(region, body) {
    const token = String(body.creationToken || '').trim() || `token-${Date.now()}`;
    const out = await new EFSClient(clientOpts(region)).send(new CreateFileSystemCommand({
      CreationToken: token,
      PerformanceMode: body.performanceMode || 'generalPurpose',
    }));
    return out;
  },

  async ec2_list(region) {
    const out = await new EC2Client(clientOpts(region)).send(new DescribeInstancesCommand({}));
    const items = [];
    for (const r of out.Reservations ?? []) {
      for (const i of r.Instances ?? []) {
        items.push({
          InstanceId: i.InstanceId,
          InstanceType: i.InstanceType,
          State: i.State?.Name,
        });
      }
    }
    return { items };
  },
  async ec2_create(region, body) {
    const out = await new EC2Client(clientOpts(region)).send(new RunInstancesCommand({
      ImageId: body.imageId || 'ami-00000000',
      InstanceType: body.instanceType || 't3.micro',
      MinCount: Number(body.minCount || 1),
      MaxCount: Number(body.maxCount || 1),
    }));
    const i = out.Instances?.[0];
    return { InstanceId: i?.InstanceId, InstanceType: i?.InstanceType, State: i?.State?.Name };
  },

  async ecs_list(region) {
    const out = await new ECSClient(clientOpts(region)).send(new ListClustersCommand({}));
    return { items: (out.clusterArns ?? []).map((clusterArn) => ({ clusterArn })) };
  },
  async ecs_create(region, body) {
    const name = String(body.name || '').trim();
    if (!name) throw Object.assign(new Error('Cluster name is required'), { code: 'VALIDATION' });
    const out = await new ECSClient(clientOpts(region)).send(new CreateClusterCommand({ clusterName: name }));
    return { clusterArn: out.cluster?.clusterArn, clusterName: out.cluster?.clusterName };
  },

  async rds_list(region) {
    const out = await new RDSClient(clientOpts(region)).send(new DescribeDBInstancesCommand({}));
    return { items: out.DBInstances ?? [] };
  },
  async rds_create(region, body) {
    const id = String(body.dbInstanceIdentifier || '').trim();
    if (!id) throw Object.assign(new Error('DB instance identifier is required'), { code: 'VALIDATION' });
    const out = await new RDSClient(clientOpts(region)).send(new CreateDBInstanceCommand({
      DBInstanceIdentifier: id,
      Engine: body.engine || 'postgres',
      MasterUsername: body.masterUsername || 'admin',
      MasterUserPassword: body.masterUserPassword || 'Password1!',
      DBInstanceClass: body.dbInstanceClass || 'db.t3.micro',
      AllocatedStorage: Number(body.allocatedStorage || 20),
    }));
    return out.DBInstance;
  },

  async cognito_list(region) {
    const out = await new CognitoIdentityProviderClient(clientOpts(region)).send(new ListUserPoolsCommand({ MaxResults: 60 }));
    return { items: out.UserPools ?? [] };
  },
  async cognito_create(region, body) {
    const name = String(body.name || '').trim();
    if (!name) throw Object.assign(new Error('User pool name is required'), { code: 'VALIDATION' });
    const out = await new CognitoIdentityProviderClient(clientOpts(region)).send(new CreateUserPoolCommand({ PoolName: name }));
    return out.UserPool;
  },

  async scheduler_list(region) {
    const out = await new SchedulerClient(clientOpts(region)).send(new ListSchedulesCommand({}));
    return { items: out.Schedules ?? [] };
  },

  async 'service-quotas_list'(region) {
    const out = await new ServiceQuotasClient(clientOpts(region)).send(new ListServicesCommand({}));
    return { items: out.Services ?? [] };
  },
};

export async function probeCaller(region) {
  const out = await new STSClient(clientOpts(region)).send(new GetCallerIdentityCommand({}));
  return out;
}

export async function runService(service, action, region, body) {
  const key = `${service}_${action}`;
  const fn = handlers[key];
  if (!fn) {
    const err = new Error(`No handler for ${service}/${action}`);
    err.code = 'UNSUPPORTED';
    throw err;
  }
  try {
    return await fn(region, body);
  } catch (err) {
    throw normalizeError(err);
  }
}

export function listCatalog() {
  return CATALOG;
}
