import { BrowserRouter, Outlet, Route, Routes, useMatch } from 'react-router-dom';
import { GlobalHeader } from './components/GlobalHeader';
import { AllServices } from './pages/AllServices';
import { Home } from './pages/Home';
import { ServiceWorkspace } from './pages/ServiceWorkspace';
import { PrefsProvider } from './state/prefs';
import { useFlociHealth } from './state/useFlociHealth';

function Shell() {
  const status = useFlociHealth();
  const match = useMatch('/service/:serviceId/*');
  return (
    <>
      <GlobalHeader flociStatus={status} serviceId={match?.params.serviceId} />
      <Outlet />
    </>
  );
}

export default function App() {
  return (
    <PrefsProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Shell />}>
            <Route path="/" element={<Home />} />
            <Route path="/services" element={<AllServices />} />
            <Route path="/service/:serviceId/*" element={<ServiceWorkspace />} />
            <Route path="*" element={<Home />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </PrefsProvider>
  );
}
