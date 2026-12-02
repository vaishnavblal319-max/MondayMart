import React from 'react';

export const BrandLogo = ({ size = 40 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 44 44"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    style={{
      flexShrink: 0,
      filter: 'drop-shadow(0 0 10px rgba(255, 242, 0, 0.28))',
    }}
  >
    <defs>
      <linearGradient id="mmLogoBg" x1="2" y1="2" x2="42" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fff200" />
        <stop offset="100%" stopColor="#f5c400" />
      </linearGradient>
    </defs>

    {/* Squircle badge */}
    <rect x="2" y="2" width="40" height="40" rx="12" fill="url(#mmLogoBg)" />

    {/* Top subtle inner shine */}
    <rect
      x="3"
      y="3"
      width="38"
      height="38"
      rx="11"
      stroke="rgba(255, 255, 255, 0.45)"
      strokeWidth="1"
    />

    {/* Market bag handle arch */}
    <path
      d="M16 15V13C16 9.96 18.69 7.5 22 7.5C25.31 7.5 28 9.96 28 13V15"
      stroke="#09090b"
      strokeWidth="2.8"
      strokeLinecap="round"
    />

    {/* Bold geometric M monogram */}
    <path
      d="M12.5 32V18.5L22 26.5L31.5 18.5V32"
      stroke="#09090b"
      strokeWidth="3.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Live spark accent dot */}
    <circle cx="34.5" cy="9.5" r="2.6" fill="#09090b" />
  </svg>
);
