import { useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import { containsPersian } from '../utils/text';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  onSubmit?: () => void;
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'جستجوی انگلیسی یا فارسی...',
  autoFocus = false,
  onSubmit,
}: SearchInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const isLatin = value.trim().length > 0 && !containsPersian(value);

  useEffect(() => {
    if (autoFocus) {
      inputRef.current?.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit?.();
      }}
      className="relative flex w-full items-center"
      role="search"
    >
      <Search
        className="pointer-events-none absolute right-4 h-5 w-5 text-[var(--card-muted)]"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        type="text"
        value={value}
        dir={isLatin ? 'ltr' : 'rtl'}
        lang={isLatin ? 'en' : 'fa'}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label="جستجو در میان تمام لغات انگلیسی یا فارسی"
        className="surface-card h-12 w-full rounded-2xl pr-12 pl-11 text-[15px] text-[var(--card-text)] placeholder:text-[var(--card-muted)]/80 focus:border-[#2dd4bf] focus:outline-none focus:ring-2 focus:ring-[#2dd4bf]/30"
      />
      {value ? (
        <button
          type="button"
          onClick={() => {
            onChange('');
            inputRef.current?.focus();
          }}
          aria-label="پاک کردن جستجو"
          className="absolute left-1.5 flex h-9 w-9 items-center justify-center rounded-xl text-[var(--card-muted)] transition-colors hover:bg-[var(--card-subtle)] hover:text-[var(--card-text)]"
        >
          <X className="h-4 w-4" />
        </button>
      ) : null}
    </form>
  );
}
