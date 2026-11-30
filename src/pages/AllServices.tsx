import { useMemo, useState } from 'react';
import { Box, Cards, Header, HelpPanel, Link as CsLink, TextFilter } from '@cloudscape-design/components';
import { useNavigate } from 'react-router-dom';
import { ConsoleLayout } from '../components/ConsoleLayout';
import { ServiceIcon } from '../components/ServiceIcon';
import { EXPECTED_MODULE_COUNT, MODULES } from '../data/modules';
import { withRegion } from '../lib/regionNav';
import { usePrefs } from '../state/prefs';

export function AllServices() {
  const [filter, setFilter] = useState('');
  const navigate = useNavigate();
  const { markVisited, region } = usePrefs();
  const items = useMemo(() => {
    const q = filter.trim().toLowerCase();
    const all = [...MODULES].sort((a, b) => a.name.localeCompare(b.name));
    return q
      ? all.filter((s) =>
          [s.name, s.category, ...s.aliases, ...s.screens].some((t) => t.toLowerCase().includes(q)),
        )
      : all;
  }, [filter]);

  return (
    <ConsoleLayout
      navItems={[
        { type: 'link', text: 'Console Home', href: withRegion('/console/home', region) },
        { type: 'link', text: 'All services', href: withRegion('/console/services', region) },
      ]}
      crumbs={[
        { text: 'Console Home', href: withRegion('/console/home', region) },
        { text: 'All services', href: withRegion('/console/services', region) },
      ]}
      tools={
        <HelpPanel header={<h2>All services</h2>}>
          {EXPECTED_MODULE_COUNT} modules across 13 Floci categories. Nested capabilities open their
          parent workspace with the matching sidebar item selected.
        </HelpPanel>
      }
    >
      {() => (
        <Cards
          header={<Header variant="h1" counter={`(${items.length})`}>All services</Header>}
          filter={
            <TextFilter
              filteringText={filter}
              filteringPlaceholder="Find services"
              filteringAriaLabel="Filter services"
              countText={`${items.length} matches`}
              onChange={({ detail }) => setFilter(detail.filteringText)}
            />
          }
          items={items}
          trackBy="id"
          cardsPerRow={[{ cards: 1 }, { minWidth: 560, cards: 2 }, { minWidth: 900, cards: 3 }, { minWidth: 1300, cards: 4 }]}
          empty={<Box textAlign="center">No services match “{filter}”.</Box>}
          cardDefinition={{
            header: (s) => (
              <span className="svc-card-head">
                <ServiceIcon serviceId={s.flociService?.split('-')[0] ?? 's3'} size={24} />
                <CsLink
                  fontSize="heading-m"
                  href={withRegion(s.route, region)}
                  onFollow={(e) => {
                    e.preventDefault();
                    if (s.flociService) markVisited(s.flociService.split('-')[0]);
                    navigate(withRegion(s.route, region));
                  }}
                >
                  {s.name}
                </CsLink>
              </span>
            ),
            sections: [
              { id: 'd', content: (s) => s.screens[0] },
              { id: 'c', header: 'Category', content: (s) => s.category },
              {
                id: 'f',
                header: 'Local lab',
                content: (s) => (s.future ? 'Future Floci version' : s.flociService ? 'Floci module' : 'Discovery only'),
              },
            ],
          }}
        />
      )}
    </ConsoleLayout>
  );
}
