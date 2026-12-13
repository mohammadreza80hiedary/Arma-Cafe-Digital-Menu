import React from 'react';
import {
  Coffee,
  CupSoda,
  CakeSlice,
  Leaf,
  Milk,
  UtensilsCrossed,
} from 'lucide-react';

export function LachakToranjCorner({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 140 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M8 8 H128 M8 8 V128"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeOpacity="0.5"
        strokeLinecap="round"
      />
      <path
        d="M16 16 H90 C62 19 37 38 24 70 C19 83 16 97 16 110 V16 Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeOpacity="0.82"
      />
      {/* Boteh Jegheh core */}
      <path
        d="M29 29 C40 23 52 27 50 38 C48 47 64 51 62 68 C60 84 44 92 31 87 C18 81 14 64 20 50 C25 39 24 32 29 29 Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M34 38 C40 36 45 39 43 46 C50 50 54 58 52 67 C50 77 41 81 33 78 C26 75 24 65 27 55 C30 47 29 40 34 38 Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeDasharray="3 2.2"
        strokeOpacity="0.85"
      />
      {/* Almond bud */}
      <path
        d="M39 53 C44 56 46 63 44 68 C42 73 36 75 33 71 C30 68 30 61 34 56 C35 54 37 53 39 53 Z"
        fill="currentColor"
        fillOpacity="0.32"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <circle cx="38" cy="63" r="2.6" fill="currentColor" />
      {/* Eslimi tendrils */}
      <path
        d="M56 26 C72 21 90 26 105 16 C96 30 82 37 68 35"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeOpacity="0.9"
      />
      <path
        d="M26 56 C21 72 26 90 16 105 C30 96 37 82 35 68"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeOpacity="0.9"
      />
      {/* Shamsa star */}
      <path
        d="M84 48 L87.5 55 L95 58.5 L87.5 62 L84 69 L80.5 62 L73 58.5 L80.5 55 Z"
        fill="currentColor"
        fillOpacity="0.72"
      />
      <circle cx="72" cy="25" r="2.3" fill="currentColor" />
      <circle cx="25" cy="72" r="2.3" fill="currentColor" />
      <circle cx="114" cy="14" r="2.6" fill="currentColor" fillOpacity="0.85" />
      <circle cx="14" cy="114" r="2.6" fill="currentColor" fillOpacity="0.85" />
    </svg>
  );
}

export function BotehJeghehEmblem({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 96 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M54 12 C70 10 82 22 74 36 C68 46 86 58 84 82 C82 106 64 120 44 120 C22 120 10 102 12 78 C14 54 32 42 44 28 C49 22 46 13 54 12 Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <path
        d="M53 23 C62 23 68 30 63 39 C72 47 75 61 74 79 C73 97 60 109 44 109 C28 109 21 96 22 78 C23 60 36 49 46 37 C50 32 48 24 53 23 Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeDasharray="4 3"
        strokeOpacity="0.9"
      />
      <path
        d="M47 54 C59 60 64 73 62 85 C60 95 52 101 44 101 C35 101 29 94 30 83 C31 71 38 60 47 54 Z"
        fill="currentColor"
        fillOpacity="0.25"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M46 95 V64 M46 84 C53 81 56 76 55 71 M46 84 C39 81 36 76 37 71 M46 74 C51 72 53 68 52 64 M46 74 C41 72 39 68 40 64"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="46" cy="63" r="3.4" fill="currentColor" />
      <circle cx="46" cy="91" r="2.2" fill="currentColor" />
      <circle cx="76" cy="18" r="2.8" fill="currentColor" />
      <circle cx="84" cy="28" r="2.2" fill="currentColor" fillOpacity="0.85" />
      <circle cx="32" cy="24" r="2.2" fill="currentColor" fillOpacity="0.8" />
    </svg>
  );
}

export function GirihTileBackdrop() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.09]"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id="arma-girih"
          width="88"
          height="88"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M44 0 L56 32 L88 44 L56 56 L44 88 L32 56 L0 44 L32 32 Z"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.15"
          />
          <circle
            cx="44"
            cy="44"
            r="14"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="0.9"
          />
          <path
            d="M0 0 L18 18 M88 0 L70 18 M0 88 L18 70 M88 88 L70 70"
            stroke="#FFFFFF"
            strokeWidth="0.85"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#arma-girih)" />
    </svg>
  );
}

export function EslimiFriezeBand({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 960 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <line
        x1="0"
        y1="5"
        x2="960"
        y2="5"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.38"
      />
      <line
        x1="0"
        y1="39"
        x2="960"
        y2="39"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.38"
      />
      <g stroke="currentColor" fill="currentColor">
        <path
          d="M0 22 Q30 6 60 22 Q90 38 120 22 Q150 6 180 22 Q210 38 240 22 Q270 6 300 22 Q330 38 360 22 Q390 6 420 22 Q450 38 480 22 Q510 6 540 22 Q570 38 600 22 Q630 6 660 22 Q690 38 720 22 Q750 6 780 22 Q810 38 840 22 Q870 6 900 22 Q930 38 960 22"
          fill="none"
          strokeWidth="1.6"
          strokeOpacity="0.72"
        />
        <path
          d="M0 22 Q30 38 60 22 Q90 6 120 22 Q150 38 180 22 Q210 6 240 22 Q270 38 300 22 Q330 6 360 22 Q390 38 420 22 Q450 6 480 22 Q510 38 540 22 Q570 6 600 22 Q630 38 660 22 Q690 6 720 22 Q750 38 780 22 Q810 6 840 22 Q870 38 900 22 Q930 6 960 22"
          fill="none"
          strokeWidth="1.15"
          strokeOpacity="0.45"
        />
        {[60, 180, 300, 420, 540, 660, 780, 900].map((x) => (
          <polygon
            key={x}
            points={`${x},11 ${x + 8},22 ${x},33 ${x - 8},22`}
            fillOpacity="0.34"
            strokeWidth="1.4"
          />
        ))}
        {[120, 240, 360, 480, 600, 720, 840].map((x) => (
          <circle
            key={x}
            cx={x}
            cy={22}
            r={x === 480 ? 4.4 : 3.2}
            fillOpacity="0.9"
          />
        ))}
      </g>
    </svg>
  );
}

export function ToranjDivider() {
  return (
    <div className="my-2 flex items-center justify-center">
      <svg
        className="h-11 w-full max-w-[380px]"
        viewBox="0 0 380 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M8 24 H108 M272 24 H372"
          stroke="#148A8C"
          strokeWidth="1.4"
          strokeOpacity="0.5"
          strokeLinecap="round"
        />
        <circle cx="8" cy="24" r="2.8" fill="#148A8C" />
        <circle cx="372" cy="24" r="2.8" fill="#148A8C" />
        {/* Left Boteh */}
        <path
          d="M132 12 C140 12 144 18 140 23 C148 25 152 32 146 37 C139 42 126 39 120 32 C114 25 117 15 126 13 C129 12 130 12 132 12 Z"
          fill="#20B2B2"
          fillOpacity="0.2"
          stroke="#0B4B52"
          strokeWidth="1.5"
        />
        <circle cx="132" cy="26" r="2.3" fill="#0B4B52" />
        {/* Right Boteh */}
        <path
          d="M248 12 C240 12 236 18 240 23 C232 25 228 32 234 37 C241 42 254 39 260 32 C266 25 263 15 254 13 C251 12 250 12 248 12 Z"
          fill="#20B2B2"
          fillOpacity="0.2"
          stroke="#0B4B52"
          strokeWidth="1.5"
        />
        <circle cx="248" cy="26" r="2.3" fill="#0B4B52" />
        {/* Center Toranj Medallion */}
        <path
          d="M190 4 C201 12 216 17 224 24 C216 31 201 36 190 44 C179 36 164 31 156 24 C164 17 179 12 190 4 Z"
          fill="#E6F6F6"
          stroke="#0B4B52"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M190 11 C197 16 205 20 211 24 C205 28 197 32 190 37 C183 32 175 28 169 24 C175 20 183 16 190 11 Z"
          fill="#20B2B2"
          fillOpacity="0.35"
          stroke="#148A8C"
          strokeWidth="1.3"
        />
        <circle cx="190" cy="24" r="4" fill="#0B4B52" />
        <path
          d="M108 24 C112 17 116 14 121 15 M272 24 C268 17 264 14 259 15"
          stroke="#148A8C"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export function CardBotehMark({ className = '' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M25 4 C32 4 36 10 32 16 C37 21 38 30 32 36 C25 41 15 40 10 34 C5 27 7 18 14 13 C19 10 20 4 25 4 Z"
        fill="#20B2B2"
        fillOpacity="0.16"
        stroke="#148A8C"
        strokeWidth="1.5"
      />
      <path
        d="M23 15 C28 18 30 24 27 30 C24 34 17 34 14 30 C12 25 14 19 20 16 Z"
        fill="#0B4B52"
        fillOpacity="0.14"
        stroke="#0B4B52"
        strokeWidth="1.1"
      />
      <circle cx="21" cy="25" r="2" fill="#0B4B52" />
    </svg>
  );
}

export function CategoryIcon({
  iconKey,
  className = 'h-5 w-5',
}: {
  iconKey?: string;
  className?: string;
}) {
  switch (iconKey) {
    case 'milk':
      return <Milk className={className} strokeWidth={2} />;
    case 'tea':
      return <Leaf className={className} strokeWidth={2} />;
    case 'breakfast':
      return <UtensilsCrossed className={className} strokeWidth={2} />;
    case 'cold':
      return <CupSoda className={className} strokeWidth={2} />;
    case 'cake':
      return <CakeSlice className={className} strokeWidth={2} />;
    case 'coffee':
    default:
      return <Coffee className={className} strokeWidth={2} />;
  }
}
