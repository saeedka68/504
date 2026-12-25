import { ArrowRight, ExternalLink, Send } from 'lucide-react';
import appLogo from '../assets/images/vocabulary_504_logo_1798215719160.jpg';
import { toPersianDigits } from '../utils/text';

interface AboutViewProps {
  onBack: () => void;
}

export function AboutView({ onBack }: AboutViewProps) {
  return (
    <div className="animate-view-enter mx-auto w-full max-w-xl px-4 pb-32 pt-6 sm:px-6 sm:pb-32 sm:pt-8">
      <div className="mb-6 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="بازگشت"
          className="hidden h-10 w-10 items-center justify-center rounded-full bg-white text-[#0f3d7a] shadow-md transition-transform hover:scale-105 active:scale-95 sm:flex dark:bg-[#162844] dark:text-white"
        >
          <ArrowRight className="h-5 w-5" />
        </button>
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          درباره نرم‌افزار
        </h1>
      </div>

      <section className="surface-card rounded-[32px] p-7 text-center sm:p-10">
        <img
          src={appLogo}
          alt="لوگوی لغات ۵۰۴"
          referrerPolicy="no-referrer"
          className="mx-auto h-22 w-22 rounded-[24px] object-cover shadow-xl shadow-blue-950/25 ring-1 ring-black/5 dark:ring-white/15"
        />

        <h2 className="mt-5 text-2xl font-extrabold text-[var(--card-text)]">
          لغات ۵۰۴
        </h2>
        <p dir="ltr" lang="en" className="mt-0.5 text-sm font-semibold text-[var(--card-muted)]">
          Vocabulary 504
        </p>
        <p className="mt-2 text-xs font-bold text-[var(--accent-blue)] tabular-nums">
          نسخه {toPersianDigits('1.0.0')}
        </p>

        <div className="my-7 border-t border-[var(--card-divider)]" />

        {/* Exact required Persian attribution with LTR English name and Telegram handle */}
        <div className="space-y-4 text-center">
          <p className="text-base font-bold leading-relaxed text-[var(--card-text)]">
            تهیه شده توسط{' '}
            <span dir="ltr" lang="en" className="inline-block font-extrabold">
              saeed karimi
            </span>
          </p>

          <p className="flex flex-wrap items-center justify-center gap-2 text-base font-bold text-[var(--card-text)]">
            <span>تلگرام:</span>
            <a
              href="https://t.me/saeed_ka68"
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              lang="en"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0ea5e9]/12 px-4 py-1.5 font-extrabold text-[#0284c7] transition-colors hover:bg-[#0ea5e9]/22 dark:text-[#38bdf8]"
            >
              <Send className="h-4 w-4" />
              <span>@saeed_ka68</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-75" />
            </a>
          </p>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="cta-primary-quiz mt-9 inline-flex min-h-[48px] w-full max-w-xs items-center justify-center rounded-full px-6 text-sm font-extrabold text-white"
        >
          بازگشت
        </button>
      </section>
    </div>
  );
}
