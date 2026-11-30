import { forwardRef } from 'react';
import type { LightTypeDef, TypeDef } from '../../engine';
import { axes, mascotFor } from '../content';
import { wrap } from '../lib/format';
import { Accessory, Mascot } from './Mascot';

export interface CardAxis {
  id: string;
  /** 0-100 toward the first pole, null = no data */
  score: number | null;
  borderline: boolean;
}

interface Props {
  type: TypeDef;
  axisScores: CardAxis[];
  /** short labels for the extra angles, e.g. "Night owl" */
  extras?: string[];
  lightType?: LightTypeDef;
  date?: string;
  version: string;
}

const FONT = "'Atkinson Hyperlegible', Arial, Helvetica, sans-serif";

/** Shareable type card, a self-contained SVG (exportable to PNG). */
export const TypeCard = forwardRef<SVGSVGElement, Props>(function TypeCard({ type, axisScores, extras = [], lightType, date, version }, ref) {
  const p = type.palette;
  const W = 600;
  const H = 900;
  const tagline = wrap(type.tagline, 38, 2);
  const byId = new Map(axisScores.map((a) => [a.id, a]));
  const socLetter = type.code[2];
  const chgLetter = type.code[3];
  const accA = socLetter === axes[2]?.poles[0].letter ? 'heart' : 'shield';
  const accB = chgLetter === axes[3]?.poles[0].letter ? 'sprout' : 'plane';
  const letters = axes.map((dim, i) => ({ letter: type.code[i], balanced: byId.get(dim.id)?.borderline ?? false }));
  const codeY = 486;
  const barX0 = 112;
  const barX1 = 488;

  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Type card: ${type.name}, ${type.code}`} fontFamily={FONT}>
      <defs>
        <clipPath id={`clip-${type.id}`}>
          <rect width={W} height={H} rx={36} />
        </clipPath>
      </defs>
      <g clipPath={`url(#clip-${type.id})`}>
        <rect width={W} height={H} fill={p.background} />
        <circle cx={530} cy={60} r={120} fill={p.secondary} opacity={0.28} />
        <circle cx={60} cy={470} r={90} fill={p.primary} opacity={0.07} />
        <rect y={H - 62} width={W} height={62} fill={p.primary} opacity={0.12} />
      </g>
      <rect x={1} y={1} width={W - 2} height={H - 2} rx={35} fill="none" stroke={p.primary} strokeOpacity={0.25} strokeWidth={2} />

      <text x={40} y={56} fontSize={14} fontWeight={700} letterSpacing={2} fill={p.ink} opacity={0.75}>
        SENSITIVITY TYPE PROFILE
      </text>
      <text x={W - 40} y={56} fontSize={14} textAnchor="end" fill={p.ink} opacity={0.6}>
        v{version}
      </text>

      <circle cx={W / 2} cy={226} r={140} fill={p.primary} opacity={0.14} />
      <circle cx={W / 2} cy={226} r={116} fill="#FFFFFF" opacity={0.55} />
      <g transform={`translate(${W / 2 - 112} ${226 - 112}) scale(1.12)`}>
        <Mascot mascot={mascotFor(type)} palette={p} asGroup />
      </g>
      <Accessory kind={accA} x={W / 2 - 118} y={118} size={46} color={p.primary} ink={p.ink} />
      <Accessory kind={accB} x={W / 2 + 118} y={118} size={46} color={p.primary} ink={p.ink} />

      <text x={W / 2} y={428} textAnchor="middle" fontSize={46} fontWeight={700} fill={p.ink}>
        {type.name}
      </text>
      <text x={W / 2} y={codeY} textAnchor="middle" fontSize={40} fontWeight={700} letterSpacing={14} fill={p.primary}>
        {letters.map((l, i) => (
          <tspan key={i} opacity={l.balanced ? 0.45 : 1}>
            {l.balanced ? l.letter.toLowerCase() : l.letter}
          </tspan>
        ))}
      </text>
      {tagline.map((l, i) => (
        <text key={i} x={W / 2} y={526 + i * 26} textAnchor="middle" fontSize={19} fill={p.ink} opacity={0.85}>
          {l}
        </text>
      ))}

      {/* four angle bars */}
      {axes.map((dim, i) => {
        const a = byId.get(dim.id);
        const y = 612 + i * 50;
        const s = a?.score ?? 50;
        const x = barX0 + ((100 - s) / 100) * (barX1 - barX0);
        const lean = s >= 50 ? 0 : 1;
        return (
          <g key={dim.id}>
            <text x={W / 2} y={y - 12} textAnchor="middle" fontSize={11} fontWeight={700} letterSpacing={1.5} fill={p.ink} opacity={0.6}>
              {dim.name.toUpperCase()}
            </text>
            <text x={barX0 - 16} y={y + 6} textAnchor="end" fontSize={17} fontWeight={lean === 0 ? 700 : 400} fill={p.ink} opacity={lean === 0 ? 1 : 0.5}>
              {dim.poles[0].letter}
            </text>
            <text x={barX1 + 16} y={y + 6} fontSize={17} fontWeight={lean === 1 ? 700 : 400} fill={p.ink} opacity={lean === 1 ? 1 : 0.5}>
              {dim.poles[1].letter}
            </text>
            <rect x={barX0} y={y - 4} width={barX1 - barX0} height={8} rx={4} fill={p.ink} opacity={0.08} />
            <rect x={Math.min(x, W / 2)} y={y - 4} width={Math.abs(x - W / 2)} height={8} rx={4} fill={p.primary} opacity={a?.borderline ? 0.5 : 1} />
            <line x1={W / 2} x2={W / 2} y1={y - 8} y2={y + 8} stroke={p.ink} strokeOpacity={0.25} strokeWidth={1.5} />
            <circle cx={x} cy={y} r={8} fill={p.primary} stroke="#FFFFFF" strokeWidth={3} />
          </g>
        );
      })}

      {lightType && (
        <text x={W / 2} y={806} textAnchor="middle" fontSize={15} fontWeight={700} fill={p.ink} opacity={0.9}>
          Light type: {lightType.name} ({lightType.code})
        </text>
      )}
      {extras.length > 0 && (
        <text x={W / 2} y={lightType ? 830 : 822} textAnchor="middle" fontSize={14} fill={p.ink} opacity={0.75}>
          {extras.join('  ·  ')}
        </text>
      )}

      <text x={40} y={H - 25} fontSize={13} fill={p.ink} opacity={0.8}>
        Self-reflection profile · not a diagnosis
      </text>
      <text x={W - 40} y={H - 25} fontSize={13} textAnchor="end" fill={p.ink} opacity={0.8}>
        {date ?? ''}
      </text>
    </svg>
  );
});
