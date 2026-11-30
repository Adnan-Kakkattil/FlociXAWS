import { useMemo, useState } from 'react';
import { Box, Cards, Header, HelpPanel, Link as CsLink, TextFilter } from '@cloudscape-design/components';
import { useNavigate } from 'react-router-dom';
import { ConsoleLayout } from '../components/ConsoleLayout';
import { ServiceIcon } from '../components/ServiceIcon';
import { SERVICES } from '../data/services';
import { usePrefs } from '../state/prefs';

export function AllServices() {
  const [filter, setFilter] = useState('');
  const navigate = useNavigate();
  const { markVisited } = usePrefs();
  const items = useMemo(() => {
    const q = filter.trim().toLowerCase();
    const all = [...SERVICES].sort((a, b) => a.name.localeCompare(b.name));
    return q
      ? all.filter((s) => [s.name, s.description, s.category, ...s.aliases].some((t) => t.toLowerCase().includes(q)))
      : all;
  }, [filter]);

  return (
    <ConsoleLayout
      navItems={[
        { type: 'link', text: 'Console Home', href: '/' },
        { type: 'link', text: 'All services', href: '/services' },
      ]}
      crumbs={[{ text: 'Console Home', href: '/' }, { text: 'All services', href: '/services' }]}
      tools={<HelpPanel header={<h2>All services</h2>}>Browse every service in the lab. Services marked “Floci” can create resources locally.</HelpPanel>}
    >
      {() => (
        <Cards
          header={<Header variant="h1" counter={`(${items.length})`}>All services</Header>}
          filter={<TextFilter filteringText={filter} filteringPlaceholder="Find services" filteringAriaLabel="Filter services" countText={`${items.length} matches`} onChange={({ detail }) => setFilter(detail.filteringText)} />}
          items={items}
          trackBy="id"
          cardsPerRow={[{ cards: 1 }, { minWidth: 560, cards: 2 }, { minWidth: 900, cards: 3 }, { minWidth: 1300, cards: 4 }]}
          empty={<Box textAlign="center">No services match “{filter}”.</Box>}
          cardDefinition={{
            header: (s) => (
              <span className="svc-card-head">
                <ServiceIcon serviceId={s.id} size={24} />
                <CsLink
                  fontSize="heading-m"
                  href={`/service/${s.id}`}
                  onFollow={(e) => {
                    e.preventDefault();
                    markVisited(s.id);
                    navigate(`/service/${s.id}`);
                  }}
                >
                  {s.name}
                </CsLink>
              </span>
            ),
            sections: [
              { id: 'd', content: (s) => s.description },
              { id: 'c', header: 'Category', content: (s) => s.category },
              { id: 'f', header: 'Local lab', content: (s) => (s.flociSupported ? 'Floci supported' : 'Discovery only') },
            ],
          }}
        />
      )}
    </ConsoleLayout>
  );
}
