const FALLING_DROPS = [
  { left: "6%", height: 95, duration: "6.5s", delay: "-1.2s", opacity: 0.55, width: 1.5 },
  { left: "13%", height: 140, duration: "8.2s", delay: "-4.1s", opacity: 0.75, width: 2 },
  { left: "21%", height: 80, duration: "5.8s", delay: "-2.7s", opacity: 0.45, width: 1 },
  { left: "29%", height: 165, duration: "9.4s", delay: "-6.0s", opacity: 0.85, width: 2 },
  { left: "37%", height: 110, duration: "7.1s", delay: "-0.8s", opacity: 0.55, width: 1.5 },
  { left: "46%", height: 130, duration: "6.9s", delay: "-3.5s", opacity: 0.65, width: 1.5 },
  { left: "54%", height: 175, duration: "8.8s", delay: "-5.2s", opacity: 0.85, width: 2 },
  { left: "62%", height: 95, duration: "6.1s", delay: "-1.9s", opacity: 0.5, width: 1 },
  { left: "71%", height: 150, duration: "7.9s", delay: "-4.6s", opacity: 0.8, width: 2 },
  { left: "79%", height: 105, duration: "6.4s", delay: "-2.1s", opacity: 0.55, width: 1.5 },
  { left: "87%", height: 155, duration: "9.0s", delay: "-6.8s", opacity: 0.75, width: 2 },
  { left: "94%", height: 90, duration: "5.9s", delay: "-0.5s", opacity: 0.45, width: 1 },
];

export function NetworkBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden opacity-80 [data-theme=light]:opacity-25"
    >
      {/* 3D Perspective Floor Grid receding into horizon */}
      <div className="absolute inset-x-0 top-[24%] h-[85vh] overflow-hidden [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,#000_25%,transparent_80%)]">
        <div className="tp-3d-grid h-full w-full" />
      </div>

      {/* 3D Falling Gold Light Drops */}
      {FALLING_DROPS.map((drop, idx) => (
        <div
          key={idx}
          className="tp-gold-drop absolute top-0 rounded-full"
          style={{
            left: drop.left,
            width: `${drop.width}px`,
            height: `${drop.height}px`,
            animationDuration: drop.duration,
            animationDelay: drop.delay,
            opacity: drop.opacity,
            background:
              "linear-gradient(to bottom, rgba(214,168,75,0) 0%, rgba(214,168,75,0.45) 65%, #F6DC94 100%)",
            boxShadow: "0 6px 14px rgba(214, 168, 75, 0.55)",
          }}
        >
          <span
            className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-full bg-[#F8E2A6]"
            style={{
              width: `${drop.width + 2.5}px`,
              height: `${drop.width + 2.5}px`,
              boxShadow: "0 0 10px 2px rgba(214, 168, 75, 0.85)",
            }}
          />
        </div>
      ))}

      {/* Subtle Gold Neural Routing Arcs */}
      <svg
        className="h-full w-full"
        viewBox="0 0 1440 820"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="tp-gold-arc-1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D6A84B" stopOpacity="0" />
            <stop offset="50%" stopColor="#D6A84B" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#F3D078" stopOpacity="0" />
          </linearGradient>
          <filter id="tp-gold-glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <path
          d="M -60 220 C 260 130, 480 280, 790 170 C 1050 75, 1260 220, 1500 140"
          stroke="url(#tp-gold-arc-1)"
          strokeWidth="1.3"
          filter="url(#tp-gold-glow)"
        />
        <path
          d="M -40 460 C 310 340, 560 490, 880 355 C 1130 245, 1310 375, 1510 295"
          stroke="url(#tp-gold-arc-1)"
          strokeWidth="1.1"
          opacity="0.7"
        />

        <circle cx="320" cy="188" r="3.5" fill="#D6A84B" filter="url(#tp-gold-glow)" />
        <circle cx="790" cy="170" r="4.5" fill="#F3D078" filter="url(#tp-gold-glow)" />
        <circle cx="1140" cy="152" r="3.5" fill="#D6A84B" filter="url(#tp-gold-glow)" />
        <circle cx="880" cy="355" r="4" fill="#F3D078" filter="url(#tp-gold-glow)" />
      </svg>
    </div>
  );
}
