import React, { useEffect, useRef, useState } from "react";

interface IntroSplashProps {
  onComplete: () => void;
}

const BRAND_LETTERS = "VoiceScript".split("");
const WAVE_BARS = [
  { peak: 0.55, mid: 0.4 },
  { peak: 1.05, mid: 0.7 },
  { peak: 0.72, mid: 0.48 },
  { peak: 1.32, mid: 0.85 },
  { peak: 0.92, mid: 0.6 },
  { peak: 1.48, mid: 0.96 },
  { peak: 1.08, mid: 0.74 },
  { peak: 1.36, mid: 0.88 },
  { peak: 0.76, mid: 0.52 },
  { peak: 1.12, mid: 0.72 },
  { peak: 0.6, mid: 0.42 },
];

/**
 * Cross-browser full-screen animated brand intro powered by GPU-accelerated CSS
 * keyframes so it loads instantaneously and plays smoothly on every laptop,
 * localhost server, browser engine, and mobile WebView.
 */
export function IntroSplash({ onComplete }: IntroSplashProps) {
  const [exiting, setExiting] = useState(false);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const finishOnce = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onCompleteRef.current();
  };

  useEffect(() => {
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const holdMs = reducedMotion ? 1350 : 2550;
    const exitTransitionMs = reducedMotion ? 450 : 660;

    let doneTimer: number | undefined;
    const exitTimer = window.setTimeout(() => {
      setExiting(true);
      doneTimer = window.setTimeout(finishOnce, exitTransitionMs);
    }, holdMs);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        window.clearTimeout(exitTimer);
        setExiting(true);
        if (doneTimer) window.clearTimeout(doneTimer);
        doneTimer = window.setTimeout(finishOnce, exitTransitionMs);
      }
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      window.clearTimeout(exitTimer);
      if (doneTimer) window.clearTimeout(doneTimer);
      window.removeEventListener("keydown", handleKey);
    };
  }, []);

  const handleSkip = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(finishOnce, 640);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="VoiceScript introduction animation"
      className={`vs-intro-overlay ${exiting ? "vs-intro-exiting" : ""}`}
    >
      {/* Ambient radial glow backdrop */}
      <div aria-hidden="true" className="vs-intro-glow" />

      {/* Expanding acoustic sonar rings */}
      <span aria-hidden="true" className="vs-intro-ring" style={{ animationDelay: "0.2s" }} />
      <span aria-hidden="true" className="vs-intro-ring" style={{ animationDelay: "0.62s" }} />
      <span aria-hidden="true" className="vs-intro-ring" style={{ animationDelay: "1.04s" }} />

      {/* Center Logo Choreography */}
      <div className="relative z-10 flex flex-col items-center px-6">
        <div className="vs-intro-logo-wrap">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 128 128"
            width="126"
            height="126"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="intro-vs-bg-css" x1="0" y1="0" x2="128" y2="128" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#26403e" />
                <stop offset="100%" stopColor="#3d5b59" />
              </linearGradient>
              <linearGradient id="intro-vs-accent-css" x1="20" y1="36" x2="108" y2="96" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#f4a28c" />
                <stop offset="100%" stopColor="#e07a5f" />
              </linearGradient>
            </defs>

            {/* Squircle shield */}
            <rect x="4" y="4" width="120" height="120" rx="28" fill="url(#intro-vs-bg-css)" />
            <rect
              x="7"
              y="7"
              width="114"
              height="114"
              rx="25"
              stroke="#fbf9f5"
              strokeOpacity="0.24"
              strokeWidth="1.5"
              className="vs-svg-draw-long"
            />

            {/* Inner soundwave arcs */}
            <path
              d="M34 49C30 54.5 30 62.5 34 68"
              stroke="url(#intro-vs-accent-css)"
              strokeWidth="4.5"
              strokeLinecap="round"
              className="vs-svg-draw"
              style={{ animationDelay: "0.5s" }}
            />
            <path
              d="M94 49C98 54.5 98 62.5 94 68"
              stroke="url(#intro-vs-accent-css)"
              strokeWidth="4.5"
              strokeLinecap="round"
              className="vs-svg-draw"
              style={{ animationDelay: "0.5s" }}
            />

            {/* Outer soundwave arcs */}
            <path
              d="M24 44C17.5 52.5 17.5 64.5 24 73"
              stroke="url(#intro-vs-accent-css)"
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity="0.62"
              className="vs-svg-draw"
              style={{ animationDelay: "0.68s" }}
            />
            <path
              d="M104 44C110.5 52.5 110.5 64.5 104 73"
              stroke="url(#intro-vs-accent-css)"
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity="0.62"
              className="vs-svg-draw"
              style={{ animationDelay: "0.68s" }}
            />

            {/* Microphone capsule */}
            <rect x="50" y="22" width="28" height="44" rx="14" fill="#fbf9f5" className="vs-svg-mic" />
            <g className="vs-intro-fadein" style={{ animationDelay: "0.52s" }}>
              <rect x="56.5" y="34" width="15" height="3.2" rx="1.6" fill="#3d5b59" />
              <rect x="56.5" y="41" width="15" height="3.2" rx="1.6" fill="#3d5b59" />
              <rect x="56.5" y="48" width="15" height="3.2" rx="1.6" fill="#3d5b59" />
            </g>

            {/* Cradle arc */}
            <path
              d="M41 53C41 66.8 51.3 76 64 76C76.7 76 87 66.8 87 53"
              stroke="#fbf9f5"
              strokeWidth="6"
              strokeLinecap="round"
              className="vs-svg-draw"
              style={{ animationDelay: "0.28s" }}
            />

            {/* Fountain pen nib */}
            <path d="M56 76H72L78 90L64 108L50 90L56 76Z" fill="#fbf9f5" className="vs-svg-nib" />
            <line
              x1="64"
              y1="90"
              x2="64"
              y2="108"
              stroke="#2f4b49"
              strokeWidth="2.6"
              strokeLinecap="round"
              className="vs-svg-draw"
              style={{ animationDelay: "0.66s" }}
            />
            <circle cx="64" cy="87" r="4.8" fill="#e07a5f" className="vs-svg-dot" />
          </svg>
        </div>

        {/* Staggered Wordmark Reveal */}
        <h1
          className="flex items-center justify-center font-black tracking-tight text-4xl sm:text-6xl leading-none"
          aria-label="VoiceScript"
        >
          {BRAND_LETTERS.map((char, i) => (
            <span
              key={`${char}-${i}`}
              className={`vs-intro-letter ${i >= 5 ? "text-[#f09278]" : "text-[#fbf9f5]"}`}
              style={{ animationDelay: `${0.52 + i * 0.042}s` }}
            >
              {char}
            </span>
          ))}
        </h1>

        {/* Animated equalizer ribbon */}
        <div className="mt-4 flex items-center justify-center gap-1.5 h-8" aria-hidden="true">
          {WAVE_BARS.map((bar, i) => (
            <span
              key={`bar-${i}`}
              className="vs-intro-bar"
              style={
                {
                  animationDelay: `${0.68 + i * 0.04}s`,
                  "--bar-peak": bar.peak,
                  "--bar-mid": bar.mid,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        {/* Subtitle */}
        <p className="vs-intro-tagline mt-3 text-xs sm:text-sm font-medium tracking-[0.22em] uppercase text-[#c7dcd9] text-center">
          Speak Freely · Write Effortlessly
        </p>

        {/* Progress rail */}
        <div className="mt-7 w-48 sm:w-56 h-[2px] rounded-full bg-[#fbf9f5]/15 overflow-hidden">
          <div className="vs-intro-progress" />
        </div>
      </div>

      {/* Skip control */}
      <button
        type="button"
        onClick={handleSkip}
        className="absolute bottom-6 right-6 z-20 px-4 py-2 rounded-full border border-[#fbf9f5]/30 bg-[#fbf9f5]/10 hover:bg-[#fbf9f5]/20 text-[#fbf9f5] text-xs font-semibold tracking-wide cursor-pointer transition-colors"
      >
        Skip intro
      </button>
    </div>
  );
}
