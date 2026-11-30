import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchServices } from '../data/services';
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
  const { markVisited } = usePrefs();

  const results = useMemo(() => searchServices(query), [query]);

  // Alt+S focuses search from anywhere.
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

  const choose = (id: string) => {
    markVisited(id);
    navigate(`/service/${id}`);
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
      choose(results[active].id);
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
          {results.length === 0 && <li className="gh-empty" role="presentation">No services match “{query}”</li>}
          {results.map((svc, i) => (
            <li
              key={svc.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              className={i === active ? 'is-active' : ''}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(svc.id);
              }}
            >
              <ServiceIcon serviceId={svc.id} />
              <span className="gh-res-text">
                <strong>{svc.name}</strong>
                <span>{svc.description}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
