import React from "react";

interface VoiceScriptLogoProps {
  size?: number;
  className?: string;
}

/** Crisp geometric VoiceScript emblem: studio microphone + soundwave arcs + fountain-pen nib. */
export function VoiceScriptLogo({ size = 40, className = "" }: VoiceScriptLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      width={size}
      height={size}
      fill="none"
      className={className}
      role="img"
      aria-label="VoiceScript Logo"
    >
      <defs>
        <linearGradient id="vs-logo-bg" x1="0" y1="0" x2="128" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2b4543" />
          <stop offset="100%" stopColor="#3d5b59" />
        </linearGradient>
        <linearGradient id="vs-logo-accent" x1="20" y1="36" x2="108" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f09278" />
          <stop offset="100%" stopColor="#e07a5f" />
        </linearGradient>
      </defs>

      <rect x="4" y="4" width="120" height="120" rx="28" fill="url(#vs-logo-bg)" />
      <rect
        x="7"
        y="7"
        width="114"
        height="114"
        rx="25"
        stroke="#fbf9f5"
        strokeOpacity="0.16"
        strokeWidth="1.5"
      />

      {/* Outer acoustic waves */}
      <path
        d="M24 44C17.5 52.5 17.5 64.5 24 73"
        stroke="url(#vs-logo-accent)"
        strokeWidth="4.5"
        strokeLinecap="round"
        opacity="0.58"
      />
      <path
        d="M104 44C110.5 52.5 110.5 64.5 104 73"
        stroke="url(#vs-logo-accent)"
        strokeWidth="4.5"
        strokeLinecap="round"
        opacity="0.58"
      />

      {/* Inner acoustic waves */}
      <path
        d="M34 49C30 54.5 30 62.5 34 68"
        stroke="url(#vs-logo-accent)"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M94 49C98 54.5 98 62.5 94 68"
        stroke="url(#vs-logo-accent)"
        strokeWidth="4.5"
        strokeLinecap="round"
      />

      {/* Microphone capsule */}
      <rect x="50" y="22" width="28" height="44" rx="14" fill="#fbf9f5" />
      <rect x="56.5" y="34" width="15" height="3.2" rx="1.6" fill="#3d5b59" opacity="0.28" />
      <rect x="56.5" y="41" width="15" height="3.2" rx="1.6" fill="#3d5b59" opacity="0.28" />
      <rect x="56.5" y="48" width="15" height="3.2" rx="1.6" fill="#3d5b59" opacity="0.28" />

      {/* Microphone cradle */}
      <path
        d="M41 53C41 66.8 51.3 76 64 76C76.7 76 87 66.8 87 53"
        stroke="#fbf9f5"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Fountain pen nib */}
      <path d="M56 76H72L78 90L64 108L50 90L56 76Z" fill="#fbf9f5" />
      <line x1="64" y1="90" x2="64" y2="108" stroke="#2f4b49" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="64" cy="87" r="4.8" fill="#e07a5f" />
    </svg>
  );
}
