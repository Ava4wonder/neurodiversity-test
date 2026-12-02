import { useMemo, useRef, useState } from 'react';
import { runScoring, type Report } from '../../engine';
import { axes, content, dimById, extraAngles, familyById, itemById, lightTypeById, typeById } from '../content';
import { AxisBar } from '../components/AxisBar';
import { Cite, EvidenceBadge } from '../components/Citations';
import { StatusIcon } from '../components/Icons';
import { SensoryMap } from '../components/SensoryMap';
import { Surroundings } from '../components/Surroundings';
import { LightProfile } from '../components/LightProfile';
import { TypeCard } from '../components/TypeCard';
import { downloadJson, downloadSvgAsPng } from '../lib/download';
import { extraLabels, leanPole } from '../lib/profile';
import type { SessionState } from '../state';

interface Props {
  session: SessionState;
  update: (fn: (s: SessionState) => SessionState) => void;
  onRetake: () => void;
  onStart: () => void;
}

const SELF_ID = ['ADHD', 'Autism', 'Dyslexia', 'Dyspraxia / DCD', 'Highly sensitive (self-identified)', 'Other neurodivergence', 'None', 'Prefer not to say'];
const AGE_BANDS = ['', '16-17', '18-24', '25-34', '35-44', '45-54', '55-64', '65+'];
const RULE_LABEL: Record<string, string> = {
  attention_checks: 'Attention checks',
  consistency: 'Consistency',
  straightlining: 'Answer variety',
  speed: 'Response speed',
};

export function Results({ session, update, onRetake, onStart }: Props) {
  const cardRef = useRef<SVGSVGElement>(null);
  const [busy, setBusy] = useState(false);
  const answered = Object.keys(session.responses).length;

  const report: Report | null = useMemo(() => {
    if (answered < 10) return null;
    return runScoring(
      content,
      { responses: session.responses, timings: session.timings, presentedOrder: session.presentedOrder, tasks: session.tasks },
      session.completedAt ? new Date(session.completedAt) : new Date(),
    );
  }, [session, answered]);

  if (!report) {
    return (
      <div className="narrow card" style={{ textAlign: 'center' }}>
        <h2>No results yet</h2>
        <p className="muted">Take the test to see your sensitivity type, your four angles and your ideal surroundings.</p>
        <button className="btn" onClick={onStart}>
          Go to the start page
        </button>
      </div>
    );
  }

  const { classification: cls, validity, dimensions } = report;
  const type = cls.typeId ? typeById.get(cls.typeId)! : content.typeSet.types[0];
  const family = familyById.get(type.family);
  const neighbour = cls.neighbourTypeId ? typeById.get(cls.neighbourTypeId) : null;
  const neighbourDim = cls.neighbourAxis ? dimById.get(cls.neighbourAxis) : null;
  const scoreOf = (id: string) => dimensions.find((d) => d.dimensionId === id)!;
  const senses = scoreOf('SNS');
  const date = new Date(report.generatedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  const gng = session.tasks.GNG;
  const balancedAxes = cls.letters.filter((l) => l.borderline).map((l) => dimById.get(l.dimensionId)!);

  const downloadCard = async () => {
    if (!cardRef.current) return;
    setBusy(true);
    try {
      await downloadSvgAsPng(cardRef.current, `sensitivity-type-${type.code.toLowerCase()}.png`, 2);
    } finally {
      setBusy(false);
    }
  };

  const exportResearch = () =>
    downloadJson(
      {
        format: 'nd-test-research-export/v2',
        exportedAt: new Date().toISOString(),
        versions: report.versions,
        presentedOrder: session.presentedOrder,
        responses: session.responses,
        timings: session.timings,
        tasks: session.tasks,
        research: session.research,
        summary: {
          code: cls.code,
          lightCode: report.light.code,
          typeId: cls.typeId,
          dimensions: Object.fromEntries(dimensions.map((d) => [d.dimensionId, d.score])),
          channels: Object.fromEntries(senses.channels.map((c) => [c.channelId, c.score])),
          validity: validity.status,
        },
      },
      `nd-test-export-${new Date().toISOString().slice(0, 10)}.json`,
    );

  const toggleDx = (dx: string) =>
    update((s) => {
      const has = s.research.diagnoses.includes(dx);
      return { ...s, research: { ...s.research, diagnoses: has ? s.research.diagnoses.filter((d) => d !== dx) : [...s.research.diagnoses, dx] } };
    });

  return (
    <div>
      {validity.status !== 'ok' && (
        <div className={`notice ${validity.status}`} role="alert" style={{ marginBottom: 20 }}>
          <StatusIcon status={validity.status} />
          <div>
            <b>{validity.status === 'invalid' ? 'These results may not reflect you' : 'Read these results with some caution'}.</b>{' '}
            {validity.rules
              .filter((r) => r.status !== 'ok')
              .map((r) => `${RULE_LABEL[r.rule]}: ${r.detail}`)
              .join(' ')}{' '}
            {validity.status === 'invalid' && (
              <button className="btn small secondary no-print" onClick={onRetake} style={{ marginLeft: 6 }}>
                Retake
              </button>
            )}
          </div>
        </div>
      )}

      {/* ------------------------------------------------ hero */}
      <section className="result-hero">
        <div className="typecard-wrap">
          <TypeCard
            ref={cardRef}
            type={type}
            axisScores={axes.map((d) => ({ id: d.id, score: scoreOf(d.id).score, borderline: scoreOf(d.id).borderline }))}
            extras={extraLabels(dimensions)}
            lightType={report.light.typeId ? lightTypeById.get(report.light.typeId) : undefined}
            date={date}
            version={report.versions.testSet}
          />
          <div className="row no-print" style={{ marginTop: 14, justifyContent: 'center' }}>
            <button className="btn small" onClick={downloadCard} disabled={busy}>
              {busy ? 'Preparing…' : 'Download card (PNG)'}
            </button>
            <button className="btn small secondary" onClick={() => window.print()}>
              Print / save as PDF
            </button>
          </div>
        </div>
        <div>
          <span className="eyebrow">Your sensitivity type · {family?.name}</span>
          <h1 style={{ marginTop: 6, marginBottom: 4 }}>{type.name}</h1>
          <div className="code-letters" aria-label={`Code ${cls.displayCode}`}>
            {cls.letters.map((l) => {
              const dim = dimById.get(l.dimensionId)!;
              return (
                <div key={l.dimensionId} className={`cl ${l.borderline ? 'balanced' : ''}`}>
                  <b>{l.borderline ? l.letter.toLowerCase() : l.letter}</b>
                  <span>{dim.poles[l.poleIndex].name}</span>
                </div>
              );
            })}
          </div>
          <p style={{ fontSize: '1.15rem' }} className="muted">
            {type.tagline}
          </p>
          <div className="row" style={{ marginBottom: 14 }}>
            <span className="chip accent">{cls.confidence.label}</span>
            {report.tasksCompleted.length > 0 && <span className="chip">Includes reaction task</span>}
          </div>
          <p>{type.summary}</p>
          {balancedAxes.length > 0 && neighbour && neighbourDim && (
            <div className="notice small" style={{ margin: '14px 0' }}>
              <div>
                <b>Balanced on {balancedAxes.map((d) => d.name).join(' and ')}.</b> You sit close to the middle there, so you have a bit of both poles.
                On another day you might come out as your neighbour type, <b>{neighbour.name}</b> ({neighbour.code}). Lower-case letters mark balanced angles.
              </div>
            </div>
          )}
          <p className="small muted">
            {family?.description} <Cite refs={type.refs} />
          </p>
        </div>
      </section>

      {/* ------------------------------------------------ four angles */}
      <div className="card" style={{ marginTop: 28 }}>
        <h2>Your four angles</h2>
        <p className="muted small">
          Each angle is a scale between two poles, and neither end is better. The letter shows which side you lean to; the % shows how far.{' '}
          <Cite refs={content.scoring.type_code.refs} />
        </p>
        {axes.map((dim) => {
          const d = scoreOf(dim.id);
          const pole = leanPole(d);
          return (
            <div className="angle-panel" key={dim.id}>
              <AxisBar dim={dim} score={d} />
              {pole && (
                <div className="grid-3 small" style={{ marginTop: 14 }}>
                  <div>
                    <div className="eyebrow">{d.borderline ? 'A bit of both' : pole.short}</div>
                    <p style={{ margin: '4px 0 0' }}>{d.borderline ? `You sit near the middle between ${dim.poles[0].name} and ${dim.poles[1].name}. ${dim.poles[0].short} ${dim.poles[1].short}` : pole.description}</p>
                  </div>
                  <div>
                    <div className="eyebrow">Strengths</div>
                    <ul className="ticks" style={{ marginTop: 4 }}>
                      {(d.borderline ? [dim.poles[0].strengths[0], dim.poles[1].strengths[0]] : pole.strengths).map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="eyebrow">Watch out for · Try</div>
                    <ul className="ticks" style={{ marginTop: 4 }}>
                      {(d.borderline ? [dim.poles[0].watch_outs[0], dim.poles[1].watch_outs[0]] : pole.watch_outs).map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                      {!d.borderline && <li>{pole.tips[0]}</li>}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <LightProfile report={report} responses={session.responses} />

      <div className="grid-2" style={{ marginTop: 20 }}>
        <div className="card">
          <h2>Three extra angles</h2>
          <p className="muted small">Not part of your code, but useful for planning your day.</p>
          {extraAngles.map((dim) => {
            const d = scoreOf(dim.id);
            const pole = leanPole(d);
            return (
              <div key={dim.id} style={{ marginTop: 16 }}>
                <AxisBar dim={dim} score={d} />
                {pole && <p className="small muted" style={{ margin: '6px 0 0' }}>{d.borderline ? 'You sit near the middle on this angle.' : pole.description}</p>}
              </div>
            );
          })}
        </div>
        <div className="card">
          <h2>Your sensory map</h2>
          <p className="muted small">
            Your Senses angle split into five channels. <Cite refs={dimById.get('SNS')?.refs.slice(0, 3)} />
          </p>
          <SensoryMap senses={senses} />
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <h2>Your ideal surroundings</h2>
        <p className="muted small">Practical settings that suit your profile, based on your sensory channels, your angles and your direct preference answers.</p>
        <Surroundings dims={dimensions} responses={session.responses} lightTypeId={report.light.typeId} />
      </div>

      {cls.supportNote && (
        <div className="notice small" style={{ marginTop: 20 }}>
          <div>{content.scoring.support_note.text}</div>
        </div>
      )}

      {/* ------------------------------------------------ traceability */}
      <div className="card" style={{ marginTop: 20 }}>
        <h2>How your result was calculated</h2>
        <p className="muted small">
          Every number above traces back to your answers and the published <a href="#/method">content files and scoring rules</a>. Test set v
          {report.versions.testSet} · type set v{report.versions.typeSet} · scoring v{report.versions.scoring}.
        </p>

        <details className="disclose">
          <summary>From scores to your code ({cls.displayCode})</summary>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Angle</th>
                  <th className="num">Score (→ first pole)</th>
                  <th>Letter</th>
                  <th className="num">Clarity</th>
                  <th>Band</th>
                </tr>
              </thead>
              <tbody>
                {cls.letters.map((l) => {
                  const d = scoreOf(l.dimensionId);
                  const dim = dimById.get(l.dimensionId)!;
                  return (
                    <tr key={l.dimensionId}>
                      <td>
                        {dim.name} ({dim.poles[0].letter}/{dim.poles[1].letter})
                      </td>
                      <td className="num">{d.score ?? '–'}</td>
                      <td>
                        <b>{l.borderline ? l.letter.toLowerCase() : l.letter}</b> {dim.poles[l.poleIndex].name}
                      </td>
                      <td className="num">{d.clarity ?? '–'}</td>
                      <td>{d.clarityBand?.label}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="tiny muted">
              Letter = first pole if score ≥ {content.scoring.type_code.midpoint}. Clarity = distance from the midpoint, 0–100. Balanced if clarity &lt;{' '}
              {content.scoring.type_code.borderline_clarity} (within ±{content.scoring.type_code.borderline_clarity / 2} points), which is roughly the measurement
              error. The neighbour type flips your least-clear angle.
            </p>
          </div>
        </details>

        <details className="disclose">
          <summary>From scores to your light code ({report.light.displayCode})</summary>
          <div className="table-wrap">
            <table className="data">
              <tbody>
                {report.light.letters.map((l) => {
                  const d = scoreOf(l.dimensionId);
                  const dim = dimById.get(l.dimensionId)!;
                  return (
                    <tr key={l.dimensionId}>
                      <td>
                        {dim.name} ({dim.poles[0].letter}/{dim.poles[1].letter})
                      </td>
                      <td className="num">{d.score ?? '–'}</td>
                      <td>
                        <b>{l.borderline ? l.letter.toLowerCase() : l.letter}</b> {dim.poles[l.poleIndex].name}
                      </td>
                      <td className="num">clarity {d.clarity ?? '–'}</td>
                      <td>{d.clarityBand?.label}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="tiny muted">Same rules as the main code, applied to the light axes (scoring.yaml → light_code).</p>
          </div>
        </details>

        <details className="disclose">
          <summary>Response quality checks</summary>
          <div className="table-wrap">
            <table className="data">
              <tbody>
                {validity.rules.map((r) => (
                  <tr key={r.rule}>
                    <td style={{ width: 28 }}>
                      <StatusIcon status={r.status} />
                    </td>
                    <td>
                      <b>{RULE_LABEL[r.rule]}</b> ({r.status})
                    </td>
                    <td>{r.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="tiny muted">
              Rules from the careless-responding literature <Cite refs={content.scoring.validity.refs} />.
            </p>
          </div>
        </details>

        {gng && (
          <details className="disclose">
            <summary>Reaction task</summary>
            <div>
              <table className="data">
                <tbody>
                  <tr>
                    <td>Missed green circles (omission rate)</td>
                    <td className="num">{(gng.omission_rate * 100).toFixed(0)}%</td>
                  </tr>
                  <tr>
                    <td>Reaction-time variability (CV)</td>
                    <td className="num">{gng.rt_cv.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td>Mean reaction time</td>
                    <td className="num">{gng.rt_mean_ms} ms</td>
                  </tr>
                  <tr>
                    <td>Responses to the red square (commission rate, not scored)</td>
                    <td className="num">{(gng.commission_rate * 100).toFixed(0)}%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </details>
        )}

        {dimensions.map((d) => {
          const dim = dimById.get(d.dimensionId)!;
          return (
            <details className="disclose" key={d.dimensionId}>
              <summary>
                {dim.name}: {d.score ?? 'insufficient data'}{' '}
                <span className="muted small" style={{ fontWeight: 400 }}>
                  (toward {dim.poles[0].name}; {d.answered}/{d.total} items answered)
                </span>
              </summary>
              <div className="table-wrap">
                <table className="data">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Statement</th>
                      <th>Evidence</th>
                      <th className="num">Answer</th>
                      <th className="num">Keyed</th>
                      <th className="num">Weight</th>
                    </tr>
                  </thead>
                  <tbody>
                    {d.items.map((t) => {
                      const it = itemById.get(t.itemId)!;
                      return (
                        <tr key={t.itemId} style={{ opacity: t.weight > 0 ? 1 : 0.55 }}>
                          <td>{t.itemId}</td>
                          <td>
                            {it.text}
                            <span className="tiny muted">
                              {' '}
                              (points toward {t.keying === 'reverse' ? dim.poles[1].name : t.keying === 'option' ? 'option score' : dim.poles[0].name}
                              {t.channel ? ` · ${t.channel}` : ''})
                            </span>
                          </td>
                          <td>
                            <EvidenceBadge level={t.evidence} />
                          </td>
                          <td className="num">{t.raw ?? '–'}</td>
                          <td className="num">{t.keyed ?? '–'}</td>
                          <td className="num">{t.weight}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <p className="tiny muted">
                  Score = 100 × weighted mean of keyed answers / 4 = <b>{d.questionnaireScore ?? 'n/a'}</b>
                  {d.taskContributions.length > 0 &&
                    `; blended with task metrics (${d.taskContributions.map((t) => `${t.metric} → ${t.taskScore.toFixed(0)} × ${t.weight}`).join(', ')}) = ${d.score}`}
                  .
                </p>
              </div>
            </details>
          );
        })}
      </div>

      {/* ------------------------------------------------ research export */}
      <div className="card no-print" style={{ marginTop: 20 }}>
        <h2>Help improve the test (optional)</h2>
        <p className="small muted">
          The test becomes more trustworthy as we collect pilot data. You can download an anonymous export of your answers to share with the research
          team. The optional questions below only go into that file. Nothing is uploaded automatically.
        </p>
        <div className="grid-2">
          <div>
            <div className="eyebrow" style={{ marginBottom: 6 }}>
              Do any of these describe you? (optional, diagnosed or self-identified)
            </div>
            <div className="row" style={{ gap: 8 }}>
              {SELF_ID.map((dx) => (
                <label key={dx} className="chip" style={{ cursor: 'pointer', fontWeight: 400 }}>
                  <input type="checkbox" checked={session.research.diagnoses.includes(dx)} onChange={() => toggleDx(dx)} style={{ accentColor: 'var(--accent)' }} />
                  {dx}
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className="eyebrow" htmlFor="age">
              Age band (optional)
            </label>
            <div>
              <select
                id="age"
                value={session.research.ageBand}
                onChange={(e) => update((s) => ({ ...s, research: { ...s.research, ageBand: e.target.value } }))}
                style={{ marginTop: 6, padding: 8, borderRadius: 8, border: '1px solid var(--line-strong)', background: 'var(--surface)', color: 'var(--ink)', font: 'inherit' }}
              >
                {AGE_BANDS.map((a) => (
                  <option key={a} value={a}>
                    {a || 'Prefer not to say'}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <div className="row" style={{ marginTop: 16 }}>
          <button className="btn secondary" onClick={exportResearch}>
            Download research export (JSON)
          </button>
          <button className="btn ghost" onClick={onRetake}>
            Retake the test
          </button>
          <a className="btn ghost" href="#/types">
            Explore all 16 types
          </a>
        </div>
      </div>

      <div className="notice small" style={{ marginTop: 20 }}>
        <div>
          <b>About this profile.</b> It describes everyday sensitivities and preferences; it is not a diagnosis and no type is better than another. If
          sensitivities make work, study or daily life hard, an occupational therapist, psychologist or doctor can help. If you're in distress, contact
          your local emergency or crisis service.
        </div>
      </div>
    </div>
  );
}
