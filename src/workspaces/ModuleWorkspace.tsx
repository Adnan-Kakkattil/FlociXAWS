import { useEffect, useMemo } from 'react';
import {
  Alert, Box, Button, Container, Header, HelpPanel, SpaceBetween, Table, Tabs,
} from '@cloudscape-design/components';
import { Link as RouterLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ConsoleLayout } from '../components/ConsoleLayout';
import { ServiceIcon } from '../components/ServiceIcon';
import { findModuleByPath, MODULES, type ModuleEntry } from '../data/modules';
import { findRegion } from '../data/regions';
import { withRegion } from '../lib/regionNav';
import { usePrefs } from '../state/prefs';
import { DynamicServicePage } from './DynamicServicePage';
import { navForModule } from './nav';

/** Map Floci / module service ids onto adapter catalog keys. */
const CATALOG_KEYS: Record<string, string> = {
  s3: 's3',
  sqs: 'sqs',
  sns: 'sns',
  dynamodb: 'dynamodb',
  iam: 'iam',
  ssm: 'ssm',
  secretsmanager: 'secretsmanager',
  kms: 'kms',
  lambda: 'lambda',
  logs: 'logs',
  cloudwatch: 'logs',
  events: 'events',
  cloudformation: 'cloudformation',
  ecr: 'ecr',
  stepfunctions: 'stepfunctions',
  route53: 'route53',
  acm: 'acm',
  ses: 'ses',
  email: 'ses',
  kinesis: 'kinesis',
  efs: 'efs',
  ec2: 'ec2',
  ecs: 'ecs',
  rds: 'rds',
  'cognito-idp': 'cognito',
  cognito: 'cognito',
  scheduler: 'scheduler',
  'service-quotas': 'service-quotas',
};

function catalogKeyFor(mod: ModuleEntry): string | null {
  if (!mod.flociService) return null;
  if (CATALOG_KEYS[mod.flociService]) return CATALOG_KEYS[mod.flociService];
  const base = mod.flociService.split('-')[0];
  return CATALOG_KEYS[base] ?? CATALOG_KEYS[mod.flociService] ?? null;
}

function fidelityLabel(mod: ModuleEntry): 'screenshot-matched' | 'documentation-matched' | 'approximate' {
  if (mod.route.startsWith('/console/s3/buckets')) return 'documentation-matched';
  if (mod.route.includes('/athena/query-editor') || mod.route.includes('/states/state-machines')) {
    return 'documentation-matched';
  }
  return 'approximate';
}

function ModuleHelp({ mod }: { mod: ModuleEntry }) {
  return (
    <HelpPanel header={<h2>{mod.name}</h2>}>
      <SpaceBetween size="m">
        <Box>Category: {mod.category}</Box>
        <Box>
          Screens in scope:{' '}
          {mod.screens.join(' · ')}
        </Box>
        <Box color="text-status-inactive">
          Visual fidelity: {fidelityLabel(mod)}. Runtime actions follow the capability registry
          for the installed Floci build.
        </Box>
        {mod.future && (
          <Alert type="warning">Marked as a future Floci version in the supplied inventory.</Alert>
        )}
      </SpaceBetween>
    </HelpPanel>
  );
}

function GenericLanding({ mod, region }: { mod: ModuleEntry; region: string }) {
  const navigate = useNavigate();
  const related = useMemo(
    () => MODULES.filter((m) => m.category === mod.category && m.id !== mod.id).slice(0, 8),
    [mod],
  );

  return (
    <SpaceBetween size="l">
      <Header
        variant="h1"
        description={mod.screens.join(' · ')}
        actions={
          <Button disabled>
            Create{mod.future ? ' (future)' : ''}
          </Button>
        }
      >
        <SpaceBetween direction="horizontal" size="s" alignItems="center">
          <ServiceIcon serviceId={mod.flociService?.split('-')[0] ?? 's3'} size={32} />
          <span>{mod.name}</span>
        </SpaceBetween>
      </Header>

      {mod.future && (
        <Alert type="warning" header="Future Floci version">
          {mod.name} stays discoverable. Runtime actions stay disabled until the installed Floci
          build reports support.
        </Alert>
      )}

      <Alert type="info" header={`${mod.name} workspace`}>
        This screen follows the AWS {mod.name} information architecture for the local lab.
        List, create and detail actions enable only when the Floci capability registry reports
        support. Region: {findRegion(region).name} ({region}).
      </Alert>

      <Container header={<Header variant="h2">Screens</Header>}>
        <Table
          variant="embedded"
          items={mod.screens.map((s, i) => ({ id: String(i), screen: s }))}
          trackBy="id"
          columnDefinitions={[
            { id: 'screen', header: 'Screen / interaction', cell: (r) => r.screen },
            { id: 'status', header: 'Status', cell: () => (mod.future ? 'Future' : 'Scaffolded') },
          ]}
          empty={<Box>No screens listed.</Box>}
        />
      </Container>

      <Container header={<Header variant="h2">Related in {mod.category}</Header>}>
        <SpaceBetween size="xs">
          {related.map((m) => (
            <RouterLink key={m.id} to={withRegion(m.route, region)} onClick={() => navigate(withRegion(m.route, region))}>
              {m.name}
            </RouterLink>
          ))}
        </SpaceBetween>
      </Container>
    </SpaceBetween>
  );
}

function AthenaEditor() {
  return (
    <SpaceBetween size="l">
      <Header variant="h1" description="SQL editor with catalog, database and table explorer">Athena</Header>
      <div className="athena-layout">
        <aside className="athena-side">
          <Header variant="h3">Data</Header>
          <Box color="text-status-inactive">Catalog explorer loads when Glue/Athena are connected.</Box>
        </aside>
        <div className="athena-main">
          <Tabs
            tabs={[
              {
                id: 'q1',
                label: 'Query 1',
                content: (
                  <SpaceBetween size="s">
                    <textarea className="code-editor" defaultValue={"SELECT 1;\n"} aria-label="SQL editor" rows={12} />
                    <Button variant="primary" disabled>Run</Button>
                  </SpaceBetween>
                ),
              },
            ]}
          />
        </div>
      </div>
    </SpaceBetween>
  );
}

function StepFunctionsLanding() {
  return (
    <SpaceBetween size="l">
      <Header variant="h1">State machines</Header>
      <Container header={<Header variant="h2">Execution graph</Header>}>
        <div className="sfn-graph" role="img" aria-label="Step Functions graph placeholder">
          <svg viewBox="0 0 480 160" width="100%" height="160">
            <rect x="20" y="60" width="100" height="40" rx="6" fill="#ED7100" />
            <text x="70" y="85" textAnchor="middle" fill="#fff" fontSize="12">Start</text>
            <path d="M120 80 H180" stroke="#5f6b7a" strokeWidth="2" markerEnd="url(#arrow)" />
            <rect x="180" y="50" width="120" height="60" rx="6" fill="#0972d3" />
            <text x="240" y="85" textAnchor="middle" fill="#fff" fontSize="12">Task</text>
            <path d="M300 80 H360" stroke="#5f6b7a" strokeWidth="2" />
            <rect x="360" y="60" width="100" height="40" rx="6" fill="#037f0c" />
            <text x="410" y="85" textAnchor="middle" fill="#fff" fontSize="12">End</text>
          </svg>
          <Box color="text-status-inactive">Graph renders from a state machine definition when Floci returns one.</Box>
        </div>
      </Container>
    </SpaceBetween>
  );
}

function renderBody(mod: ModuleEntry, region: string, pathname: string) {
  if (pathname.startsWith('/console/athena/query-editor')) return <AthenaEditor />;
  if (pathname.startsWith('/console/states/state-machines')) {
    return (
      <SpaceBetween size="l">
        <StepFunctionsLanding />
        <DynamicServicePage serviceKey="stepfunctions" region={region} title="State machines" description={mod.screens.join(' · ')} />
      </SpaceBetween>
    );
  }
  const key = catalogKeyFor(mod);
  if (key) {
    return (
      <DynamicServicePage
        serviceKey={key}
        region={region}
        title={mod.name}
        description={mod.screens.join(' · ')}
      />
    );
  }
  return <GenericLanding mod={mod} region={region} />;
}

export function ModuleWorkspace() {
  const { pathname, search } = useLocation();
  const [params] = useSearchParams();
  const { region, setRegion, markVisited } = usePrefs();
  const urlRegion = params.get('region');
  const mod = findModuleByPath(pathname);

  useEffect(() => {
    if (urlRegion && urlRegion !== region) setRegion(urlRegion);
  }, [urlRegion, region, setRegion]);

  useEffect(() => {
    if (mod?.flociService) markVisited(mod.flociService.split('-')[0]);
  }, [mod, markVisited]);

  if (!mod) {
    return (
      <ConsoleLayout
        navItems={[{ type: 'link', text: 'Console Home', href: '/console/home' }]}
        crumbs={[{ text: 'Console Home', href: '/console/home' }, { text: 'Not found', href: '#' }]}
        tools={<HelpPanel header={<h2>Help</h2>}>Use Alt+S to search the module catalog.</HelpPanel>}
      >
        {() => (
          <Alert type="error" header="Route not in manifest">
            No module maps to <code>{pathname}</code>.
          </Alert>
        )}
      </ConsoleLayout>
    );
  }

  const nav = navForModule(mod);
  const crumbs = [
    { text: 'Console Home', href: withRegion('/console/home', region) },
    { text: nav.header.text, href: withRegion(nav.header.href, region) },
    ...(pathname !== nav.header.href
      ? [{ text: mod.name, href: withRegion(pathname + search, region) }]
      : []),
  ];

  return (
    <ConsoleLayout
      navHeader={{ text: nav.header.text, href: withRegion(nav.header.href, region) }}
      navItems={nav.items.map((item) => {
        if (item.type === 'link') return { ...item, href: withRegion(item.href, region) };
        if (item.type === 'section') {
          return {
            ...item,
            items: item.items?.map((child) =>
              child.type === 'link' ? { ...child, href: withRegion(child.href, region) } : child,
            ),
          };
        }
        return item;
      })}
      crumbs={crumbs}
      tools={<ModuleHelp mod={mod} />}
    >
      {() => renderBody(mod, region, pathname)}
    </ConsoleLayout>
  );
}
