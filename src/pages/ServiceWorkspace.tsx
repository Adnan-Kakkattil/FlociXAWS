import { useEffect } from 'react';
import { Alert, Box, Header, HelpPanel, SpaceBetween } from '@cloudscape-design/components';
import { useParams } from 'react-router-dom';
import { ConsoleLayout } from '../components/ConsoleLayout';
import { ServiceIcon } from '../components/ServiceIcon';
import { SERVICE_BY_ID } from '../data/services';
import { GLOBAL_SERVICES, findRegion } from '../data/regions';
import { usePrefs } from '../state/prefs';

export function ServiceWorkspace() {
  const { serviceId = '' } = useParams();
  const svc = SERVICE_BY_ID[serviceId];
  const { markVisited, region } = usePrefs();

  useEffect(() => {
    if (svc) markVisited(svc.id);
  }, [svc, markVisited]);

  if (!svc) {
    return (
      <ConsoleLayout
        navItems={[{ type: 'link', text: 'Console Home', href: '/' }]}
        crumbs={[{ text: 'Console Home', href: '/' }, { text: 'Not found', href: '#' }]}
        tools={<HelpPanel header={<h2>Help</h2>}>Search for a service with Alt+S.</HelpPanel>}
      >
        {() => <Alert type="error" header="Service not found">There is no service with ID “{serviceId}”.</Alert>}
      </ConsoleLayout>
    );
  }

  const base = `/service/${svc.id}`;
  const isGlobal = GLOBAL_SERVICES.has(svc.id);

  return (
    <ConsoleLayout
      navHeader={{ text: svc.name, href: base }}
      navItems={[
        { type: 'link', text: 'Dashboard', href: base },
        { type: 'divider' },
        { type: 'link', text: 'Console Home', href: '/' },
      ]}
      crumbs={[{ text: 'Console Home', href: '/' }, { text: svc.name, href: base }]}
      tools={
        <HelpPanel header={<h2>{svc.name}</h2>}>
          <p>{svc.description}</p>
          <p>{svc.flociSupported ? 'This service is wired to your local Floci instance.' : 'This service is not wired to Floci yet.'}</p>
        </HelpPanel>
      }
    >
      {() => (
        <SpaceBetween size="l">
          <Header variant="h1" description={svc.description}>
            <SpaceBetween direction="horizontal" size="s" alignItems="center">
              <ServiceIcon serviceId={svc.id} size={32} />
              <span>{svc.name}</span>
            </SpaceBetween>
          </Header>
          <Alert type="info" header={`${svc.name} is not available in the local lab`}>
            {svc.description}. This service is listed for discovery only; resource operations are not
            connected to Floci yet.
          </Alert>
          <Box color="text-status-inactive" fontSize="body-s">
            {isGlobal ? 'Global service.' : `Region: ${findRegion(region).name} (${region}).`}
          </Box>
        </SpaceBetween>
      )}
    </ConsoleLayout>
  );
}
