import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CATEGORIES, SERVICES, SERVICE_BY_ID, type Service } from '../data/services';
import { usePrefs } from '../state/prefs';
import { StarIcon } from './Icons';
import { ServiceIcon } from './ServiceIcon';

type Pane = 'recent' | 'favorites' | 'apps' | 'all' | (typeof CATEGORIES)[number];

const PRIMARY: { id: Pane; label: string }[] = [
  { id: 'recent', label: 'Recently visited' },
  { id: 'favorites', label: 'Favorites' },
  { id: 'apps', label: 'All applications' },
  { id: 'all', label: 'All services' },
];

export function ServicesMenu({ close }: { close: () => void }) {
  const [pane, setPane] = useState<Pane>('all');
  const { favorites, toggleFavorite, recent, markVisited } = usePrefs();
  const navigate = useNavigate();

  const list: Service[] = useMemo(() => {
    if (pane === 'recent') return recent.map((id) => SERVICE_BY_ID[id]).filter(Boolean);
    if (pane === 'favorites') return favorites.map((id) => SERVICE_BY_ID[id]).filter(Boolean);
    if (pane === 'apps') return [];
    if (pane === 'all') return [...SERVICES].sort((a, b) => a.name.localeCompare(b.name));
    return SERVICES.filter((s) => s.category === pane);
  }, [pane, recent, favorites]);

  const open = (id: string) => {
    markVisited(id);
    navigate(`/service/${id}`);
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
          {list.map((svc) => {
            const fav = favorites.includes(svc.id);
            return (
              <li key={svc.id}>
                <button
                  type="button"
                  className={`sm-star ${fav ? 'is-on' : ''}`}
                  aria-label={`${fav ? 'Remove' : 'Add'} ${svc.name} ${fav ? 'from' : 'to'} favorites`}
                  aria-pressed={fav}
                  onClick={() => toggleFavorite(svc.id)}
                >
                  <StarIcon filled={fav} />
                </button>
                <button type="button" className="sm-svc" onClick={() => open(svc.id)}>
                  <ServiceIcon serviceId={svc.id} />
                  <span>
                    <strong>{svc.name}</strong>
                    <small>{svc.description}</small>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <Link to="/services" className="sm-all" onClick={close}>View all services</Link>
      </div>
    </div>
  );
}
