export function NetworkBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden opacity-55 [data-theme=light]:opacity-25"
    >
      <svg
        className="h-full w-full"
        viewBox="0 0 1440 820"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="tp-route-blue" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#00D4FF" stopOpacity="0" />
            <stop offset="50%" stopColor="#00D4FF" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="tp-route-purple" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0" />
            <stop offset="50%" stopColor="#8B5CF6" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#00D4FF" stopOpacity="0" />
          </linearGradient>
          <filter id="tp-glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Subtle network connection curves representing LLM routing paths */}
        <path
          d="M -60 210 C 260 120, 480 280, 790 165 C 1050 65, 1260 220, 1500 130"
          stroke="url(#tp-route-blue)"
          strokeWidth="1.5"
          filter="url(#tp-glow)"
        />
        <path
          d="M -40 420 C 310 310, 560 470, 880 330 C 1130 220, 1310 350, 1510 270"
          stroke="url(#tp-route-purple)"
          strokeWidth="1.3"
          filter="url(#tp-glow)"
        />
        <path
          d="M 120 740 C 420 560, 740 620, 1080 470 C 1250 395, 1380 460, 1490 420"
          stroke="url(#tp-route-blue)"
          strokeWidth="1.1"
          opacity="0.7"
        />

        {/* Glowing routing nodes */}
        <circle cx="320" cy="182" r="3.5" fill="#00D4FF" filter="url(#tp-glow)" />
        <circle cx="790" cy="165" r="4.5" fill="#8B5CF6" filter="url(#tp-glow)" />
        <circle cx="1140" cy="145" r="3.5" fill="#00D4FF" filter="url(#tp-glow)" />
        <circle cx="520" cy="390" r="3.5" fill="#8B5CF6" filter="url(#tp-glow)" />
        <circle cx="880" cy="330" r="4" fill="#00D4FF" filter="url(#tp-glow)" />
        <circle cx="1080" cy="470" r="3.5" fill="#8B5CF6" filter="url(#tp-glow)" />
      </svg>
    </div>
  );
}
