import { forwardRef } from 'react';
import type { LightTypeDef } from '../../engine';
import { lightAxes } from '../content';
import { wrap } from '../lib/format';
import { LightEmblem } from './LightEmblem';
import type { CardAxis } from './TypeCard';

const FONT = "'Atkinson Hyperlegible', Arial, Helvetica, sans-serif";

/** Shareable light-type card (self-contained SVG, exportable to PNG). */
export const LightCard = forwardRef<SVGSVGElement, { type: LightTypeDef; axisScores: CardAxis[]; version: string }>(function LightCard(
  { type, axisScores, version },
  ref,
) {
  const p = type.palette;
  const W = 600;
  const H = 560;
  const byId = new Map(axisScores.map((a) => [a.id, a]));
  const tagline = wrap(type.tagline, 26, 3);
  const x0 = 56;
  const x1 = 544;
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Light type card: ${type.name}, ${type.code}`} fontFamily={FONT}>
      <defs>
        <clipPath id={`lclip-${type.id}`}>
          <rect width={W} height={H} rx={32} />
        </clipPath>
      </defs>
      <g clipPath={`url(#lclip-${type.id})`}>
        <rect width={W} height={H} fill={p.background} />
        <circle cx={140} cy={180} r={130} fill={p.secondary} opacity={0.22} />
        <rect y={H - 56} width={W} height={56} fill={p.primary} opacity={0.12} />
      </g>
      <rect x={1} y={1} width={W - 2} height={H - 2} rx={31} fill="none" stroke={p.primary} strokeOpacity={0.25} strokeWidth={2} />
      <text x={36} y={50} fontSize={14} fontWeight={700} letterSpacing={2} fill={p.ink} opacity={0.75}>
        LIGHT TYPE
      </text>
      <text x={W - 36} y={50} fontSize={14} textAnchor="end" fill={p.ink} opacity={0.6}>
        v{version}
      </text>
      <g transform="translate(40 70) scale(1.0)">
        <LightEmblem emblem={type.emblem} palette={p} asGroup />
      </g>
      <text x={262} y={128} fontSize={31} fontWeight={700} fill={p.ink}>
        {type.name}
      </text>
      <text x={262} y={178} fontSize={34} fontWeight={700} letterSpacing={12} fill={p.primary}>
        {lightAxes.map((dim, i) => {
          const balanced = byId.get(dim.id)?.borderline;
          return (
            <tspan key={dim.id} opacity={balanced ? 0.45 : 1}>
              {balanced ? type.code[i].toLowerCase() : type.code[i]}
            </tspan>
          );
        })}
      </text>
      {tagline.map((l, i) => (
        <text key={i} x={262} y={218 + i * 25} fontSize={18} fill={p.ink} opacity={0.85}>
          {l}
        </text>
      ))}
      {lightAxes.map((dim, i) => {
        const a = byId.get(dim.id);
        const y = 334 + i * 62;
        const s = a?.score ?? 50;
        const x = x0 + ((100 - s) / 100) * (x1 - x0);
        const lean = s >= 50 ? 0 : 1;
        return (
          <g key={dim.id}>
            <text x={W / 2} y={y - 13} textAnchor="middle" fontSize={11} fontWeight={700} letterSpacing={1.5} fill={p.ink} opacity={0.6}>
              {dim.name.toUpperCase()}
            </text>
            <text x={x0} y={y + 26} fontSize={14} fontWeight={lean === 0 ? 700 : 400} fill={p.ink} opacity={lean === 0 ? 1 : 0.55}>
              {dim.poles[0].letter} · {dim.poles[0].name}
            </text>
            <text x={x1} y={y + 26} textAnchor="end" fontSize={14} fontWeight={lean === 1 ? 700 : 400} fill={p.ink} opacity={lean === 1 ? 1 : 0.55}>
              {dim.poles[1].name} · {dim.poles[1].letter}
            </text>
            <rect x={x0} y={y - 4} width={x1 - x0} height={8} rx={4} fill={p.ink} opacity={0.08} />
            <rect x={Math.min(x, W / 2)} y={y - 4} width={Math.abs(x - W / 2)} height={8} rx={4} fill={p.primary} opacity={a?.borderline ? 0.5 : 1} />
            <line x1={W / 2} x2={W / 2} y1={y - 8} y2={y + 8} stroke={p.ink} strokeOpacity={0.25} strokeWidth={1.5} />
            <circle cx={x} cy={y} r={8} fill={p.primary} stroke="#FFFFFF" strokeWidth={3} />
          </g>
        );
      })}
      <text x={36} y={H - 22} fontSize={13} fill={p.ink} opacity={0.8}>
        Sensitivity Type Profile · light profile · not a diagnosis
      </text>
    </svg>
  );
});
