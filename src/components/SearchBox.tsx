import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchModules } from '../data/modules';
import { withRegion } from '../lib/regionNav';
import { usePrefs } from '../state/prefs';
import { SearchIcon, SparkleIcon } from './Icons';
import { ServiceIcon } from './ServiceIcon';

export function SearchBox({ onAssistant }: { onAssistant: () => void }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const navigate = useNavigate();
  const { markVisited, region } = usePrefs();

  const results = useMemo(() => searchModules(query), [query]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const choose = (route: string, serviceHint?: string | null) => {
    if (serviceHint) markVisited(serviceHint.split('-')[0]);
    navigate(withRegion(route, region));
    setOpen(false);
    setQuery('');
    inputRef.current?.blur();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, Math.max(results.length - 1, 0)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && open && results[active]) {
      e.preventDefault();
      choose(results[active].route, results[active].flociService);
    } else if (e.key === 'Escape') {
      setOpen(false);
      inputRef.current?.focus();
    }
  };

  const showList = open && query.trim().length > 0;

  return (
    <div className="gh-search" ref={rootRef} role="search">
      <SearchIcon />
      <input
        ref={inputRef}
        type="text"
        value={query}
        placeholder="Search"
        aria-label="Search services"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-activedescendant={showList && results[active] ? `${listId}-${active}` : undefined}
        aria-autocomplete="list"
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
      />
      <kbd className="gh-kbd" aria-hidden="true">Alt+S</kbd>
      <button type="button" className="gh-search-ai" aria-label="Ask AWS assistant" onClick={onAssistant}>
        <SparkleIcon />
      </button>
      {showList && (
        <ul id={listId} role="listbox" className="gh-results" aria-label="Search results">
          {results.length === 0 && <li className="gh-empty" role="presentation">No modules match “{query}”</li>}
          {results.map((mod, i) => (
            <li
              key={mod.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              className={i === active ? 'is-active' : ''}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(mod.route, mod.flociService);
              }}
            >
              <ServiceIcon serviceId={mod.flociService?.split('-')[0] ?? 's3'} />
              <span className="gh-res-text">
                <strong>{mod.name}</strong>
                <span>{mod.category} · {mod.screens[0]}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
