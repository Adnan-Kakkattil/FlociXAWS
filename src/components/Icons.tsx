import type { ReactNode, SVGProps } from 'react';

/** One consistent monochrome utility icon set: 16px grid, 1.5px stroke, currentColor. */
function Base({ children, size = 16, ...rest }: SVGProps<SVGSVGElement> & { size?: number; children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

type P = { size?: number; filled?: boolean };

export const GridIcon = (p: P) => (
  <Base {...p}>
    {[2, 6.5, 11].flatMap((x) => [2, 6.5, 11].map((y) => <rect key={`${x}${y}`} x={x} y={y} width="3" height="3" rx=".5" />))}
  </Base>
);
export const SearchIcon = (p: P) => (
  <Base {...p}><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3.5 3.5" /></Base>
);
export const TerminalIcon = (p: P) => (
  <Base {...p}><rect x="1.5" y="2.5" width="13" height="11" rx="1.5" /><path d="m4.5 6 2 2-2 2M8.5 10h3" /></Base>
);
export const BellIcon = (p: P) => (
  <Base {...p}><path d="M3.5 11.5V7a4.5 4.5 0 0 1 9 0v4.5l1 1h-11zM6.5 14h3" /></Base>
);
export const HelpIcon = (p: P) => (
  <Base {...p}><circle cx="8" cy="8" r="6.25" /><path d="M6.2 6.3A1.9 1.9 0 0 1 8 5c1 0 1.9.7 1.9 1.7 0 1.3-1.9 1.4-1.9 2.8M8 11.3v.2" /></Base>
);
export const GearIcon = (p: P) => (
  <Base {...p}>
    <circle cx="8" cy="8" r="2.2" />
    <path d="M8 1.5v1.8M8 12.7v1.8M1.5 8h1.8M12.7 8h1.8M3.4 3.4l1.3 1.3M11.3 11.3l1.3 1.3M12.6 3.4l-1.3 1.3M4.7 11.3l-1.3 1.3" />
  </Base>
);
export const StarIcon = ({ filled, ...p }: P) => (
  <Base {...p} fill={filled ? 'currentColor' : 'none'}>
    <path d="m8 1.8 1.9 4 4.4.5-3.3 3 .9 4.3L8 11.4l-3.9 2.2.9-4.3-3.3-3 4.4-.5z" />
  </Base>
);
export const EllipsisIcon = (p: P) => (
  <Base {...p} fill="currentColor" stroke="none">
    <circle cx="3" cy="8" r="1.3" /><circle cx="8" cy="8" r="1.3" /><circle cx="13" cy="8" r="1.3" />
  </Base>
);
export const MenuIcon = (p: P) => <Base {...p}><path d="M2 4h12M2 8h12M2 12h12" /></Base>;
export const CloseIcon = (p: P) => <Base {...p}><path d="m3.5 3.5 9 9m0-9-9 9" /></Base>;
export const CaretIcon = (p: P) => (
  <Base {...p} fill="currentColor" stroke="none"><path d="m4 6 4 4.5L12 6z" /></Base>
);
export const CopyIcon = (p: P) => (
  <Base {...p}><rect x="5.5" y="5.5" width="8" height="8" rx="1" /><path d="M10.5 3.5v-1h-8v8h1" /></Base>
);
export const SparkleIcon = (p: P) => (
  <Base {...p}><path d="M8 1.5 9.5 6.5 14.5 8 9.5 9.5 8 14.5 6.5 9.5 1.5 8 6.5 6.5z" /></Base>
);
export const GripIcon = (p: P) => (
  <Base {...p} fill="currentColor" stroke="none">
    {[5, 11].flatMap((x) => [3, 8, 13].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.1" />))}
  </Base>
);
export const CheckIcon = (p: P) => <Base {...p}><path d="m3 8.5 3.2 3L13 4.5" /></Base>;

/**
 * Placeholder wordmark. The real AWS SVG is not bundled; swap this component's
 * body for the supplied asset (keep the viewBox and the "Console Home" name).
 */
export function AwsWordmark({ height = 22 }: { height?: number }) {
  return (
    <svg height={height} viewBox="0 0 60 34" role="img" aria-label="AWS" focusable="false">
      <text x="1" y="21" fill="#fff" fontFamily="Arial, sans-serif" fontWeight="700" fontSize="24" letterSpacing="-0.5">aws</text>
      <path d="M6 27c9 4.5 22 4.5 33 .5" stroke="#FF9900" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="m36.5 24.5 4 2.8-4.7 1.7" stroke="#FF9900" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
