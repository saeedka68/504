import { toPersianDigits } from '../utils/text';

interface ProgressRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  trackColor?: string;
  progressColor?: string;
  textClassName?: string;
}

export function ProgressRing({
  percent,
  size = 64,
  strokeWidth = 5,
  label,
  trackColor = 'rgba(255, 255, 255, 0.24)',
  progressColor = '#2dd4bf',
  textClassName = 'text-white',
}: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={label ?? `${clamped}%`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={progressColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <span
        dir="ltr"
        className={`absolute text-center font-bold leading-none tabular-nums ${textClassName}`}
        style={{ fontSize: size >= 64 ? '0.88rem' : size >= 46 ? '0.72rem' : '0.62rem' }}
      >
        {toPersianDigits(clamped)}%
      </span>
    </div>
  );
}
