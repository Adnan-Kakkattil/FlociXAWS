import { useState, type ReactNode } from 'react';
import {
  AppLayout, BreadcrumbGroup, SideNavigation, type AppLayoutProps, type SideNavigationProps,
} from '@cloudscape-design/components';
import { useLocation, useNavigate } from 'react-router-dom';

interface Crumb { text: string; href: string }

interface Props {
  navItems: SideNavigationProps.Item[];
  navHeader?: SideNavigationProps.Header;
  crumbs: Crumb[];
  tools: ReactNode;
  notifications?: ReactNode;
  children: (openTools: () => void) => ReactNode;
  contentType?: AppLayoutProps['contentType'];
}

export function ConsoleLayout({ navItems, navHeader, crumbs, tools, notifications, children, contentType = 'default' }: Props) {
  const [toolsOpen, setToolsOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const go = (e: { preventDefault(): void; detail: { href: string; external?: boolean } }) => {
    if (e.detail.external) return;
    e.preventDefault();
    navigate(e.detail.href);
  };

  return (
    <AppLayout
      headerSelector="#global-header"
      contentType={contentType}
      navigation={
        <SideNavigation
          header={navHeader}
          activeHref={pathname}
          items={navItems}
          onFollow={go}
        />
      }
      breadcrumbs={<BreadcrumbGroup items={crumbs} onFollow={go} />}
      notifications={notifications}
      tools={tools}
      toolsOpen={toolsOpen}
      onToolsChange={({ detail }) => setToolsOpen(detail.open)}
      toolsWidth={320}
      ariaLabels={{
        navigation: 'Side navigation',
        navigationToggle: 'Open side navigation',
        navigationClose: 'Close side navigation',
        toolsToggle: 'Open help panel',
        toolsClose: 'Close help panel',
      }}
      content={<main id="main-content" tabIndex={-1}>{children(() => setToolsOpen(true))}</main>}
    />
  );
}
