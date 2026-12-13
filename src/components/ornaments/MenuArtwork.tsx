import React, { useState } from 'react';

interface MenuArtworkProps {
  src?: string;
  alt: string;
  itemId: string;
  category?: string;
  className?: string;
  loading?: 'eager' | 'lazy';
}

interface ArtPalette {
  bgStart: string;
  bgEnd: string;
  accent: string;
  cup: string;
  liquid: string;
  motif: 'espresso' | 'latte' | 'cocoa' | 'milk' | 'tea' | 'herbal' | 'skillet' | 'toast';
}

function getPaletteForItem(itemId: string, category?: string): ArtPalette {
  switch (itemId) {
    case 'espresso-single':
    case 'espresso-double':
      return {
        bgStart: '#187B7D',
        bgEnd: '#07353A',
        accent: '#E8B86D',
        cup: '#FFFFFF',
        liquid: '#4B2814',
        motif: 'espresso',
      };
    case 'americano':
      return {
        bgStart: '#1FA9AA',
        bgEnd: '#0B4B52',
        accent: '#DDF6F6',
        cup: '#FFFFFF',
        liquid: '#3A1E0E',
        motif: 'espresso',
      };
    case 'latte':
    case 'cappuccino':
    case 'nescafe':
      return {
        bgStart: '#23B5B5',
        bgEnd: '#0E5860',
        accent: '#F5E4C8',
        cup: '#FFFFFF',
        liquid: '#9B653B',
        motif: 'latte',
      };
    case 'mocha':
    case 'hot-chocolate':
    case 'milk-cocoa':
    case 'milk-chocolate':
      return {
        bgStart: '#148A8C',
        bgEnd: '#07353A',
        accent: '#E9C598',
        cup: '#FDF7EE',
        liquid: '#5A2E1A',
        motif: 'cocoa',
      };
    case 'milk-pistachio':
      return {
        bgStart: '#20B2B2',
        bgEnd: '#0D5A58',
        accent: '#9BD26E',
        cup: '#F8FDFB',
        liquid: '#C7DF9F',
        motif: 'milk',
      };
    case 'milk-hazelnut':
      return {
        bgStart: '#1BA9AA',
        bgEnd: '#0B4B52',
        accent: '#E6BD88',
        cup: '#FFFBF4',
        liquid: '#D4B082',
        motif: 'milk',
      };
    case 'milk-honey':
      return {
        bgStart: '#20B2B2',
        bgEnd: '#0D575E',
        accent: '#F4C653',
        cup: '#FFFFFF',
        liquid: '#F5D68B',
        motif: 'milk',
      };
    case 'karak-tea':
    case 'masala-tea':
      return {
        bgStart: '#1A989A',
        bgEnd: '#07353A',
        accent: '#E8A85A',
        cup: '#FFFDF8',
        liquid: '#B6723B',
        motif: 'tea',
      };
    case 'green-tea':
      return {
        bgStart: '#20B2B2',
        bgEnd: '#0C5C58',
        accent: '#9AE3B0',
        cup: '#F5FDFB',
        liquid: '#88C98F',
        motif: 'herbal',
      };
    case 'sour-tea':
      return {
        bgStart: '#148A8C',
        bgEnd: '#093F46',
        accent: '#E6677B',
        cup: '#FFF9FA',
        liquid: '#B8294A',
        motif: 'herbal',
      };
    case 'relax-tea':
      return {
        bgStart: '#22B5B5',
        bgEnd: '#0B4B52',
        accent: '#F7DC7C',
        cup: '#FFFFFF',
        liquid: '#E4BA5A',
        motif: 'herbal',
      };
    case 'black-tea':
      return {
        bgStart: '#1A9EA0',
        bgEnd: '#07353A',
        accent: '#E38E49',
        cup: '#FFFFFF',
        liquid: '#9E371B',
        motif: 'tea',
      };
    case 'special-omelette':
    case 'panir-bereshte':
    case 'nimroo':
    case 'sausage-egg':
      return {
        bgStart: '#1BA9AA',
        bgEnd: '#0B4B52',
        accent: '#F6C453',
        cup: '#D48A4E',
        liquid: '#E96A42',
        motif: 'skillet',
      };
    case 'toast-peanut':
    case 'toast-chocolate':
      return {
        bgStart: '#20B2B2',
        bgEnd: '#0B4B52',
        accent: '#E7BA78',
        cup: '#DFB074',
        liquid: itemId === 'toast-chocolate' ? '#5E321D' : '#C98A46',
        motif: 'toast',
      };
    default: {
      if (category === 'breakfast') {
        return {
          bgStart: '#1BA9AA',
          bgEnd: '#0B4B52',
          accent: '#F6C453',
          cup: '#D48A4E',
          liquid: '#E96A42',
          motif: 'skillet',
        };
      }
      if (category === 'tea') {
        return {
          bgStart: '#1A989A',
          bgEnd: '#07353A',
          accent: '#E8A85A',
          cup: '#FFFFFF',
          liquid: '#9E371B',
          motif: 'tea',
        };
      }
      if (category === 'milk') {
        return {
          bgStart: '#20B2B2',
          bgEnd: '#0B4B52',
          accent: '#F4C653',
          cup: '#FFFFFF',
          liquid: '#E7D5B8',
          motif: 'milk',
        };
      }
      return {
        bgStart: '#20B2B2',
        bgEnd: '#07353A',
        accent: '#E8B86D',
        cup: '#FFFFFF',
        liquid: '#6E3F22',
        motif: 'latte',
      };
    }
  }
}

function PersianArtTile({
  itemId,
  category,
  alt,
  className = '',
}: {
  itemId: string;
  category?: string;
  alt: string;
  className?: string;
}) {
  const p = getPaletteForItem(itemId, category);
  const gradId = `arma-art-${itemId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden ${className}`}
      role="img"
      aria-label={alt}
    >
      <svg
        viewBox="0 0 240 240"
        className="h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={p.bgStart} />
            <stop offset="100%" stopColor={p.bgEnd} />
          </linearGradient>
        </defs>
        <rect width="240" height="240" fill={`url(#${gradId})`} />

        {/* Subtle Persian Shamsa Medallion halo */}
        <circle
          cx="120"
          cy="120"
          r="82"
          fill="#FFFFFF"
          fillOpacity="0.06"
          stroke="#FFFFFF"
          strokeOpacity="0.22"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        <path
          d="M120 26 L132 48 L156 42 L150 66 L172 78 L150 90 L156 114 L132 108 L120 130 L108 108 L84 114 L90 90 L68 78 L90 66 L84 42 L108 48 Z"
          fill="#FFFFFF"
          fillOpacity="0.05"
          transform="translate(0 42)"
        />
        <rect
          x="10"
          y="10"
          width="220"
          height="220"
          rx="18"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.25"
          strokeWidth="1.4"
        />

        {/* Motif Illustration */}
        {(p.motif === 'espresso' || p.motif === 'latte' || p.motif === 'cocoa') && (
          <g>
            {/* Steam */}
            <path
              d="M100 66 C94 54 106 46 100 34 M120 62 C114 50 126 42 120 30 M140 66 C134 54 146 46 140 34"
              stroke="#FFFFFF"
              strokeOpacity="0.55"
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="none"
            />
            {/* Saucer */}
            <ellipse
              cx="120"
              cy="176"
              rx="66"
              ry="13"
              fill="#07353A"
              fillOpacity="0.35"
            />
            <ellipse
              cx="120"
              cy="171"
              rx="62"
              ry="11"
              fill={p.cup}
              stroke="#0B4B52"
              strokeWidth="1.5"
            />
            {/* Cup Body */}
            <path
              d="M72 94 H168 L158 152 C154 166 138 172 120 172 C102 172 86 166 82 152 Z"
              fill={p.cup}
            />
            {/* Turquoise decorative band on cup */}
            <path
              d="M77 122 H163 L161 134 H79 Z"
              fill="#20B2B2"
              fillOpacity="0.24"
            />
            {/* Handle */}
            <path
              d="M166 104 C186 104 188 138 161 142"
              fill="none"
              stroke={p.cup}
              strokeWidth="9"
              strokeLinecap="round"
            />
            {/* Coffee Surface */}
            <ellipse cx="120" cy="94" rx="48" ry="13" fill={p.liquid} />
            <path
              d="M104 94 C112 88 128 88 136 94 C128 100 112 100 104 94 Z"
              fill={p.accent}
              fillOpacity="0.85"
            />
            {p.motif === 'cocoa' && (
              <>
                <circle cx="110" cy="91" r="2.8" fill="#FFF8EE" />
                <circle cx="131" cy="95" r="2.2" fill="#FFF8EE" />
              </>
            )}
          </g>
        )}

        {p.motif === 'milk' && (
          <g>
            {/* Fluted glass mug */}
            <ellipse
              cx="120"
              cy="182"
              rx="48"
              ry="9"
              fill="#07353A"
              fillOpacity="0.32"
            />
            <path
              d="M84 82 H156 L149 170 C148 177 136 181 120 181 C104 181 92 177 91 170 Z"
              fill={p.cup}
              fillOpacity="0.92"
            />
            <path
              d="M88 96 H152 L147 166 C146 172 135 175 120 175 C105 175 94 172 93 166 Z"
              fill={p.liquid}
            />
            <path
              d="M154 98 C174 98 174 142 150 146"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="8"
              strokeLinecap="round"
            />
            {/* Foam crown + garnish */}
            <ellipse cx="120" cy="84" rx="36" ry="11" fill="#FFFFFF" />
            <circle cx="112" cy="82" r="4" fill={p.accent} />
            <circle cx="122" cy="85" r="3.5" fill={p.accent} />
            <circle cx="129" cy="81" r="3" fill={p.accent} />
          </g>
        )}

        {(p.motif === 'tea' || p.motif === 'herbal') && (
          <g>
            <path
              d="M106 58 C100 46 112 38 106 26 M128 54 C122 42 134 34 128 22"
              stroke="#FFFFFF"
              strokeOpacity="0.55"
              strokeWidth="2.2"
              strokeLinecap="round"
              fill="none"
            />
            {/* Saucer */}
            <ellipse
              cx="120"
              cy="180"
              rx="58"
              ry="11"
              fill="#E6F6F6"
              stroke="#20B2B2"
              strokeWidth="1.8"
            />
            {/* Traditional Iranian Estekan (waisted glass) */}
            <path
              d="M90 80 C95 104 97 116 92 136 C88 152 94 174 120 174 C146 174 152 152 148 136 C143 116 145 104 150 80 Z"
              fill="#FFFFFF"
              fillOpacity="0.28"
              stroke="#FFFFFF"
              strokeWidth="2.2"
            />
            <path
              d="M94 96 C97 112 97 120 94 136 C91 150 96 170 120 170 C144 170 149 150 146 136 C143 120 143 112 146 96 Z"
              fill={p.liquid}
              fillOpacity="0.9"
            />
            {/* Garnish */}
            <ellipse cx="120" cy="80" rx="30" ry="6.5" fill="#FFFFFF" fillOpacity="0.35" />
            <path
              d="M150 166 C160 154 172 152 178 158 C170 168 158 172 150 166 Z"
              fill={p.accent}
            />
          </g>
        )}

        {p.motif === 'skillet' && (
          <g>
            {/* Copper Pan */}
            <path
              d="M168 130 L214 104"
              stroke="#D98A4E"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <circle cx="112" cy="136" r="64" fill="#B56535" />
            <circle cx="112" cy="136" r="56" fill="#3B2A23" />
            {/* Eggs / Tomato */}
            <path
              d="M72 136 C70 106 100 90 126 98 C148 104 162 128 152 148 C142 168 106 178 86 164 C74 156 73 146 72 136 Z"
              fill={p.liquid}
            />
            <circle cx="98" cy="128" r="14" fill="#FFFDF8" />
            <circle cx="98" cy="128" r="7" fill={p.accent} />
            <circle cx="128" cy="142" r="13" fill="#FFFDF8" />
            <circle cx="128" cy="142" r="6.5" fill={p.accent} />
            {/* Fresh green herbs */}
            <circle cx="114" cy="116" r="3" fill="#70C97D" />
            <circle cx="108" cy="148" r="3" fill="#70C97D" />
            <circle cx="136" cy="120" r="2.5" fill="#70C97D" />
          </g>
        )}

        {p.motif === 'toast' && (
          <g>
            <circle cx="120" cy="132" r="68" fill="#FFFFFF" stroke="#20B2B2" strokeWidth="4" />
            {/* Toast Slice */}
            <path
              d="M78 100 C74 82 96 72 120 72 C144 72 166 82 162 100 L156 164 C155 170 150 174 144 174 H96 C90 174 85 170 84 164 Z"
              fill={p.cup}
              stroke="#996432"
              strokeWidth="3"
            />
            <path
              d="M88 104 C88 90 104 84 120 84 C136 84 152 90 152 104 L147 156 C146 161 142 164 137 164 H103 C98 164 94 161 93 156 Z"
              fill={p.liquid}
            />
            {/* Nut slices */}
            <ellipse cx="108" cy="116" rx="7" ry="3.5" transform="rotate(-20 108 116)" fill="#F3DFC1" />
            <ellipse cx="132" cy="126" rx="7" ry="3.5" transform="rotate(24 132 126)" fill="#F3DFC1" />
            <ellipse cx="116" cy="142" rx="7" ry="3.5" transform="rotate(10 116 142)" fill="#F3DFC1" />
          </g>
        )}
      </svg>
    </div>
  );
}

export function MenuArtwork({
  src,
  alt,
  itemId,
  category,
  className = '',
  loading = 'lazy',
}: MenuArtworkProps) {
  const [failed, setFailed] = useState(false);

  const isCustomVector = !src || src.startsWith('art:') || failed;
  if (isCustomVector) {
    return (
      <PersianArtTile
        itemId={itemId}
        category={category}
        alt={alt}
        className={className}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
