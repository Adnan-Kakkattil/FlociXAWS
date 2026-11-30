import { iconFor } from '../data/iconManifest';

interface Props {
  serviceId: string;
  size?: number;
  /** Decorative when the service name is rendered right beside the icon. */
  decorative?: boolean;
  title?: string;
}

export function ServiceIcon({ serviceId, size = 24, decorative = true, title }: Props) {
  const icon = iconFor(serviceId);
  const fontSize = icon.label.length > 2 ? 9 : 11;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : title ?? icon.label}
      focusable="false"
      data-icon-source={icon.source}
      style={{ flex: 'none', borderRadius: 3 }}
    >
      <rect width="24" height="24" rx="3" fill={icon.color} />
      <text
        x="12"
        y="12"
        textAnchor="middle"
        dominantBaseline="central"
        fill="#fff"
        fontFamily="Arial, sans-serif"
        fontWeight="700"
        fontSize={fontSize}
      >
        {icon.label}
      </text>
    </svg>
  );
}
