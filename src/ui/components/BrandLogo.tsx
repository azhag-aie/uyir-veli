import React, { useId } from 'react';

export interface BrandLogoProps {
  className?: string;
  decorative?: boolean;
  label?: string;
  /** Hides sub-14px text inside the emblem so small (<48px) icons stay crisp. */
  compact?: boolean;
  /** Uses ink-saving high-contrast black/white strokes for A4 print headers. */
  monochrome?: boolean;
}

/**
 * Renders the circular Ainthinai / Itteri brand emblem with scoped gradient IDs
 * so multiple instances on the same page do not collide.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = 'w-10 h-10',
  decorative = false,
  label = 'இட்டேரி — உயிர் வேலிகள் (Uyir Veli)',
  compact = false,
  monochrome = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const id = (name: string) => `${uid}-${name}`;

  const strokeLight = monochrome ? '#000000' : '#FEFAE0';
  const strokeMint = monochrome ? '#000000' : '#B7E4C7';
  const strokeGold = monochrome ? '#000000' : '#DDA15E';
  const strokeVeinDark = monochrome ? '#000000' : '#081C15';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 500 500"
      className={className}
      {...(decorative
        ? { 'aria-hidden': true }
        : { role: 'img', 'aria-label': label })}
    >
      {!decorative && (
        <>
          <title>{label}</title>
          <desc>Ainthinai five-landscape living bio-fence emblem for Itteri Uyir Veli.</desc>
        </>
      )}
      <defs>
        <radialGradient id={id('emblemBg')} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#1B4332" />
          <stop offset="70%" stopColor="#0D2818" />
          <stop offset="100%" stopColor="#06140C" />
        </radialGradient>

        <linearGradient id={id('kurinjiGrad')} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1B4332" />
          <stop offset="100%" stopColor="#40916C" />
        </linearGradient>
        <linearGradient id={id('mullaiGrad')} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2D6A4F" />
          <stop offset="100%" stopColor="#74C69D" />
        </linearGradient>
        <linearGradient id={id('maruthamGrad')} x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#40916C" />
          <stop offset="100%" stopColor="#95D5B2" />
        </linearGradient>
        <linearGradient id={id('neithalGrad')} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#52B788" />
          <stop offset="100%" stopColor="#219EBC" />
        </linearGradient>
        <linearGradient id={id('paalaiGrad')} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E9C46A" />
          <stop offset="100%" stopColor="#BC6C25" />
        </linearGradient>
        <linearGradient id={id('itteriGold')} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FEFAE0" />
          <stop offset="50%" stopColor="#DDA15E" />
          <stop offset="100%" stopColor="#9C6644" />
        </linearGradient>
      </defs>

      <circle
        cx="250"
        cy="250"
        r="236"
        fill={monochrome ? '#FFFFFF' : `url(#${id('emblemBg')})`}
        stroke={strokeGold}
        strokeWidth={monochrome ? '8' : '3'}
      />
      <circle
        cx="250"
        cy="250"
        r="222"
        fill="none"
        stroke={monochrome ? '#000000' : '#74C69D'}
        strokeWidth={monochrome ? '2' : '1'}
        strokeDasharray="4 6"
        opacity="0.5"
      />

      <g stroke={monochrome ? '#000000' : '#95D5B2'} strokeWidth="0.8" opacity="0.2">
        <line x1="250" y1="275" x2="250" y2="42" />
        <line x1="250" y1="275" x2="112" y2="85" />
        <line x1="250" y1="275" x2="388" y2="85" />
        <line x1="250" y1="275" x2="45" y2="205" />
        <line x1="250" y1="275" x2="455" y2="205" />
      </g>

      <g transform="translate(250, 275) rotate(-66)">
        <path
          d="M 0 0 C -34 -55, -36 -130, 0 -178 C 36 -130, 34 -55, 0 0 Z"
          fill={monochrome ? '#FFFFFF' : `url(#${id('kurinjiGrad')})`}
          stroke={strokeMint}
          strokeWidth={monochrome ? '3' : '1.5'}
        />
        <path
          d="M 0 -12 L 0 -165"
          stroke={strokeLight}
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.85"
        />
        <path
          d="M -16 -95 L 0 -118 L 16 -95"
          fill="none"
          stroke={strokeMint}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M -12 -60 L 0 -80 L 12 -60"
          fill="none"
          stroke={strokeMint}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>

      <g transform="translate(250, 275) rotate(66)">
        <path
          d="M 0 0 C -34 -55, -36 -130, 0 -178 C 36 -130, 34 -55, 0 0 Z"
          fill={monochrome ? '#FFFFFF' : `url(#${id('paalaiGrad')})`}
          stroke={strokeLight}
          strokeWidth={monochrome ? '3' : '1.5'}
        />
        <path
          d="M 0 -12 L 0 -165"
          stroke={strokeLight}
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path
          d="M 0 -125 L -16 -135 M 0 -125 L 16 -135"
          stroke={strokeLight}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M 0 -90 L -19 -100 M 0 -90 L 19 -100"
          stroke={strokeLight}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M 0 -55 L -15 -65 M 0 -55 L 15 -65"
          stroke={strokeLight}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>

      <g transform="translate(250, 275) rotate(-33)">
        <path
          d="M 0 0 C -38 -62, -40 -145, 0 -198 C 40 -145, 38 -62, 0 0 Z"
          fill={monochrome ? '#FFFFFF' : `url(#${id('mullaiGrad')})`}
          stroke={strokeLight}
          strokeWidth={monochrome ? '3' : '1.8'}
        />
        <path
          d="M 0 -12 L 0 -182"
          stroke={strokeLight}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M 0 -130 Q -18 -142 -22 -155 M 0 -130 Q 18 -142 22 -155"
          fill="none"
          stroke={strokeLight}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M 0 -85 Q -22 -98 -26 -112 M 0 -85 Q 22 -98 26 -112"
          fill="none"
          stroke={strokeLight}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>

      <g transform="translate(250, 275) rotate(33)">
        <path
          d="M 0 0 C -38 -62, -40 -145, 0 -198 C 40 -145, 38 -62, 0 0 Z"
          fill={monochrome ? '#FFFFFF' : `url(#${id('neithalGrad')})`}
          stroke={strokeLight}
          strokeWidth={monochrome ? '3' : '1.8'}
        />
        <path
          d="M 0 -12 L 0 -182"
          stroke={strokeLight}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M -20 -125 Q -10 -135 0 -125 T 20 -125"
          fill="none"
          stroke={strokeLight}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M -22 -85 Q -11 -95 0 -85 T 22 -85"
          fill="none"
          stroke={strokeLight}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>

      <g transform="translate(250, 275)">
        <path
          d="M 0 0 C -44 -70, -44 -165, 0 -220 C 44 -165, 44 -70, 0 0 Z"
          fill={monochrome ? '#FFFFFF' : `url(#${id('maruthamGrad')})`}
          stroke={strokeLight}
          strokeWidth={monochrome ? '3.5' : '2.2'}
        />
        <path
          d="M 0 -12 L 0 -202"
          stroke={strokeVeinDark}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M 0 -155 L -22 -175 M 0 -155 L 22 -175"
          stroke={strokeVeinDark}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M 0 -115 L -26 -138 M 0 -115 L 26 -138"
          stroke={strokeVeinDark}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M 0 -75 L -22 -96 M 0 -75 L 22 -96"
          stroke={strokeVeinDark}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>

      <path
        d="M 88 235 Q 250 165 412 235"
        fill="none"
        stroke={strokeLight}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M 96 244 Q 250 176 404 244"
        fill="none"
        stroke={strokeGold}
        strokeWidth="2"
        strokeDasharray="6 5"
        strokeLinecap="round"
      />

      <path
        d="M 75 325 Q 250 295 425 325"
        fill="none"
        stroke={strokeGold}
        strokeWidth="7"
        strokeLinecap="round"
      />

      <path
        d="M 218 335 C 228 305, 240 288, 247 268 L 253 268 C 260 288, 272 305, 282 335 Z"
        fill={monochrome ? '#000000' : `url(#${id('itteriGold')})`}
      />
      <circle cx="250" cy="264" r="6" fill={strokeLight} />

      {!compact && (
        <>
          <text
            x="250"
            y="382"
            textAnchor="middle"
            fontFamily="'Noto Sans Tamil', 'Latha', sans-serif"
            fontSize="40"
            fontWeight="800"
            fill={strokeLight}
            letterSpacing="1"
          >
            உயிர் வேலி
          </text>
          <text
            x="250"
            y="412"
            textAnchor="middle"
            fontFamily="'Inter', system-ui, sans-serif"
            fontSize="14"
            fontWeight="700"
            fill={strokeGold}
            letterSpacing="4"
          >
            UYIR VELI • AINTHINAI ENGINE
          </text>
          <text
            x="250"
            y="434"
            textAnchor="middle"
            fontFamily="'Noto Sans Tamil', sans-serif"
            fontSize="11"
            fill={monochrome ? '#000000' : '#95D5B2'}
            letterSpacing="1"
          >
            குறிஞ்சி • முல்லை • மருதம் • நெய்தல் • பாலை
          </text>
        </>
      )}
    </svg>
  );
};
