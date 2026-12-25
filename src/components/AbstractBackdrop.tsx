export function AbstractBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Subtle deep-blue radial luminosity */}
      <div
        className="absolute inset-0 opacity-90 dark:opacity-100"
        style={{
          background:
            'radial-gradient(ellipse 90% 60% at 15% 10%, rgba(20, 184, 166, 0.28) 0%, rgba(20, 184, 166, 0) 60%), radial-gradient(ellipse 75% 55% at 92% 85%, rgba(249, 115, 22, 0.24) 0%, rgba(249, 115, 22, 0) 62%), radial-gradient(ellipse 70% 50% at 88% 12%, rgba(56, 189, 248, 0.22) 0%, rgba(56, 189, 248, 0) 58%)',
        }}
      />

      {/* Original organic abstract shapes in turquoise and orange */}
      <svg
        viewBox="0 0 1200 1000"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full opacity-90 dark:opacity-55"
      >
        <defs>
          <linearGradient id="turqBlobA" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0.12" />
          </linearGradient>
          <linearGradient id="turqBlobB" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.08" />
          </linearGradient>
          <linearGradient id="orangeArc" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fb923c" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#f97316" stopOpacity="0.16" />
          </linearGradient>
          <pattern
            id="fineLines"
            width="14"
            height="14"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(32)"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="14"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1.5"
            />
          </pattern>
        </defs>

        {/* Top-left sweeping turquoise wave */}
        <path
          d="M-80,140 C120,40 310,210 470,130 C610,60 660,-40 760,-60 L-80,-60 Z"
          fill="url(#turqBlobA)"
        />

        {/* Delicate diagonal line accent arc */}
        <circle cx="290" cy="180" r="145" fill="url(#fineLines)" />
        <circle cx="980" cy="760" r="175" fill="url(#fineLines)" />

        {/* Soft orange top-right abstract shape */}
        <path
          d="M1040,-40 C1120,60 1240,90 1260,250 C1160,310 1050,240 990,150 C940,75 960,10 1040,-40 Z"
          fill="url(#orangeArc)"
        />

        {/* Floating soft orbs */}
        <circle cx="145" cy="430" r="68" fill="#2dd4bf" fillOpacity="0.14" />
        <circle cx="1070" cy="420" r="46" fill="#38bdf8" fillOpacity="0.18" />
        <circle cx="885" cy="210" r="24" fill="#fb923c" fillOpacity="0.34" />

        {/* Bottom-right turquoise curve */}
        <path
          d="M640,1040 C780,820 960,860 1120,690 C1200,610 1260,650 1260,1040 Z"
          fill="url(#turqBlobB)"
        />

        {/* Bottom-left warm orange organic accent */}
        <path
          d="M-60,720 C90,690 190,780 180,910 C170,990 80,1040 -60,1040 Z"
          fill="url(#orangeArc)"
        />
      </svg>
    </div>
  );
}
