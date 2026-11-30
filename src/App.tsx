import { Alert, HelpPanel } from '@cloudscape-design/components';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { ConsoleLayout } from './components/ConsoleLayout';
import { GlobalHeader } from './components/GlobalHeader';
import { findModuleByPath, MODULES } from './data/modules';
import { withRegion } from './lib/regionNav';
import { AllServices } from './pages/AllServices';
import { Home } from './pages/Home';
import { PrefsProvider, usePrefs } from './state/prefs';
import { useFlociHealth } from './state/useFlociHealth';
import { ModuleWorkspace } from './workspaces/ModuleWorkspace';
import { navForModule } from './workspaces/nav';
import { S3BucketsPage } from './workspaces/s3/S3BucketsPage';

function Shell() {
  const status = useFlociHealth();
  const { pathname } = useLocation();
  const mod = findModuleByPath(pathname);
  return (
    <>
      <GlobalHeader flociStatus={status} serviceId={mod?.flociService?.split('-')[0]} />
      <Outlet />
    </>
  );
}

function S3Route() {
  const { region } = usePrefs();
  const mod = findModuleByPath('/console/s3/buckets')!;
  const nav = navForModule(mod);
  const { bucketName } = useParams();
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
      crumbs={[
        { text: 'Console Home', href: withRegion('/console/home', region) },
        { text: 'S3', href: withRegion('/console/s3/buckets', region) },
        ...(bucketName
          ? [{ text: decodeURIComponent(bucketName), href: withRegion(`/console/s3/buckets/${bucketName}`, region) }]
          : []),
      ]}
      tools={
        <HelpPanel header={<h2>S3</h2>}>
          Create buckets and upload objects against your local Floci endpoint. Requests never go to public AWS.
        </HelpPanel>
      }
    >
      {() => <S3BucketsPage region={region} />}
    </ConsoleLayout>
  );
}

function LegacyServiceRedirect() {
  const { serviceId = '' } = useParams();
  const { region } = usePrefs();
  const mod =
    MODULES.find((m) => m.flociService === serviceId)
    || MODULES.find((m) => m.flociService?.startsWith(serviceId))
    || MODULES.find((m) => m.name.toLowerCase() === serviceId.toLowerCase())
    || MODULES.find((m) => m.route.includes(`/${serviceId}/`) || m.route.endsWith(`/${serviceId}`));

  if (!mod) {
    return (
      <ConsoleLayout
        navItems={[{ type: 'link', text: 'Console Home', href: withRegion('/console/home', region) }]}
        crumbs={[{ text: 'Console Home', href: withRegion('/console/home', region) }]}
        tools={<HelpPanel header={<h2>Help</h2>}>Unknown service.</HelpPanel>}
      >
        {() => <Alert type="error">No module for “{serviceId}”.</Alert>}
      </ConsoleLayout>
    );
  }
  return <Navigate to={withRegion(mod.route, region)} replace />;
}

export default function App() {
  return (
    <PrefsProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Shell />}>
            <Route path="/" element={<Navigate to="/console/home?region=ap-south-1" replace />} />
            <Route path="/console/home" element={<Home />} />
            <Route path="/console/services" element={<AllServices />} />
            <Route path="/console/s3/buckets" element={<S3Route />} />
            <Route path="/console/s3/buckets/:bucketName" element={<S3Route />} />
            <Route path="/console/s3/buckets/:bucketName/object/*" element={<S3Route />} />
            <Route path="/console/*" element={<ModuleWorkspace />} />
            <Route path="/services" element={<Navigate to="/console/services?region=ap-south-1" replace />} />
            <Route path="/service/:serviceId/*" element={<LegacyServiceRedirect />} />
            <Route path="*" element={<Navigate to="/console/home?region=ap-south-1" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </PrefsProvider>
  );
}
