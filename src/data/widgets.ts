export type WidgetId =
  | 'recently-visited' | 'get-started' | 'health' | 'cost' | 'solutions'
  | 'explore' | 'security' | 'announcements' | 'blog' | 'advisor';

export interface WidgetDef {
  id: WidgetId;
  title: string;
  description: string;
  defaultColumnSpan: number;
  defaultRowSpan: number;
  minColumnSpan: number;
  minRowSpan: number;
}

/** Order here is the initial reading order. */
export const WIDGETS: WidgetDef[] = [
  { id: 'recently-visited', title: 'Recently visited', description: 'Services you opened most recently.', defaultColumnSpan: 2, defaultRowSpan: 5, minColumnSpan: 1, minRowSpan: 3 },
  { id: 'get-started', title: 'Get started', description: 'Shortcuts into the local learning flow.', defaultColumnSpan: 2, defaultRowSpan: 5, minColumnSpan: 1, minRowSpan: 3 },
  { id: 'health', title: 'AWS Health', description: 'Open issues and scheduled changes.', defaultColumnSpan: 1, defaultRowSpan: 4, minColumnSpan: 1, minRowSpan: 3 },
  { id: 'cost', title: 'Cost and usage', description: 'Month-to-date cost and forecast.', defaultColumnSpan: 1, defaultRowSpan: 4, minColumnSpan: 1, minRowSpan: 3 },
  { id: 'solutions', title: 'Solutions', description: 'Ready-made solution guides.', defaultColumnSpan: 2, defaultRowSpan: 4, minColumnSpan: 1, minRowSpan: 3 },
  { id: 'explore', title: 'Explore AWS', description: 'Learning resources and tutorials.', defaultColumnSpan: 2, defaultRowSpan: 4, minColumnSpan: 1, minRowSpan: 3 },
  { id: 'security', title: 'Security', description: 'Security findings across your account.', defaultColumnSpan: 1, defaultRowSpan: 4, minColumnSpan: 1, minRowSpan: 3 },
  { id: 'announcements', title: 'Latest announcements', description: 'What\'s new in AWS.', defaultColumnSpan: 1, defaultRowSpan: 4, minColumnSpan: 1, minRowSpan: 3 },
  { id: 'blog', title: 'Recent AWS blog posts', description: 'Posts from the AWS blogs.', defaultColumnSpan: 1, defaultRowSpan: 4, minColumnSpan: 1, minRowSpan: 3 },
  { id: 'advisor', title: 'Trusted Advisor', description: 'Checks for cost, performance and security.', defaultColumnSpan: 1, defaultRowSpan: 4, minColumnSpan: 1, minRowSpan: 3 },
];

export const WIDGET_BY_ID = Object.fromEntries(WIDGETS.map((w) => [w.id, w])) as Record<WidgetId, WidgetDef>;

export interface LayoutItem {
  id: WidgetId;
  columnSpan: number;
  rowSpan: number;
  columnOffset?: Record<number, number>;
}

export const DEFAULT_LAYOUT: LayoutItem[] = WIDGETS.map((w) => ({
  id: w.id,
  columnSpan: w.defaultColumnSpan,
  rowSpan: w.defaultRowSpan,
}));
