import type { Palette } from '../../engine';

// Hand-drawn SVG emblems for the 8 light types (200x200 viewBox), tinted with
// the type palette. Register new emblems in mascot-ids.ts (EMBLEM_IDS).

const W = '#FFFFFF';

function Star({ x, y, s, color, opacity = 1 }: { x: number; y: number; s: number; color: string; opacity?: number }) {
  return (
    <path
      d={`M${x} ${y - s} Q${x + s * 0.18} ${y - s * 0.18} ${x + s} ${y} Q${x + s * 0.18} ${y + s * 0.18} ${x} ${y + s} Q${x - s * 0.18} ${y + s * 0.18} ${x - s} ${y} Q${x - s * 0.18} ${y - s * 0.18} ${x} ${y - s} Z`}
      fill={color}
      opacity={opacity}
    />
  );
}

function body(emblem: string, p: Palette) {
  const { primary: c1, secondary: c2, ink, background: bg } = p;
  switch (emblem) {
    case 'sunset':
      return (
        <g>
          <circle cx={100} cy={128} r={84} fill={c2} opacity={0.22} />
          <g stroke={c2} strokeWidth={7} strokeLinecap="round">
            {[-70, -45, -20, 20, 45, 70].map((a) => {
              const r = (a * Math.PI) / 180;
              return <line key={a} x1={100 + Math.sin(r) * 66} y1={128 - Math.cos(r) * 66} x2={100 + Math.sin(r) * 86} y2={128 - Math.cos(r) * 86} />;
            })}
            <line x1={100} y1={52} x2={100} y2={36} />
          </g>
          <path d="M44 128 A56 56 0 0 1 156 128 Z" fill={c1} />
          <path d="M62 128 A38 38 0 0 1 138 128 Z" fill={c2} opacity={0.7} />
          <rect x={20} y={126} width={160} height={6} rx={3} fill={ink} opacity={0.7} />
          <g stroke={c1} strokeWidth={6} strokeLinecap="round" opacity={0.75}>
            <line x1={60} y1={148} x2={140} y2={148} />
            <line x1={74} y1={164} x2={126} y2={164} />
            <line x1={88} y1={180} x2={112} y2={180} />
          </g>
        </g>
      );
    case 'aurora':
      return (
        <g>
          <Star x={40} y={40} s={6} color={c2} />
          <Star x={160} y={30} s={5} color={c1} />
          <Star x={176} y={70} s={4} color={c2} />
          <g fill="none" strokeLinecap="round">
            <path d="M18 92 Q60 40 100 80 T182 60" stroke={c2} strokeWidth={16} opacity={0.85} />
            <path d="M18 112 Q64 66 104 100 T182 84" stroke={c1} strokeWidth={12} opacity={0.75} />
            <path d="M30 128 Q72 98 110 118 T176 108" stroke={c2} strokeWidth={8} opacity={0.6} />
          </g>
          <path d="M10 180 L58 128 L84 150 L118 112 L190 180 Z" fill={W} stroke={c1} strokeWidth={4} strokeLinejoin="round" />
          <path d="M58 128 L70 141 L48 141 Z M118 112 L134 129 L104 128 Z" fill={c1} opacity={0.35} />
        </g>
      );
    case 'sun':
      return (
        <g>
          <g fill={c2}>
            {Array.from({ length: 12 }, (_, i) => (
              <rect key={i} x={95} y={18} width={10} height={30} rx={5} transform={`rotate(${i * 30} 100 100)`} />
            ))}
          </g>
          <circle cx={100} cy={100} r={50} fill={c1} />
          <circle cx={100} cy={100} r={50} fill="none" stroke={c2} strokeWidth={5} opacity={0.6} />
          <g>
            <rect x={66} y={84} width={28} height={18} rx={7} fill={ink} />
            <rect x={106} y={84} width={28} height={18} rx={7} fill={ink} />
            <path d="M94 90 L106 90" stroke={ink} strokeWidth={4} />
          </g>
          <path d="M82 118 Q100 132 118 118" stroke={ink} strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'lighthouse':
      return (
        <g>
          <path d="M100 56 L12 26 L12 70 Z" fill={c2} opacity={0.45} />
          <path d="M100 56 L188 26 L188 70 Z" fill={c2} opacity={0.45} />
          <path d="M86 42 Q100 26 114 42 Z" fill={ink} />
          <rect x={84} y={42} width={32} height={24} rx={3} fill={c2} stroke={ink} strokeWidth={4} />
          <path d="M80 66 L120 66 L132 168 L68 168 Z" fill={W} stroke={ink} strokeWidth={4} strokeLinejoin="round" />
          <path d="M77.3 88 L122.7 88 L125.1 108 L74.9 108 Z M72.5 128 L127.5 128 L129.9 148 L70.1 148 Z" fill={c1} />
          <rect x={92} y={150} width={16} height={18} rx={8} fill={ink} opacity={0.8} />
          <g stroke={c1} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7}>
            <path d="M14 184 Q34 172 54 184 T94 184" />
            <path d="M106 184 Q126 172 146 184 T186 184" />
          </g>
        </g>
      );
    case 'candle':
      return (
        <g>
          <circle cx={100} cy={62} r={52} fill={c2} opacity={0.25} />
          <circle cx={100} cy={62} r={30} fill={c2} opacity={0.3} />
          <path d="M100 22 Q122 50 112 70 Q106 82 100 82 Q94 82 88 70 Q78 50 100 22 Z" fill={c1} />
          <path d="M100 44 Q110 60 105 72 Q100 78 95 72 Q90 60 100 44 Z" fill={c2} />
          <line x1={100} y1={82} x2={100} y2={92} stroke={ink} strokeWidth={4} strokeLinecap="round" />
          <path d="M74 92 L126 92 L126 170 L74 170 Z" fill={W} stroke={ink} strokeWidth={4} strokeLinejoin="round" />
          <path d="M74 92 L126 92 L126 104 Q118 104 118 116 Q118 124 112 124 Q106 124 106 110 Q106 102 96 102 Q90 102 90 112 Q90 118 84 118 Q78 118 78 108 L74 104 Z" fill={c2} opacity={0.6} />
          <ellipse cx={100} cy={172} rx={56} ry={10} fill={c1} opacity={0.85} />
        </g>
      );
    case 'moon':
      return (
        <g>
          <circle cx={100} cy={100} r={78} fill={c2} opacity={0.18} />
          <circle cx={92} cy={102} r={54} fill={c2} />
          <circle cx={118} cy={86} r={48} fill={bg} />
          <circle cx={76} cy={120} r={6} fill={c1} opacity={0.35} />
          <circle cx={62} cy={96} r={4} fill={c1} opacity={0.35} />
          <Star x={150} y={56} s={10} color={c1} />
          <Star x={166} y={118} s={6} color={c1} opacity={0.8} />
          <Star x={140} y={150} s={4} color={c1} opacity={0.6} />
        </g>
      );
    case 'campfire':
      return (
        <g>
          <circle cx={100} cy={104} r={70} fill={c2} opacity={0.2} />
          <path d="M100 30 Q140 72 132 110 Q126 140 100 142 Q74 140 68 110 Q60 72 100 30 Z" fill={c1} />
          <path d="M100 66 Q122 92 116 116 Q110 134 100 134 Q90 134 84 116 Q78 92 100 66 Z" fill={c2} />
          <path d="M100 98 Q108 110 104 122 Q100 128 96 122 Q92 110 100 98 Z" fill={W} opacity={0.8} />
          <g stroke={ink} strokeWidth={14} strokeLinecap="round" opacity={0.75}>
            <line x1={52} y1={164} x2={148} y2={140} />
            <line x1={52} y1={140} x2={148} y2={164} />
          </g>
          <circle cx={150} cy={58} r={4} fill={c2} />
          <circle cx={56} cy={70} r={3} fill={c2} />
          <circle cx={140} cy={36} r={3} fill={c1} />
        </g>
      );
    default: // stars
      return (
        <g>
          <circle cx={100} cy={100} r={80} fill={ink} opacity={0.08} />
          <Star x={100} y={96} s={40} color={c1} />
          <Star x={150} y={54} s={16} color={c2} />
          <Star x={52} y={60} s={12} color={c2} />
          <Star x={60} y={146} s={14} color={c1} opacity={0.7} />
          <Star x={152} y={140} s={10} color={c2} />
          <circle cx={36} cy={104} r={3} fill={c2} />
          <circle cx={168} cy={98} r={3} fill={c1} />
          <circle cx={112} cy={164} r={3} fill={c2} />
        </g>
      );
  }
}

export function LightEmblem({ emblem, palette, size = 120, asGroup = false, title }: { emblem: string; palette: Palette; size?: number; asGroup?: boolean; title?: string }) {
  const g = body(emblem, palette);
  if (asGroup) return g;
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} role="img" aria-label={title ?? `${emblem} emblem`}>
      {g}
    </svg>
  );
}
