export interface Region {
  code: string;
  name: string;
}

export interface RegionGroup {
  geography: string;
  regions: Region[];
}

export const DEFAULT_REGION = 'ap-south-1';

export const REGION_GROUPS: RegionGroup[] = [
  {
    geography: 'United States',
    regions: [
      { code: 'us-east-1', name: 'N. Virginia' },
      { code: 'us-east-2', name: 'Ohio' },
      { code: 'us-west-1', name: 'N. California' },
      { code: 'us-west-2', name: 'Oregon' },
    ],
  },
  {
    geography: 'Asia Pacific',
    regions: [
      { code: 'ap-south-1', name: 'Mumbai' },
      { code: 'ap-south-2', name: 'Hyderabad' },
      { code: 'ap-southeast-1', name: 'Singapore' },
      { code: 'ap-southeast-2', name: 'Sydney' },
      { code: 'ap-northeast-1', name: 'Tokyo' },
      { code: 'ap-northeast-2', name: 'Seoul' },
    ],
  },
  {
    geography: 'Europe',
    regions: [
      { code: 'eu-central-1', name: 'Frankfurt' },
      { code: 'eu-west-1', name: 'Ireland' },
      { code: 'eu-west-2', name: 'London' },
      { code: 'eu-west-3', name: 'Paris' },
      { code: 'eu-north-1', name: 'Stockholm' },
    ],
  },
  {
    geography: 'Other',
    regions: [
      { code: 'ca-central-1', name: 'Canada (Central)' },
      { code: 'sa-east-1', name: 'São Paulo' },
      { code: 'me-south-1', name: 'Bahrain' },
      { code: 'af-south-1', name: 'Cape Town' },
    ],
  },
];

const ALL = REGION_GROUPS.flatMap((g) => g.regions.map((r) => ({ ...r, geography: g.geography })));

export function findRegion(code: string) {
  return ALL.find((r) => r.code === code) ?? ALL.find((r) => r.code === DEFAULT_REGION)!;
}

/** "Asia Pacific (Mumbai)" style label used in the global header. */
export function regionHeaderLabel(code: string) {
  const r = findRegion(code);
  return `${r.geography === 'Other' ? '' : r.geography + ' '}(${r.name})`.trim();
}

/** Services whose resources are not tied to a Region. */
export const GLOBAL_SERVICES = new Set(['iam', 'billing', 'costexplorer', 'route53', 'cloudfront', 'organizations', 'globalview']);
