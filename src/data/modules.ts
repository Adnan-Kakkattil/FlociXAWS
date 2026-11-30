export {
  CATEGORIES,
  EXPECTED_CATEGORY_COUNT,
  EXPECTED_MODULE_COUNT,
  MODULES,
  MODULE_BY_ROUTE,
  modulesForCategory,
  type ModuleCategory,
  type ModuleEntry,
} from './modules.generated';

import { MODULES, type ModuleEntry } from './modules.generated';

/** Resolve a module by console pathname (query stripped). */
export function findModuleByPath(pathname: string): ModuleEntry | undefined {
  const clean = pathname.replace(/\/$/, '') || '/console/home';
  const exact = MODULES.find((m) => m.route.split('?')[0] === clean);
  if (exact) return exact;
  // Prefer the longest matching prefix so nested screens stay in the parent workspace.
  return MODULES
    .filter((m) => clean.startsWith(m.route.split('?')[0] + '/') || clean === m.route.split('?')[0])
    .sort((a, b) => b.route.length - a.route.length)[0];
}

export function searchModules(query: string, limit = 12): ModuleEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const scored: { m: ModuleEntry; score: number }[] = [];
  for (const m of MODULES) {
    const name = m.name.toLowerCase();
    let score = 0;
    if (name === q) score = 100;
    else if (name.startsWith(q)) score = 80;
    else if (m.aliases.some((a) => a.toLowerCase().startsWith(q))) score = 70;
    else if (name.includes(q)) score = 50;
    else if (m.aliases.some((a) => a.toLowerCase().includes(q))) score = 40;
    else if (m.screens.some((s) => s.toLowerCase().includes(q))) score = 20;
    else if (m.category.toLowerCase().includes(q)) score = 10;
    if (score) scored.push({ m, score });
  }
  scored.sort((a, b) => b.score - a.score || a.m.name.localeCompare(b.m.name));
  return scored.slice(0, limit).map((x) => x.m);
}

/** Workspace id used for side-nav grouping (parent service or self). */
export function workspaceKey(m: ModuleEntry): string {
  const base = m.route.split('?')[0];
  if (m.parent) return m.parent;
  const parts = base.replace(/^\/console\//, '').split('/');
  return parts[0];
}
