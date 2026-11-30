import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { applyMode, Mode } from '@cloudscape-design/global-styles';
import { DEFAULT_REGION } from '../data/regions';
import { useStored } from './storage';

export type VisualMode = 'browser' | 'light' | 'dark';

export const DEFAULT_RECENT = [
  'servicequotas', 'ec2', 'billing', 'usernotifications', 'resourceexplorer', 'cloudwatch',
  'iam', 'vpc', 'globalview', 'apprunner', 'activate',
];

interface Prefs {
  region: string;
  setRegion: (r: string) => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  recent: string[];
  markVisited: (id: string) => void;
  visualMode: VisualMode;
  setVisualMode: (m: VisualMode) => void;
  language: string;
  setLanguage: (l: string) => void;
  bannerDismissed: boolean;
  dismissBanner: () => void;
}

const Ctx = createContext<Prefs | null>(null);

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [region, setRegion] = useStored('region', DEFAULT_REGION);
  const [favorites, setFavorites] = useStored<string[]>('favorites', []);
  const [recent, setRecent] = useStored<string[]>('recent', DEFAULT_RECENT);
  const [visualMode, setVisualMode] = useStored<VisualMode>('visualMode', 'light');
  const [language, setLanguage] = useStored('language', 'en');
  const [bannerDismissed, setBanner] = useStored('bannerDismissed', false);

  useEffect(() => {
    const dark =
      visualMode === 'dark' ||
      (visualMode === 'browser' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    applyMode(dark ? Mode.Dark : Mode.Light);
  }, [visualMode]);

  const toggleFavorite = useCallback(
    (id: string) => setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id])),
    [setFavorites],
  );
  const markVisited = useCallback(
    (id: string) => setRecent((r) => [id, ...r.filter((x) => x !== id)].slice(0, 20)),
    [setRecent],
  );
  const dismissBanner = useCallback(() => setBanner(true), [setBanner]);

  const value = useMemo(
    () => ({
      region, setRegion, favorites, toggleFavorite, recent, markVisited,
      visualMode, setVisualMode, language, setLanguage, bannerDismissed, dismissBanner,
    }),
    [region, setRegion, favorites, toggleFavorite, recent, markVisited, visualMode, setVisualMode,
      language, setLanguage, bannerDismissed, dismissBanner],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePrefs() {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePrefs must be used inside PrefsProvider');
  return v;
}
