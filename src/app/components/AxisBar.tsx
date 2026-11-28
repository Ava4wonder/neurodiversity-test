import type { Dimension, DimensionScore } from '../../engine';
import { content } from '../content';

interface Props {
  dim: Dimension;
  score: DimensionScore;
  compact?: boolean;
}

/**
 * Bipolar bar (MBTI-style), built in HTML so the marker stays round at any
 * width. The first pole is on the left; the marker sits at (100 - score)% so a
 * score of 100 is fully left. The shaded middle band marks the "balanced" zone.
 * One series, so no legend: the pole labels name it.
 */
export function AxisBar({ dim, score, compact = false }: Props) {
  const s = score.score;
  const mid = content.scoring.type_code.midpoint;
  const band = content.scoring.type_code.borderline_clarity / 2; // +/- points around the midpoint
  const lean = score.leaning;
  const pct = s === null ? null : Math.round(Math.max(s, 100 - s));
  const leanPole = lean === null ? null : dim.poles[lean];
  const x = s === null ? 50 : 100 - s;
  const [p0, p1] = dim.poles;
  const label = (p: typeof p0, i: 0 | 1) => (
    <div style={{ textAlign: i === 0 ? 'left' : 'right', fontWeight: lean === i ? 700 : 400, color: lean === i ? 'var(--ink)' : 'var(--ink-2)', fontSize: compact ? '0.85rem' : '0.95rem', lineHeight: 1.2 }}>
      {p.letter && <span className="axis-letter" data-on={lean === i}>{p.letter}</span>}
      {p.name}
    </div>
  );
  return (
    <div className="axisbar" role="img" aria-label={`${dim.name}: ${pct === null ? 'no data' : `${pct}% ${leanPole?.name}`}${score.borderline ? ', balanced' : ''}`}>
      {!compact && (
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
          <span className="eyebrow">{dim.name}</span>
          <span className="small">
            {pct === null ? (
              'No data'
            ) : score.borderline ? (
              <>
                <b>Balanced</b>
                <span className="muted">{pct === 50 ? ' · right in the middle' : ` · slight lean to ${leanPole?.name} (${pct}%)`}</span>
              </>
            ) : (
              <>
                <b>{pct}%</b> {leanPole?.name}
                <span className="muted"> · {score.clarityBand?.label}</span>
              </>
            )}
          </span>
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: compact ? '120px 1fr 120px' : '1fr', gap: compact ? 10 : 6, alignItems: 'center' }}>
        {compact && label(p0, 0)}
        <div className="axis-track" aria-hidden>
          <div className="zone" style={{ left: `${mid - band}%`, width: `${band * 2}%` }} />
          {s !== null && <div className="fill" style={{ left: `${Math.min(x, 50)}%`, width: `${Math.abs(x - 50)}%` }} />}
          <div className="midline" />
          {s !== null && <div className="marker" style={{ left: `${x}%` }} />}
        </div>
        {compact && label(p1, 1)}
        {!compact && (
          <div className="row" style={{ justifyContent: 'space-between' }}>
            {label(p0, 0)}
            {label(p1, 1)}
          </div>
        )}
      </div>
      {compact && pct !== null && (
        <div className="tiny muted" style={{ textAlign: 'center', marginTop: 2 }}>
          {pct}% {leanPole?.name}
          {score.borderline ? ' · balanced' : ''}
        </div>
      )}
    </div>
  );
}
