import { DEFAULT_REGION } from '../data/regions';

/** Carry ?region= through console navigation. */
export function withRegion(path: string, region = DEFAULT_REGION): string {
  const [pathname, search = ''] = path.split('?');
  const params = new URLSearchParams(search);
  params.set('region', region);
  return `${pathname}?${params.toString()}`;
}

export function regionFromSearch(search: string, fallback = DEFAULT_REGION): string {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  return params.get('region') || fallback;
}
