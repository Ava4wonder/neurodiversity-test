import { useMemo, useState } from 'react';
import { bandFor, clarityOf, classifyAxes, classifyLight, codeConfigFor, type DimensionScore } from '../../engine';
import { axes, content, dimById, lightAxes, lightTypeById, typeById } from '../content';
import { LightCard } from '../components/LightCard';
import { AxisBar } from '../components/AxisBar';
import { TypeCard } from '../components/TypeCard';
import { demoSession } from '../lib/demo';
import { extraLabels } from '../lib/profile';
import type { SessionState } from '../state';

/** Scoring playground: move angle scores and watch the code respond. */
export function Lab({ onDemo }: { onDemo: (s: SessionState) => void }) {
  const dims = content.testSet.dimensions;
  const [scores, setScores] = useState<Record<string, number>>(() => Object.fromEntries(dims.map((d) => [d.id, 50])));
  const [demoType, setDemoType] = useState(content.typeSet.types[0].id);
  const [demoLight, setDemoLight] = useState('');

  const dimScores: DimensionScore[] = useMemo(
    () =>
      dims.map((d) => {
        const s = scores[d.id];
        const cfg = codeConfigFor(content, d);
        const clarity = Math.round(clarityOf(s, cfg.midpoint));
        return {
          dimensionId: d.id,
          questionnaireScore: s,
          score: s,
          leaning: s >= cfg.midpoint ? 0 : 1,
          clarity,
          clarityBand: bandFor(clarity, cfg.clarity_bands),
          borderline: clarity < cfg.borderline_clarity,
          answered: 1,
          total: 1,
          sufficient: true,
          percentile: null,
          items: [],
          channels: [],
          taskContributions: [],
        };
      }),
    [scores, dims],
  );
  const cls = useMemo(() => classifyAxes(content, dimScores), [dimScores]);
  const lightCls = useMemo(() => classifyLight(content, dimScores), [dimScores]);
  const lightType = lightTypeById.get(lightCls.typeId ?? '') ?? content.typeSet.light_types[0];
  const type = typeById.get(cls.typeId ?? '') ?? content.typeSet.types[0];

  return (
    <div>
      <h1>Scoring lab</h1>
      <p className="muted" style={{ maxWidth: 760 }}>
        A sandbox for iterating on <code>content/type-set.yaml</code> and <code>content/scoring.yaml</code>. Move the angle scores (0 = second pole, 100 = first
        pole) and watch the code, the balanced letters and the neighbour type respond, or generate a synthetic respondent to preview a full report.
      </p>
      <div className="result-hero">
        <div className="typecard-wrap">
          <TypeCard
            type={type}
            axisScores={dimScores.filter((d) => axes.some((a) => a.id === d.dimensionId)).map((d) => ({ id: d.dimensionId, score: d.score, borderline: d.borderline }))}
            extras={extraLabels(dimScores)}
            lightType={lightType}
            version={content.testSet.meta.version}
            date="preview"
          />
          <div style={{ marginTop: 16 }}>
            <LightCard
              type={lightType}
              axisScores={lightAxes.map((d) => ({ id: d.id, score: scores[d.id], borderline: dimScores.find((x) => x.dimensionId === d.id)!.borderline }))}
              version={content.testSet.meta.version}
            />
          </div>
        </div>
        <div>
          <div className="card">
            <h2>
              {type.name} <span className="chip">{cls.displayCode}</span> <span className="chip accent">{cls.confidence.label}</span>
            </h2>
            {cls.neighbourTypeId && (
              <p className="small muted">
                Neighbour type (least-clear angle {dimById.get(cls.neighbourAxis!)?.name} flipped): {typeById.get(cls.neighbourTypeId)?.name}
              </p>
            )}
            {dims.map((d) => (
              <div key={d.id} style={{ marginTop: 14 }}>
                {d.id === lightAxes[0].id && <h3 style={{ marginTop: 24 }}>Light profile · {lightType.name} ({lightCls.displayCode})</h3>}
                <AxisBar dim={d} score={dimScores.find((x) => x.dimensionId === d.id)!} />
                <input
                  aria-label={`${d.name} score`}
                  type="range"
                  min={0}
                  max={100}
                  value={scores[d.id]}
                  onChange={(e) => setScores((s) => ({ ...s, [d.id]: Number(e.target.value) }))}
                  style={{ width: '100%', accentColor: 'var(--accent)', direction: 'rtl' }}
                />
              </div>
            ))}
          </div>
          <div className="card">
            <h2>Preview a full report</h2>
            <p className="small muted">Generates synthetic answers that lean toward a type. This replaces your current answers in this browser.</p>
            <div className="row">
              <select
                value={demoType}
                onChange={(e) => setDemoType(e.target.value)}
                style={{ padding: 8, borderRadius: 8, font: 'inherit', background: 'var(--surface)', color: 'var(--ink)', border: '1px solid var(--line-strong)' }}
              >
                {content.typeSet.types.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.code} · {t.name}
                  </option>
                ))}
              </select>
              <select
                aria-label="Light type"
                value={demoLight}
                onChange={(e) => setDemoLight(e.target.value)}
                style={{ padding: 8, borderRadius: 8, font: 'inherit', background: 'var(--surface)', color: 'var(--ink)', border: '1px solid var(--line-strong)' }}
              >
                <option value="">Random light type</option>
                {content.typeSet.light_types.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.code} · {t.name}
                  </option>
                ))}
              </select>
              <button className="btn" onClick={() => onDemo(demoSession(demoType, 7, demoLight || undefined))}>
                Generate &amp; view report
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
