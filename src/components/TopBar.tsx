import { ArrowRight, Moon, Search, Sun } from 'lucide-react';
import appLogo from '../assets/images/vocabulary_504_logo_1798215719160.jpg';

interface TopBarProps {
  title: string;
  showBack: boolean;
  onBack: () => void;
  onGoLessons: () => void;
  onGoSearch: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export function TopBar({
  title,
  showBack,
  onBack,
  onGoLessons,
  onGoSearch,
  isDark,
  onToggleTheme,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-16 border-b border-[var(--header-border)] bg-[var(--header-bg)] backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          {showBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label="بازگشت"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/95 text-[#0f3d7a] shadow-md transition-transform duration-150 hover:scale-105 active:scale-95 dark:bg-[#162742] dark:text-[#f1f5f9]"
            >
              <ArrowRight className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onGoLessons}
              aria-label="لغات ۵۰۴"
              className="shrink-0 overflow-hidden rounded-xl shadow-md ring-1 ring-white/25 transition-transform duration-150 hover:scale-105 active:scale-95"
            >
              <img
                src={appLogo}
                alt="لوگوی لغات ۵۰۴"
                referrerPolicy="no-referrer"
                className="h-9 w-9 object-cover"
              />
            </button>
          )}

          <button
            type="button"
            onClick={onGoLessons}
            className="truncate whitespace-nowrap text-right text-lg font-extrabold tracking-tight text-[var(--header-text)] transition-opacity hover:opacity-85"
          >
            {title}
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onGoSearch}
            aria-label="جستجو"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/12 text-white transition-colors hover:bg-white/22 active:scale-95"
          >
            <Search className="h-[18px] w-[18px]" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'حالت روشن' : 'حالت تاریک'}
            className="flex h-10 items-center gap-2 whitespace-nowrap rounded-full border border-white/20 bg-white/12 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-white/22 active:scale-95"
          >
            {isDark ? (
              <>
                <Sun className="h-4 w-4 text-[#fdba74]" />
                <span className="hidden sm:inline">روشن</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-[#99f6e4]" />
                <span className="hidden sm:inline">تاریک</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
