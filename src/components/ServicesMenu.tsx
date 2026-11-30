import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CATEGORIES, MODULES, type ModuleCategory, type ModuleEntry } from '../data/modules';
import { withRegion } from '../lib/regionNav';
import { usePrefs } from '../state/prefs';
import { StarIcon } from './Icons';
import { ServiceIcon } from './ServiceIcon';

type Pane = 'recent' | 'favorites' | 'apps' | 'all' | ModuleCategory;

const PRIMARY: { id: Pane; label: string }[] = [
  { id: 'recent', label: 'Recently visited' },
  { id: 'favorites', label: 'Favorites' },
  { id: 'apps', label: 'All applications' },
  { id: 'all', label: 'All services' },
];

function favKey(m: ModuleEntry) {
  return m.flociService?.split('-')[0] ?? m.id;
}

export function ServicesMenu({ close }: { close: () => void }) {
  const [pane, setPane] = useState<Pane>('all');
  const { favorites, toggleFavorite, recent, markVisited, region } = usePrefs();
  const navigate = useNavigate();

  const list: ModuleEntry[] = useMemo(() => {
    if (pane === 'recent') {
      return recent
        .map((id) => MODULES.find((m) => m.flociService === id || m.flociService?.startsWith(id) || m.id === id))
        .filter(Boolean) as ModuleEntry[];
    }
    if (pane === 'favorites') {
      return favorites
        .map((id) => MODULES.find((m) => favKey(m) === id || m.id === id))
        .filter(Boolean) as ModuleEntry[];
    }
    if (pane === 'apps') return [];
    if (pane === 'all') return [...MODULES].sort((a, b) => a.name.localeCompare(b.name));
    return MODULES.filter((m) => m.category === pane);
  }, [pane, recent, favorites]);

  const open = (m: ModuleEntry) => {
    if (m.flociService) markVisited(m.flociService.split('-')[0]);
    navigate(withRegion(m.route, region));
    close();
  };

  const emptyText =
    pane === 'favorites'
      ? 'No favorites yet. Choose the star next to a service to add it.'
      : pane === 'apps'
        ? 'No applications in this local lab.'
        : 'Nothing here yet.';

  return (
    <div className="sm">
      <nav className="sm-cats" aria-label="Service categories">
        {PRIMARY.map((p) => (
          <button key={p.id} type="button" className={pane === p.id ? 'is-active' : ''} aria-current={pane === p.id} onClick={() => setPane(p.id)}>
            {p.label}
          </button>
        ))}
        <hr />
        {CATEGORIES.map((c) => (
          <button key={c} type="button" className={pane === c ? 'is-active' : ''} aria-current={pane === c} onClick={() => setPane(c)}>
            {c}
          </button>
        ))}
      </nav>
      <div className="sm-list">
        <ul>
          {list.length === 0 && <li className="gh-empty">{emptyText}</li>}
          {list.map((mod) => {
            const key = favKey(mod);
            const fav = favorites.includes(key);
            return (
              <li key={mod.id}>
                <button
                  type="button"
                  className={`sm-star ${fav ? 'is-on' : ''}`}
                  aria-label={`${fav ? 'Remove' : 'Add'} ${mod.name} ${fav ? 'from' : 'to'} favorites`}
                  aria-pressed={fav}
                  onClick={() => toggleFavorite(key)}
                >
                  <StarIcon filled={fav} />
                </button>
                <button type="button" className="sm-svc" onClick={() => open(mod)}>
                  <ServiceIcon serviceId={key} />
                  <span>
                    <strong>{mod.name}</strong>
                    <small>{mod.screens[0]}{mod.future ? ' · Future Floci version' : ''}</small>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <Link to={withRegion('/console/services', region)} className="sm-all" onClick={close}>View all services</Link>
      </div>
    </div>
  );
}
