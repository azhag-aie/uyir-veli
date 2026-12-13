import React from 'react';

/**
 * Topic-specific explanatory diagrams for the book reader.
 * Each illustration is a self-contained inline SVG (viewBox 0 0 640 200)
 * using the app's flat brand palette so it renders offline with no assets.
 */

const C = {
  brand: '#1B5E20',
  brandMid: '#2E7D32',
  brandLight: '#A5D6A7',
  brandPale: '#E8F5E9',
  earth: '#A0522D',
  earthLight: '#D7B49E',
  turmeric: '#B45309',
  turmericLight: '#FDE68A',
  sand: '#F5F1E8',
  stone: '#78716C',
  stoneLight: '#D6D3D1',
  water: '#38BDF8',
  waterPale: '#E0F2FE',
  ink: '#1C1917',
  white: '#FFFFFF',
  red: '#B91C1C',
  purple: '#6D28D9',
  orange: '#EA580C',
};

interface LabelProps {
  x: number;
  y: number;
  children: React.ReactNode;
  size?: number;
  fill?: string;
  anchor?: 'start' | 'middle' | 'end';
  weight?: number;
  italic?: boolean;
}

const Label: React.FC<LabelProps> = ({
  x,
  y,
  children,
  size = 11,
  fill = C.ink,
  anchor = 'start',
  weight = 500,
  italic = false,
}) => (
  <text
    x={x}
    y={y}
    fontSize={size}
    fill={fill}
    textAnchor={anchor}
    fontWeight={weight}
    fontStyle={italic ? 'italic' : 'normal'}
    fontFamily="'Noto Sans Tamil', 'Inter', system-ui, sans-serif"
  >
    {children}
  </text>
);

const Frame: React.FC<{
  label: string;
  children: React.ReactNode;
}> = ({ label, children }) => (
  <svg
    viewBox="0 0 640 200"
    role="img"
    aria-label={label}
    className="w-full h-auto"
    xmlns="http://www.w3.org/2000/svg"
  >
    <title>{label}</title>
    <rect x="0.5" y="0.5" width="639" height="199" rx="16" fill={C.sand} stroke={C.stoneLight} />
    {children}
  </svg>
);

/* ----- Topic 00: 3-tier living boundary overview ----- */
const ThreeTierOverview: React.FC = () => (
  <Frame label="Three-tier living boundary: wild edge, thorny outer layer, tree windbreak, functional inner strip, buffer and crop field">
    <Label x={24} y={26} size={12} weight={700} fill={C.brand}>
      3-Tier Living Boundary / மூன்று அடுக்கு உயிர் வேலி
    </Label>

    {/* sky + ground */}
    <rect x={20} y={44} width={600} height={104} rx={10} fill={C.white} />
    <rect x={20} y={132} width={600} height={16} fill={C.earthLight} />

    {/* wild edge */}
    <path d="M35 132 L45 100 L55 132 Z" fill={C.brand} opacity={0.55} />
    <path d="M55 132 L68 88 L81 132 Z" fill={C.brand} opacity={0.7} />
    <path d="M80 132 L90 104 L100 132 Z" fill={C.brand} opacity={0.55} />
    <Label x={62} y={150} size={9} anchor="middle" fill={C.stone}>
      Wild edge
    </Label>

    {/* outer thorny defense */}
    <path
      d="M105 132 L112 112 L119 132 L126 108 L133 132 L140 112 L147 132 L154 106 L161 132 L168 110 L175 132"
      fill="none"
      stroke={C.earth}
      strokeWidth={2.5}
    />
    <circle cx={118} cy={124} r={5} fill={C.earth} />
    <circle cx={143} cy={122} r={6} fill={C.earth} opacity={0.85} />
    <circle cx={166} cy={126} r={4.5} fill={C.earth} />
    <Label x={140} y={150} size={9} anchor="middle" fill={C.earth}>
      Outer defense
    </Label>

    {/* core windbreak trees */}
    {[205, 255, 305].map((x, i) => (
      <g key={x}>
        <rect x={x - 3} y={100 - i * 2} width={6} height={32 + i * 2} rx={2} fill={C.earth} />
        <circle cx={x} cy={88 - i * 2} r={22} fill={C.brandMid} />
        <circle cx={x - 12} cy={96 - i * 2} r={14} fill={C.brand} opacity={0.9} />
        <circle cx={x + 13} cy={94 - i * 2} r={15} fill={C.brand} opacity={0.75} />
      </g>
    ))}
    <Label x={255} y={150} size={9} anchor="middle" fill={C.brand}>
      Core windbreak
    </Label>

    {/* inner functional strip */}
    {[350, 372, 394].map((x) => (
      <g key={x}>
        <path d={`M${x} 132 L${x - 6} 112 L${x} 118 L${x + 6} 112 Z`} fill={C.turmeric} />
        <circle cx={x} cy={116} r={3} fill={C.turmericLight} />
      </g>
    ))}
    <Label x={372} y={150} size={9} anchor="middle" fill={C.turmeric}>
      Inner functional
    </Label>

    {/* buffer / trench */}
    <path d="M424 132 L424 142 L444 142 L444 132" fill="none" stroke={C.water} strokeWidth={2} strokeDasharray="4 3" />
    <Label x={434} y={156} size={8} anchor="middle" fill={C.water}>
      Buffer
    </Label>

    {/* crop field */}
    {[0, 1, 2, 3].map((row) =>
      [0, 1, 2, 3, 4].map((col) => (
        <circle
          key={`${row}-${col}`}
          cx={470 + col * 28}
          cy={116 + row * 9}
          r={4}
          fill={C.brandLight}
          stroke={C.brand}
          strokeWidth={1}
        />
      ))
    )}
    <Label x={526} y={150} size={9} anchor="middle" fill={C.brand}>
      Main crop field
    </Label>

    {/* sun */}
    <circle cx={586} cy={68} r={14} fill={C.turmericLight} />
    <g stroke={C.turmeric} strokeWidth={2}>
      <line x1={586} y1={48} x2={586} y2={42} />
      <line x1={586} y1={88} x2={586} y2={94} />
      <line x1={566} y1={68} x2={560} y2={68} />
      <line x1={606} y1={68} x2={612} y2={68} />
    </g>
  </Frame>
);

/* ----- Topic 01: barbed wire cost & erosion vs living fence ----- */
const CostAndErosion: React.FC = () => (
  <Frame label="Comparison: barbed wire fence with rising cost and soil erosion versus a living bio-fence with low cost and protected soil">
    {/* Left panel */}
    <rect x={20} y={26} width={290} height={148} rx={12} fill={C.white} stroke={C.stoneLight} />
    <Label x={36} y={48} size={11} weight={700} fill={C.red}>
      Barbed wire / கம்பி வேலி
    </Label>
    {/* dead soil */}
    <rect x={36} y={126} width={258} height={30} rx={6} fill={C.earthLight} />
    <path d="M46 140 L70 132 L92 142 L116 134 L140 144 L164 134 L188 143 L212 133 L236 142 L260 134 L282 142" fill="none" stroke={C.earth} strokeWidth={2} />
    {/* poles + wire */}
    {[60, 140, 220].map((x) => (
      <rect key={x} x={x} y={70} width={5} height={56} fill={C.stone} />
    ))}
    <path d="M60 82 Q100 74 140 82 T220 82" fill="none" stroke={C.stone} strokeWidth={1.5} />
    <path d="M60 98 Q100 90 140 98 T220 98" fill="none" stroke={C.stone} strokeWidth={1.5} />
    <path d="M60 114 Q100 106 140 114 T220 114" fill="none" stroke={C.stone} strokeWidth={1.5} />
    {/* cost arrow up */}
    <path d="M250 118 L250 66" stroke={C.red} strokeWidth={3} fill="none" />
    <path d="M250 66 L244 78 L256 78 Z" fill={C.red} />
    <Label x={258} y={90} size={9} fill={C.red}>
      Cost
    </Label>    <Label x={36} y={168} size={9} fill={C.stone}>
      Rust · breakage · soil loss
    </Label>

    {/* Right panel */}
    <rect x={330} y={26} width={290} height={148} rx={12} fill={C.white} stroke={C.brandLight} />
    <Label x={346} y={48} size={11} weight={700} fill={C.brand}>
      Living bio-fence / உயிர் வேலி
    </Label>
    <rect x={346} y={126} width={258} height={30} rx={6} fill={C.brandPale} />
    <path d="M346 126 H604" stroke={C.brand} strokeWidth={2} />
    {/* living trees */}
    {[380, 440, 500, 560].map((x, i) => (
      <g key={x}>
        <rect x={x - 3} y={96 - i} width={6} height={30 + i} rx={2} fill={C.earth} />
        <circle cx={x} cy={88 - i} r={18} fill={C.brandMid} />
        <circle cx={x - 10} cy={94 - i} r={11} fill={C.brand} opacity={0.85} />
        <circle cx={x + 11} cy={92 - i} r={12} fill={C.brand} opacity={0.7} />
        {/* roots */}
        <path d={`M${x} 126 q-8 12 -16 18`} stroke={C.earth} strokeWidth={1.5} fill="none" />
        <path d={`M${x} 126 q8 12 16 18`} stroke={C.earth} strokeWidth={1.5} fill="none" />
      </g>
    ))}
    {/* cost arrow down */}
    <path d="M590 66 L590 118" stroke={C.brand} strokeWidth={3} fill="none" />
    <path d="M590 118 L584 106 L596 106 Z" fill={C.brand} />
    <Label x={598} y={90} size={9} anchor="end" fill={C.brand}>
      Cost
    </Label>
    <Label x={346} y={168} size={9} fill={C.brand}>
      Moisture held · soil built · yield
    </Label>
  </Frame>
);

/* ----- Topic 02: Sangam Veral Veli & Kongu Itteri corridor ----- */
const ItteriCorridor: React.FC = () => (
  <Frame label="Itteri micro-climate corridor: two dense living fences flanking a shared earth path, blocking hot wind and harvesting rain">
    <Label x={24} y={26} size={12} weight={700} fill={C.brand}>
      இட்டேரி / Itteri Micro-Climate Corridor
    </Label>
    {/* rain cloud */}
    <g>
      <ellipse cx={320} cy={52} rx={34} ry={16} fill={C.stoneLight} />
      <ellipse cx={300} cy={48} rx={20} ry={13} fill={C.stoneLight} />
      <ellipse cx={340} cy={48} rx={20} ry={13} fill={C.stoneLight} />
      {[302, 318, 334, 350].map((x) => (
        <line key={x} x1={x} y1={66} x2={x - 5} y2={82} stroke={C.water} strokeWidth={2} strokeLinecap="round" />
      ))}
    </g>
    {/* path */}
    <path d="M280 190 L360 190 L336 82 L304 82 Z" fill={C.sand} stroke={C.earthLight} />
    <Label x={320} y={166} size={10} anchor="middle" fill={C.earth} weight={700}>
      இட்டேரி பாதை
    </Label>
    <Label x={320} y={180} size={9} anchor="middle" fill={C.stone}>
      Shared path
    </Label>

    {/* left fence */}
    <rect x={170} y={82} width={98} height={100} rx={8} fill={C.brandPale} />
    {[188, 214, 240].map((x, i) => (
      <g key={x}>
        <rect x={x - 3} y={112 - i * 3} width={6} height={64 + i * 3} fill={C.earth} />
        <path d={`M${x - 22} ${112 - i * 3} q22 -26 44 0 q-22 12 -44 0`} fill={C.brand} />
      </g>
    ))}
    <path d="M178 150 L182 138 L186 150 L190 136 L194 150 L198 138 L202 150 L206 136 L210 150 L214 138 L218 150 L222 136 L226 150 L230 138 L234 150 L238 136 L242 150 L246 138 L250 150" fill="none" stroke={C.earth} strokeWidth={2} />
    <Label x={219} y={72} size={9} anchor="middle" fill={C.brand}>
      வேரல் வேலி / Veral Veli
    </Label>

    {/* right fence */}
    <rect x={372} y={82} width={98} height={100} rx={8} fill={C.brandPale} />
    {[390, 416, 442].map((x, i) => (
      <g key={x}>
        <rect x={x - 3} y={112 - i * 3} width={6} height={64 + i * 3} fill={C.earth} />
        <path d={`M${x - 22} ${112 - i * 3} q22 -26 44 0 q-22 12 -44 0`} fill={C.brand} />
      </g>
    ))}
    <path d="M380 150 L384 138 L388 150 L392 136 L396 150 L400 138 L404 150 L408 136 L412 150 L416 138 L420 150 L424 136 L428 150 L432 138 L436 150 L440 136 L444 150 L448 138 L452 150" fill="none" stroke={C.earth} strokeWidth={2} />
    <Label x={421} y={72} size={9} anchor="middle" fill={C.brand}>
      அடர்ந்த உயிர் வேலி
    </Label>

    {/* hot wind arrows blocked */}
    <path d="M42 120 H150" stroke={C.orange} strokeWidth={2.5} fill="none" />
    <path d="M150 120 L138 114 L138 126 Z" fill={C.orange} />
    <path d="M120 120 q12 -18 24 -2" stroke={C.orange} strokeWidth={2} fill="none" />
    <Label x={44} y={108} size={9} fill={C.orange}>
      வெப்பக் காற்று / Hot wind
    </Label>

    {/* cool air */}
    <path d="M280 130 H250" stroke={C.water} strokeWidth={2} strokeDasharray="4 3" fill="none" />
    <path d="M360 130 H390" stroke={C.water} strokeWidth={2} strokeDasharray="4 3" fill="none" />
    <Label x={470} y={120} size={9} fill={C.water}>
      குளிர்ந்த ஈரப்பதம்
    </Label>
    <Label x={470} y={134} size={9} fill={C.water}>
      Cool moisture
    </Label>
    {/* fields */}
    <rect x={24} y={150} width={120} height={32} rx={6} fill={C.brandLight} opacity={0.6} />
    <rect x={496} y={150} width={120} height={32} rx={6} fill={C.brandLight} opacity={0.6} />
    <Label x={84} y={170} size={9} anchor="middle" fill={C.brand}>
      விளைநிலம் 1
    </Label>
    <Label x={556} y={170} size={9} anchor="middle" fill={C.brand}>
      விளைநிலம் 2
    </Label>
  </Frame>
);

/* ----- Topic 03: Ainthinai five-landscape spectrum ----- */
const AinthinaiSpectrum: React.FC = () => {
  const lands = [
    { ta: 'குறிஞ்சி', en: 'Kurinji', sky: '#EDE9FE', ground: '#86EFAC', accent: C.purple },
    { ta: 'முல்லை', en: 'Mullai', sky: '#DCFCE7', ground: '#A16207', accent: C.brand },
    { ta: 'மருதம்', en: 'Marutham', sky: '#E0F2FE', ground: '#4ADE80', accent: C.water },
    { ta: 'நெய்தல்', en: 'Neithal', sky: '#E0F2FE', ground: '#FDE68A', accent: '#0369A1' },
    { ta: 'பாலை', en: 'Paalai', sky: '#FEF3C7', ground: '#F59E0B', accent: C.orange },
  ];
  return (
    <Frame label="Ainthinai ecological spectrum across Kurinji, Mullai, Marutham, Neithal and Paalai landscapes">
      <Label x={24} y={26} size={12} weight={700} fill={C.brand}>
        ஐந்திணை சூழலியல் / Ainthinai Spectrum
      </Label>
      {lands.map((land, i) => {
        const x = 22 + i * 120;
        return (
          <g key={land.en}>
            <rect x={x} y={40} width={112} height={120} rx={10} fill={C.white} stroke={C.stoneLight} />
            <rect x={x + 1} y={41} width={110} height={62} rx={9} fill={land.sky} />
            <rect x={x + 1} y={104} width={110} height={55} rx={9} fill={land.ground} opacity={0.55} />
            {/* scenery */}
            {i === 0 && (
              <>
                <path d={`M${x + 14} 104 L${x + 44} 62 L${x + 74} 104 Z`} fill={land.accent} opacity={0.8} />
                <path d={`M${x + 44} 104 L${x + 68} 74 L${x + 96} 104 Z`} fill={land.accent} />
              </>
            )}
            {i === 1 && (
              <>
                {[x + 30, x + 56, x + 82].map((tx, k) => (
                  <g key={tx}>
                    <rect x={tx - 2} y={84 - k * 4} width={4} height={22 + k * 4} fill={C.earth} />
                    <circle cx={tx} cy={78 - k * 4} r={13} fill={land.accent} opacity={0.9 - k * 0.15} />
                  </g>
                ))}
              </>
            )}
            {i === 2 && (
              <>
                <rect x={x + 10} y={88} width={92} height={16} rx={5} fill={land.accent} opacity={0.7} />
                {[0, 1, 2, 3, 4].map((k) => (
                  <path key={k} d={`M${x + 20 + k * 16} 104 q4 -16 8 0`} stroke={C.brand} strokeWidth={2} fill="none" />
                ))}
              </>
            )}
            {i === 3 && (
              <>
                <path d={`M${x + 8} 92 q14 -10 28 0 t28 0 t28 0 t20 0`} stroke="#0369A1" strokeWidth={2.5} fill="none" />
                <path d={`M${x + 8} 102 q14 -10 28 0 t28 0 t28 0 t20 0`} stroke="#0369A1" strokeWidth={2} fill="none" opacity={0.6} />
                <rect x={x + 78} y={62} width={4} height={32} fill={C.earth} />
                <path d={`M${x + 80} 62 q-18 -10 -22 4 q16 6 22 -4`} fill={C.brand} />
              </>
            )}
            {i === 4 && (
              <>
                <circle cx={x + 34} cy={92} r={14} fill={C.brand} opacity={0.8} />
                <rect x={x + 32} y={92} width={4} height={16} fill={C.brand} />
                <path d={`M${x + 70} 104 L${x + 70} 76 M${x + 62} 84 L${x + 70} 76 L${x + 78} 84`} stroke={C.orange} strokeWidth={4} strokeLinecap="round" fill="none" />
              </>
            )}
            <Label x={x + 56} y={138} size={10} anchor="middle" fill={land.accent} weight={700}>
              {land.ta}
            </Label>
            <Label x={x + 56} y={152} size={8.5} anchor="middle" fill={C.stone}>
              {land.en}
            </Label>
          </g>
        );
      })}
      <Label x={320} y={184} size={9} anchor="middle" fill={C.stone} italic>
        Soil · water · wildlife → a different living fence for every land
      </Label>
    </Frame>
  );
};

/* ----- Topic 04: living pharmacy & bee-fencing ----- */
const PharmacyAndBees: React.FC = () => (
  <Frame label="Living pharmacy and bee-fencing: a medicinal hedge, beehive boxes and bees deterring an elephant">
    <Label x={24} y={26} size={12} weight={700} fill={C.brand}>
      வேலியே மருந்தகம் / Living Pharmacy & Bee-Fence
    </Label>
    {/* hedge line */}
    <rect x={110} y={92} width={420} height={70} rx={10} fill={C.brandPale} stroke={C.brandLight} />
    {[150, 210, 270, 330, 390, 450].map((x, i) => (
      <g key={x}>
        <rect x={x - 3} y={120 - i} width={6} height={42 + i} fill={C.earth} />
        <circle cx={x} cy={112 - i} r={16} fill={i % 2 ? C.brand : C.brandMid} />
        <circle cx={x - 8} cy={118 - i} r={9} fill={C.brand} opacity={0.8} />
        <path d={`M${x + 8} ${118 - i} q10 4 8 14`} stroke={C.turmeric} strokeWidth={2} fill="none" />
      </g>
    ))}
    <Label x={320} y={176} size={9} anchor="middle" fill={C.brand}>
      மூலிகை வேலி / Medicinal hedge
    </Label>

    {/* beehive */}
    <rect x={420} y={62} width={40} height={30} rx={4} fill={C.turmericLight} stroke={C.turmeric} />
    <path d="M420 72 H460 M420 82 H460" stroke={C.turmeric} strokeWidth={1} />
    <Label x={440} y={56} size={8} anchor="middle" fill={C.turmeric}>
      தேனீ பெட்டி
    </Label>

    {/* bees flying toward elephant */}
    {[380, 350, 320, 290].map((x, i) => (
      <g key={x}>
        <ellipse cx={x} cy={80 - (i % 2) * 8} rx={4} ry={3} fill={C.turmeric} />
        <path d={`M${x - 4} ${78 - (i % 2) * 8} l-4 -3 M${x - 4} ${82 - (i % 2) * 8} l-4 3`} stroke={C.stone} strokeWidth={1} />
      </g>
    ))}
    <path d="M370 82 L300 86" stroke={C.turmeric} strokeWidth={1.5} strokeDasharray="3 3" fill="none" />

    {/* elephant */}
    <g fill={C.stone}>
      <ellipse cx={50} cy={126} rx={42} ry={26} />
      <circle cx={86} cy={112} r={20} />
      <path d="M102 116 q10 18 2 34" stroke={C.stone} strokeWidth={7} fill="none" strokeLinecap="round" />
      <rect x={22} y={142} width={12} height={26} rx={4} />
      <rect x={48} y={146} width={12} height={24} rx={4} />
      <rect x={72} y={144} width={12} height={26} rx={4} />
      <path d="M12 118 q-10 4 -4 10" stroke={C.stone} strokeWidth={3} fill="none" />
    </g>
    <Label x={50} y={190} size={9} anchor="middle" fill={C.stone}>
      யானை தடுப்பு / Elephant deterrence
    </Label>
  </Frame>
);

/* ----- Topic 05: raised bund & trench mitigation ----- */
const BundAndTrench: React.FC = () => (
  <Frame label="Waterlogged field cross-section with raised bund, root zone above the water table, and a drainage trench">
    <Label x={24} y={26} size={12} weight={700} fill={C.brand}>
      வரப்பு & அகழி / Raised Bund & Trench
    </Label>
    {/* water table */}
    <rect x={20} y={128} width={600} height={42} fill={C.waterPale} />
    <path d="M20 128 H620" stroke={C.water} strokeWidth={2} strokeDasharray="6 4" />
    <Label x={30} y={148} size={9} fill={C.water}>
      நீர் மட்டம் / Water table
    </Label>
    {/* topsoil above the water table */}
    <path d="M20 118 H160 Q320 54 480 118 H620 V128 H20 Z" fill={C.earthLight} />
    <path d="M20 118 H160 Q320 54 480 118 H620" fill="none" stroke={C.earth} strokeWidth={3} />
    {/* bund top plants */}
    {[250, 320, 390].map((x) => {
      const y = x === 320 ? 76 : x === 250 ? 90 : 90;
      return (
        <g key={x}>
          <rect x={x - 3} y={y} width={6} height={26} fill={C.earth} />
          <circle cx={x} cy={y - 4} r={14} fill={C.brandMid} />
          <circle cx={x - 9} cy={y + 2} r={8} fill={C.brand} opacity={0.8} />
        </g>
      );
    })}
    <Label x={320} y={62} size={10} anchor="middle" fill={C.brand} weight={700}>
      உயர்த்தப்பட்ட வரப்பு / Raised bund
    </Label>
    {/* root zone stays above the water table */}
    <path d="M320 102 q-30 12 -54 20 M320 102 q30 12 54 20 M320 102 v20" stroke={C.brand} strokeWidth={2} fill="none" />
    <Label x={320} y={120} size={9} anchor="middle" fill={C.brand}>
      வேர் மண்டலம் / Root zone
    </Label>
    {/* trench */}
    <path d="M500 118 L520 160 L560 160 L580 118" fill={C.waterPale} stroke={C.water} strokeWidth={2.5} />
    <rect x={520} y={142} width={40} height={18} fill={C.water} opacity={0.5} />
    <path d="M540 100 L540 150" stroke={C.water} strokeWidth={2} />
    <path d="M540 150 L534 140 L546 140 Z" fill={C.water} />
    <Label x={540} y={182} size={9} anchor="middle" fill={C.water}>
      அகழி வடிகால் / Drainage trench
    </Label>
  </Frame>
);

/* ----- Topic 06: cost & ecological return comparison ----- */
const CostReturnComparison: React.FC = () => (
  <Frame label="Grouped bar chart comparing upfront cost and ecological return for barbed wire, traditional living fence and the 3-tier bio-fence">
    <Label x={24} y={26} size={12} weight={700} fill={C.brand}>
      செலவு vs சூழலியல் பயன் / Cost vs Ecological Return
    </Label>
    {/* axes */}
    <line x1={60} y1={40} x2={60} y2={150} stroke={C.stone} strokeWidth={1.5} />
    <line x1={60} y1={150} x2={600} y2={150} stroke={C.stone} strokeWidth={1.5} />
    {[50, 100].map((v, i) => (
      <g key={v}>
        <line x1={56} y1={150 - v} x2={600} y2={150 - v} stroke={C.stoneLight} strokeDasharray="4 4" />
        <Label x={50} y={154 - v} size={8} anchor="end" fill={C.stone}>
          {i === 0 ? 'Mid' : 'High'}
        </Label>
      </g>
    ))}
    {/* groups: [label, cost, return] */}
    {[
      { label: 'கம்பி / Wire', cost: 104, ret: 14, x: 130 },
      { label: 'பாரம்பரியம் / Traditional', cost: 34, ret: 78, x: 300 },
      { label: '3-அடுக்கு / 3-Tier', cost: 22, ret: 100, x: 470 },
    ].map((g) => (
      <g key={g.label}>
        <rect x={g.x} y={150 - g.cost} width={34} height={g.cost} rx={4} fill={C.earth} />
        <rect x={g.x + 42} y={150 - g.ret} width={34} height={g.ret} rx={4} fill={C.brandMid} />
        <Label x={g.x + 38} y={166} size={8.5} anchor="middle" fill={C.stone}>
          {g.label}
        </Label>
      </g>
    ))}
    {/* legend */}
    <rect x={430} y={48} width={12} height={12} rx={3} fill={C.earth} />
    <Label x={448} y={58} size={9} fill={C.stone}>
      Upfront cost
    </Label>
    <rect x={430} y={68} width={12} height={12} rx={3} fill={C.brandMid} />
    <Label x={448} y={78} size={9} fill={C.stone}>
      Ecological return
    </Label>
    <Label x={320} y={188} size={9} anchor="middle" fill={C.stone} italic>
      Affordable first, smart where needed
    </Label>
  </Frame>
);

/* ----- Topic 07: resilient farmstead & community knowledge ----- */
const ResilientFarmstead: React.FC = () => (
  <Frame label="Resilient farmstead surrounded by living fences, with community knowledge shared between farmers and a renewing cycle">
    <Label x={24} y={26} size={12} weight={700} fill={C.brand}>
      நெடுங்கால நிலைத்தன்மை / Resilient Farmstead
    </Label>
    {/* sun and rain */}
    <circle cx={80} cy={64} r={16} fill={C.turmericLight} />
    <g stroke={C.turmeric} strokeWidth={2}>
      <line x1={80} y1={42} x2={80} y2={36} />
      <line x1={80} y1={86} x2={80} y2={92} />
      <line x1={58} y1={64} x2={52} y2={64} />
      <line x1={102} y1={64} x2={108} y2={64} />
    </g>
    <ellipse cx={560} cy={58} rx={30} ry={14} fill={C.stoneLight} />
    {[548, 562, 576].map((x) => (
      <line key={x} x1={x} y1={72} x2={x - 4} y2={86} stroke={C.water} strokeWidth={2} strokeLinecap="round" />
    ))}

    {/* outer living fence ring */}
    <ellipse cx={320} cy={130} rx={250} ry={48} fill="none" stroke={C.brandLight} strokeWidth={10} strokeDasharray="1 16" strokeLinecap="round" />

    {/* farmstead */}
    <rect x={250} y={108} width={110} height={44} rx={4} fill={C.white} stroke={C.earth} strokeWidth={2} />
    <path d="M242 108 L305 74 L368 108 Z" fill={C.earth} />
    <rect x={294} y={128} width={22} height={24} fill={C.earthLight} />
    <rect x={262} y={120} width={18} height={14} fill={C.waterPale} stroke={C.stone} />
    <rect x={332} y={120} width={18} height={14} fill={C.waterPale} stroke={C.stone} />
    <Label x={305} y={170} size={9} anchor="middle" fill={C.earth}>
      வீடு & வயல் / Farmstead
    </Label>

    {/* trees */}
    {[150].map((x) => (
      <g key={x}>
        <rect x={x - 3} y={120} width={6} height={32} fill={C.earth} />
        <circle cx={x} cy={112} r={20} fill={C.brandMid} />
        <circle cx={x - 12} cy={120} r={12} fill={C.brand} opacity={0.8} />
      </g>
    ))}

    {/* community people */}
    {[200, 230, 260].map((x, i) => (
      <g key={x}>
        <circle cx={x} cy={78} r={7} fill={i === 1 ? C.turmeric : C.earth} />
        <path d={`M${x} 85 v14`} stroke={i === 1 ? C.turmeric : C.earth} strokeWidth={3} strokeLinecap="round" />
      </g>
    ))}
    <Label x={230} y={58} size={9} anchor="middle" fill={C.stone}>
      சமூக அறிவு / Community
    </Label>

    {/* renewing cycle */}
    <path d="M430 96 a44 44 0 1 1 -20 -48" fill="none" stroke={C.brand} strokeWidth={2.5} />
    <path d="M410 48 L418 44 L420 54 Z" fill={C.brand} />
    <Label x={470} y={130} size={9} fill={C.brand}>
      தலைமுறை → தலைமுறை
    </Label>
    <Label x={470} y={144} size={9} fill={C.brand}>
      Generational renewal
    </Label>
  </Frame>
);

const ILLUSTRATIONS: Record<string, React.FC> = {
  '00': ThreeTierOverview,
  '01': CostAndErosion,
  '02': ItteriCorridor,
  '03': AinthinaiSpectrum,
  '04': PharmacyAndBees,
  '05': BundAndTrench,
  '06': CostReturnComparison,
  '07': ResilientFarmstead,
};

export const BookTopicIllustration: React.FC<{ topic: string }> = React.memo(({ topic }) => {
  const Illustration = ILLUSTRATIONS[topic] ?? ThreeTierOverview;
  return (
    <figure className="overflow-hidden rounded-2xl border border-subtle bg-(--diagram-surface)">
      <Illustration />
    </figure>
  );
});
