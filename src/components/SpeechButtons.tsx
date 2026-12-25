import { useEffect, useRef, useState } from 'react';
import { Gauge, Volume2 } from 'lucide-react';
import { canSpeak, speakEnglishText, type SpeechSpeed } from '../utils/text';

interface SpeechPairButtonsProps {
  text: string;
  label?: string;
  size?: 'sm' | 'md';
  iconOnly?: boolean;
  className?: string;
}

export function SpeechPairButtons({
  text,
  label,
  size = 'md',
  iconOnly = false,
  className = '',
}: SpeechPairButtonsProps) {
  const [activeSpeed, setActiveSpeed] = useState<SpeechSpeed | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  if (!canSpeak() || !text.trim()) return null;

  const targetLabel = label ? ` ${label}` : '';

  const triggerSpeak = (event: React.MouseEvent, speed: SpeechSpeed) => {
    event.stopPropagation();
    speakEnglishText(text, speed);
    setActiveSpeed(speed);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setActiveSpeed(null);
      timerRef.current = null;
    }, speed === 'slow' ? 1400 : 950);
  };

  if (iconOnly) {
    const dim = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
    const iconDim = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
    return (
      <div className={`inline-flex shrink-0 items-center gap-0.5 ${className}`}>
        <button
          type="button"
          onClick={(event) => triggerSpeak(event, 'normal')}
          aria-label={`تلفظ عادی${targetLabel}`}
          title="تلفظ عادی"
          className={`flex ${dim} items-center justify-center rounded-full transition-colors ${
            activeSpeed === 'normal'
              ? 'bg-[var(--accent-blue)] text-white'
              : 'text-[var(--card-muted)] hover:bg-[var(--card-subtle)] hover:text-[var(--accent-blue)]'
          }`}
        >
          <Volume2 className={iconDim} />
        </button>
        <button
          type="button"
          onClick={(event) => triggerSpeak(event, 'slow')}
          aria-label={`تلفظ آهسته${targetLabel}`}
          title="تلفظ آهسته"
          className={`flex ${dim} items-center justify-center rounded-full transition-colors ${
            activeSpeed === 'slow'
              ? 'bg-[#0d9488] text-white'
              : 'text-[var(--card-muted)] hover:bg-[var(--card-subtle)] hover:text-[#0d9488] dark:hover:text-[#5eead4]'
          }`}
        >
          <Gauge className={iconDim} />
        </button>
      </div>
    );
  }

  const padClass =
    size === 'sm'
      ? 'min-h-[34px] px-2.5 text-[11px] gap-1'
      : 'min-h-[38px] px-3.5 text-xs gap-1.5';
  const iconClass = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';

  return (
    <div className={`inline-flex shrink-0 items-center gap-1.5 ${className}`}>
      <button
        type="button"
        onClick={(event) => triggerSpeak(event, 'normal')}
        aria-label={`تلفظ عادی${targetLabel}`}
        className={`inline-flex items-center rounded-full font-bold transition-all active:scale-95 ${padClass} ${
          activeSpeed === 'normal'
            ? 'bg-[var(--accent-blue)] text-white shadow-sm'
            : 'bg-[var(--accent-blue)]/12 text-[var(--accent-blue)] hover:bg-[var(--accent-blue)]/20'
        }`}
      >
        <Volume2 className={iconClass} />
        <span>عادی</span>
      </button>
      <button
        type="button"
        onClick={(event) => triggerSpeak(event, 'slow')}
        aria-label={`تلفظ آهسته${targetLabel}`}
        className={`inline-flex items-center rounded-full font-bold transition-all active:scale-95 ${padClass} ${
          activeSpeed === 'slow'
            ? 'bg-[#0d9488] text-white shadow-sm'
            : 'bg-[#14b8a6]/14 text-[#0f766e] hover:bg-[#14b8a6]/24 dark:text-[#5eead4]'
        }`}
      >
        <Gauge className={iconClass} />
        <span>آهسته</span>
      </button>
    </div>
  );
}
