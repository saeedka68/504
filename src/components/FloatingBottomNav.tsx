import { Heart, Home, RotateCcw, UserRound } from 'lucide-react';
import { toPersianDigits } from '../utils/text';

export type BottomNavTab = 'home' | 'favorites' | 'review' | 'progress';

interface FloatingBottomNavProps {
  activeTab: BottomNavTab;
  reviewCount: number;
  onSelect: (tab: BottomNavTab) => void;
}

const ITEMS: Array<{
  key: BottomNavTab;
  label: string;
  Icon: typeof Home;
}> = [
  { key: 'home', label: 'خانه', Icon: Home },
  { key: 'favorites', label: 'علاقه‌مندی‌ها', Icon: Heart },
  { key: 'review', label: 'جعبه مرور', Icon: RotateCcw },
  { key: 'progress', label: 'پیشرفت من', Icon: UserRound },
];

export function FloatingBottomNav({
  activeTab,
  reviewCount,
  onSelect,
}: FloatingBottomNavProps) {
  return (
    <div className="pointer-events-none fixed bottom-4 left-0 right-0 z-40 flex justify-center px-3 sm:bottom-5 sm:px-6">
      <nav
        aria-label="منوی اصلی پایین"
        className="pointer-events-auto relative flex w-full max-w-md items-center justify-between rounded-[32px] border border-white/70 bg-white/96 px-2 py-1.5 shadow-[0_18px_40px_-10px_rgba(4,16,42,0.55)] backdrop-blur-xl dark:border-white/12 dark:bg-[#0f1f38]/95"
      >
        {ITEMS.map(({ key, label, Icon }) => {
          const isActive = activeTab === key;
          const isFav = key === 'favorites';
          const isReview = key === 'review';

          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(key)}
              aria-current={isActive ? 'page' : undefined}
              className="group relative flex flex-1 flex-col items-center justify-center gap-0.5 py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14b8a6]"
            >
              {/* Animated floating active circle indicator */}
              <span
                className={`relative flex h-11 w-11 items-center justify-center rounded-full transition-all duration-300 ease-out ${
                  isActive
                    ? '-translate-y-2.5 scale-110 bg-gradient-to-br from-[#f97316] to-[#fb923c] text-white shadow-[0_8px_20px_-4px_rgba(249,115,22,0.6)] ring-4 ring-white dark:ring-[#0f1f38]'
                    : 'translate-y-0 scale-100 bg-transparent text-[#f97316]/85 group-hover:bg-[#f97316]/10 group-hover:text-[#ea580c] dark:text-[#fb923c]/85'
                }`}
              >
                <Icon
                  className="h-[21px] w-[21px] transition-transform duration-200"
                  strokeWidth={isActive ? 2.4 : 2.1}
                  fill={isFav && isActive ? 'currentColor' : 'none'}
                />
                {isReview && reviewCount > 0 ? (
                  <span
                    className={`absolute -left-1 -top-1 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-extrabold text-white shadow-sm ring-2 tabular-nums ${
                      isActive
                        ? 'bg-[#0f3d7a] ring-white dark:ring-[#0f1f38]'
                        : 'bg-[#ef4444] ring-white dark:ring-[#0f1f38]'
                    }`}
                  >
                    {toPersianDigits(reviewCount)}
                  </span>
                ) : null}
              </span>

              <span
                className={`whitespace-nowrap text-[10.5px] leading-none transition-all duration-200 ${
                  isActive
                    ? '-translate-y-1 font-extrabold text-[#0f3d7a] dark:text-white'
                    : 'font-semibold text-[#64748b] dark:text-[#9eb3cc]'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
