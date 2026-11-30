import { Badge, Box, Link as CsLink, SpaceBetween, StatusIndicator } from '@cloudscape-design/components';
import { Link, useNavigate } from 'react-router-dom';
import { MODULES } from '../data/modules';
import { SERVICE_BY_ID } from '../data/services';
import type { WidgetId } from '../data/widgets';
import { withRegion } from '../lib/regionNav';
import { usePrefs } from '../state/prefs';
import { ServiceIcon } from './ServiceIcon';

function Sample({ children }: { children?: React.ReactNode }) {
  return (
    <Box color="text-status-inactive" fontSize="body-s" margin={{ bottom: 'xs' }}>
      <Badge color="grey">Sample data</Badge> {children ?? 'No data source in the local lab.'}
    </Box>
  );
}

function RecentlyVisited() {
  const { recent, markVisited, region } = usePrefs();
  const navigate = useNavigate();
  return (
    <ul className="rv-list">
      {recent.map((id) => {
        const mod = MODULES.find((m) => m.flociService === id || m.flociService?.startsWith(id));
        const svc = SERVICE_BY_ID[id];
        const label = mod?.name ?? svc?.name;
        if (!label) return null;
        const href = withRegion(mod?.route ?? `/console/${id}`, region);
        return (
          <li key={id}>
            <ServiceIcon serviceId={id} size={24} />
            <a
              href={href}
              onClick={(e) => {
                e.preventDefault();
                markVisited(id);
                navigate(href);
              }}
            >
              {label}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

function GetStarted() {
  return (
    <SpaceBetween size="s">
      <Box>Follow the local learning flow against your running Floci instance.</Box>
      <ol className="steps">
        <li><Link to="/console/s3/buckets?region=ap-south-1">Open S3</Link> from the Services menu or press <kbd>Alt+S</kbd>.</li>
        <li>Create a bucket, then upload an object.</li>
        <li>Refresh the page: the bucket is still there because it lives in Floci.</li>
      </ol>
      <Link to="/console/services?region=ap-south-1">Browse all services</Link>
    </SpaceBetween>
  );
}

function Unavailable({ what }: { what: string }) {
  return (
    <SpaceBetween size="xs">
      <StatusIndicator type="info">{what} is not available in the local lab.</StatusIndicator>
      <Sample />
    </SpaceBetween>
  );
}

function Health() {
  return (
    <SpaceBetween size="s">
      <Sample />
      <Box variant="awsui-key-label">Open issues</Box><Box fontSize="display-l" fontWeight="light">0</Box>
      <Box variant="awsui-key-label">Scheduled changes</Box><Box fontSize="display-l" fontWeight="light">0</Box>
    </SpaceBetween>
  );
}

function Cost() {
  return (
    <SpaceBetween size="s">
      <Sample />
      <Box variant="awsui-key-label">Month-to-date cost</Box>
      <Box fontSize="display-l" fontWeight="light">$0.00</Box>
      <Box variant="awsui-key-label">Forecasted month-end cost</Box>
      <Box fontSize="heading-l">$0.00</Box>
    </SpaceBetween>
  );
}

function LinkList({ items }: { items: { text: string; href: string }[] }) {
  return (
    <ul className="plain-list">
      {items.map((i) => (
        <li key={i.text}><CsLink external href={i.href}>{i.text}</CsLink></li>
      ))}
    </ul>
  );
}

function Security() {
  return (
    <SpaceBetween size="s">
      <Sample>Security findings need Security Hub, which Floci does not provide.</Sample>
      <StatusIndicator type="success">No findings (sample)</StatusIndicator>
    </SpaceBetween>
  );
}

function Advisor() {
  return (
    <SpaceBetween size="s">
      <Sample />
      <StatusIndicator type="info">Checks are not run in the local lab.</StatusIndicator>
    </SpaceBetween>
  );
}

export function renderWidgetBody(id: WidgetId) {
  switch (id) {
    case 'recently-visited': return <RecentlyVisited />;
    case 'get-started': return <GetStarted />;
    case 'health': return <Health />;
    case 'cost': return <Cost />;
    case 'solutions':
      return <LinkList items={[
        { text: 'Host a static website', href: 'https://aws.amazon.com/getting-started/hands-on/host-static-website/' },
        { text: 'Build a serverless web application', href: 'https://aws.amazon.com/getting-started/hands-on/build-serverless-web-app-lambda-apigateway-s3-dynamodb-cognito/' },
        { text: 'Launch a virtual machine', href: 'https://aws.amazon.com/getting-started/hands-on/launch-a-virtual-machine/' },
      ]} />;
    case 'explore':
      return <LinkList items={[
        { text: 'AWS Skill Builder', href: 'https://skillbuilder.aws/' },
        { text: 'Getting started resource center', href: 'https://aws.amazon.com/getting-started/' },
        { text: 'AWS Well-Architected', href: 'https://aws.amazon.com/architecture/well-architected/' },
      ]} />;
    case 'security': return <Security />;
    case 'announcements':
      return <SpaceBetween size="s"><Sample>Announcements are not fetched offline.</Sample><CsLink external href="https://aws.amazon.com/new/">View all announcements</CsLink></SpaceBetween>;
    case 'blog':
      return <SpaceBetween size="s"><Sample>Blog posts are not fetched offline.</Sample><CsLink external href="https://aws.amazon.com/blogs/">Visit the AWS blogs</CsLink></SpaceBetween>;
    case 'advisor': return <Advisor />;
    default: return <Unavailable what="This widget" />;
  }
}
