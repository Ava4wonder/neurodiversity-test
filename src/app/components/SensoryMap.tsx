import type { DimensionScore } from '../../engine';
import { content, dimById } from '../content';
import { TopicIcon } from './Icons';

/** Channel sub-scores of an angle (e.g. Senses: 0 = steady, 100 = fine-tuned; Glare & flicker: 0 = hardy, 100 = sensitive). */
export function SensoryMap({ senses, note }: { senses: DimensionScore; note?: string }) {
  const dim = dimById.get(senses.dimensionId)!;
  const bands = content.scoring.channel_bands;
  return (
    <div>
      {senses.channels.map((c) => {
        const ch = dim.channels!.find((x) => x.id === c.channelId)!;
        return (
          <div key={c.channelId} className="dimrow">
            <div className="name row" style={{ gap: 10, flexWrap: 'nowrap' }}>
              <span className="icon-chip">
                <TopicIcon name={ch.icon} size={18} />
              </span>
              {ch.name}
            </div>
            <div className="track-wrap">
              <svg viewBox="0 0 100 14" preserveAspectRatio="none" width="100%" height="22" role="img" aria-label={`${ch.name}: ${c.score ?? 'no data'} of 100`} style={{ display: 'block', overflow: 'visible' }}>
                <rect x={0} y={4} width={100} height={6} rx={3} fill="var(--surface-2)" />
                {bands.slice(1).map((b) => (
                  <line key={b.id} x1={b.min} x2={b.min} y1={1} y2={13} stroke="var(--chart-axis)" strokeWidth={0.4} vectorEffect="non-scaling-stroke" />
                ))}
                {c.score !== null && <rect x={0} y={4} width={Math.max(c.score, 1.5)} height={6} rx={3} fill="var(--chart-1)" />}
              </svg>
            </div>
            <div className="val">
              <b>{c.score ?? '–'}</b>
              <br />
              <span className={c.band?.id === 'high' ? '' : 'muted'} style={{ fontWeight: c.band?.id === 'high' ? 700 : 400 }}>
                {c.band ? (c.band.id === 'high' ? dim.poles[0].name : c.band.id === 'low' ? dim.poles[1].name : 'Middle') : 'No data'}
              </span>
            </div>
          </div>
        );
      })}
      <p className="tiny muted" style={{ marginTop: 10 }}>
        {note ?? `0 = ${dim.poles[1].name.toLowerCase()}, 100 = very ${dim.poles[0].name.toLowerCase()}.`} Ticks at {bands.slice(1).map((b) => b.min).join(' and ')}. Not yet compared with
        population norms.
      </p>
    </div>
  );
}
