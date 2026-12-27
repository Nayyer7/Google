import type { BadgeStyleId } from '../types/satr';

interface VerifiedBadgeProps {
  style: BadgeStyleId;
  size?: number;
  className?: string;
}

export function VerifiedBadge({ style, size = 16, className = '' }: VerifiedBadgeProps) {
  if (style === 'none') return null;

  const fill =
    style === 'cobalt' ? '#1D4ED8' : style === 'gold' ? '#B45309' : '#141518';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-label="حساب موثّق"
      className={`shrink-0 ${className}`}
    >
      <path
        d="M12 2L14.85 3.65L18.14 3.55L19.65 6.48L22.35 8.41L21.92 11.68L22.88 14.83L20.49 17.11L19.44 20.23L16.18 20.75L13.5 22.65L10.5 21.18L7.23 21.65L5.42 18.88L2.5 17.24L2.58 13.95L1.32 10.92L3.46 8.41L4.23 5.21L7.43 4.38L9.92 2.22L12 2Z"
        fill={fill}
      />
      <path
        d="M8.5 12.2L10.8 14.5L15.8 9.5"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
