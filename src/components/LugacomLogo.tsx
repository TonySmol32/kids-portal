"use client";

interface LugacomLogoProps {
  className?: string;
}

/**
 * Brand arrow-swoosh mark mirroring the green & blue emblem on the mascot raccoon's hoodie.
 */
export function LugacomLogo({ className = "w-10 h-10" }: LugacomLogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="18" fill="#0F1D40" />
      <path
        d="M13 17.5C29 19.5 43.5 23.2 50 26.8C53.6 28.8 53.7 33.4 50 35.5C43.2 39.4 31.8 42.1 21 43.2L35.2 31.8L13 17.5Z"
        fill="#00C853"
      />
      <path
        d="M44.5 28.8C31.5 30.8 19.8 34 14 37.3C10.5 39.2 10.6 43.4 14.2 45.2C22 49.1 34 52 46.5 54L28.5 41.2L44.5 28.8Z"
        fill="#1E7BFF"
      />
    </svg>
  );
}
