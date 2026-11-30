import { activeItems, formatOf, itemDimensions, itemWeight } from '../../engine';
import { content, dimById, familyById, mascotFor, refByKey } from '../content';
import { LightEmblem } from '../components/LightEmblem';
import { Cite, EvidenceBadge } from '../components/Citations';
import { Mascot } from '../components/Mascot';
import { formatReference, refLink } from '../lib/format';

export function Method() {
  const { testSet, typeSet, scoring, references } = content;
  const items = activeItems(content);
  const cfg = scoring.type_code;
  const counts = { established: 0, emerging: 0, exploratory: 0 } as Record<string, number>;
  items.forEach((i) => counts[i.evidence.level]++);
  const files = [
    { file: 'docs/01-question-bank-design-guidelines.md', role: 'Question Bank Design Guidelines', version: testSet.meta.guidelines_version, status: 'draft' },
    { file: 'content/test-set.yaml', role: 'Test Set (angles, items, task)', version: testSet.meta.version, status: testSet.meta.status },
    { file: 'content/type-set.yaml', role: 'Type Set (16 codes, families, texts)', version: typeSet.meta.version, status: typeSet.meta.status },
    { file: 'content/scoring.yaml', role: 'Scoring Mechanism (parameters)', version: scoring.meta.version, status: scoring.meta.status },
    { file: 'content/references.yaml', role: 'Evidence base (bibliography)', version: references.meta.version, status: `${references.references.length} refs` },
  ];

  return (
    <div>
      <h1>Method &amp; evidence</h1>
      <p className="muted" style={{ maxWidth: 760 }}>
        This page is generated from the same content files the test uses, so it always matches the version you took. Everything that decides your result is
        listed here: the dimensions, every question with its evidence, the type prototypes, the scoring parameters and the {references.references.length}{' '}
        references.
      </p>

      <div className="card">
        <h2>Traceable source files</h2>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Document</th>
                <th>File in the repository</th>
                <th>Version</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {files.map((f) => (
                <tr key={f.file}>
                  <td>{f.role}</td>
                  <td>
                    <code>{f.file}</code>
                  </td>
                  <td>{f.version}</td>
                  <td>{f.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h3 style={{ marginTop: 18 }}>Iteration loop</h3>
        <ol className="small" style={{ margin: 0, paddingLeft: '1.2em' }}>
          <li>Write or revise items following the design guidelines; cite evidence for each.</li>
          <li>
            <code>npm run validate</code> enforces the guideline rules (coverage, keying, evidence, citations, versions).
          </li>
          <li>
            <code>npm run verify-refs</code> checks every DOI against Crossref.
          </li>
          <li>
            <code>npm run simulate</code> checks code recovery, retest stability of the code, and that validity rules catch careless responding.
          </li>
          <li>Expert review (content validity), cognitive interviews, then pilot data collection via research exports.</li>
          <li>
            <code>npm run analyze</code> computes reliability and item statistics, then revise, bump versions and log changes.
          </li>
        </ol>
      </div>

      <div className="card">
        <h2>Angles</h2>
        <p className="small muted">Every angle is bipolar; scores run 0-100 toward the first pole. The four axes form the type code; three extra angles are shown alongside it.</p>
        <div className="grid-3">
          {testSet.dimensions.map((d) => (
            <div key={d.id} style={{ border: '1px solid var(--line)', borderRadius: 12, padding: 14 }}>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <b>{d.name}</b>
                <span className="chip">
                  {d.module === 'light' ? 'light · ' : ''}
                  {d.role === 'axis' ? `axis · ${d.poles[0].letter}/${d.poles[1].letter}` : 'extra angle'}
                </span>
              </div>
              <div className="small" style={{ margin: '6px 0' }}>
                <b>{d.poles[0].name}</b> ↔ <b>{d.poles[1].name}</b>
              </div>
              <p className="small muted" style={{ margin: '6px 0' }}>
                {d.construct}
              </p>
              {d.channels && <div className="tiny">Channels: {d.channels.map((c) => c.name).join(', ')}</div>}
              <div className="tiny" style={{ marginTop: 6 }}>
                <Cite refs={d.refs} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2>Question bank</h2>
        <p className="small muted">
          {items.length} items: {counts.established} established, {counts.emerging} emerging, {counts.exploratory} exploratory. Evidence level sets the
          scoring weight ({Object.entries(scoring.dimension_scoring.evidence_weights)
            .map(([k, v]) => `${k} ${v}`)
            .join(', ')}
          ). All wording is original; sources support the construct, not the exact phrasing.
        </p>
        {[...testSet.dimensions.map((d) => ({ id: d.id, label: `${d.name}: ${d.poles[0].name} ↔ ${d.poles[1].name}` })), { id: '_desc', label: 'Descriptive only (not scored)' }].map((g) => {
          const groupItems = items.filter((i) =>
            g.id === '_desc' ? itemDimensions(i).length === 0 : (i.dimension ?? itemDimensions(i)[0]) === g.id,
          );
          if (!groupItems.length) return null;
          return (
            <details className="disclose" key={g.id}>
              <summary>
                {g.label} · {groupItems.length} items
              </summary>
              <div className="table-wrap">
                <table className="data">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Statement</th>
                      <th>Format</th>
                      <th>Evidence</th>
                      <th>Basis &amp; sources</th>
                    </tr>
                  </thead>
                  <tbody>
                    {groupItems.map((i) => (
                      <tr key={i.id}>
                        <td>{i.id}</td>
                        <td>
                          {i.text}
                          <div className="tiny muted">
                            {i.facet}
                            {i.dimension && i.keyed ? ` · points toward ${dimById.get(i.dimension)!.poles[i.keyed === 'reverse' ? 1 : 0].name}` : ''}
                            {i.channel ? ` · ${i.channel}` : ''}
                            {itemDimensions(i).length > 1 ? ` · feeds ${itemDimensions(i).join(', ')}` : ''}
                          </div>
                        </td>
                        <td>{formatOf(i)}</td>
                        <td>
                          <EvidenceBadge level={i.evidence.level} />
                          <div className="tiny muted">weight {itemWeight(content, i)}</div>
                        </td>
                        <td className="small">
                          {i.evidence.basis} <Cite refs={i.evidence.refs} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          );
        })}
      </div>

      <div className="card">
        <h2>Type set</h2>
        <p className="small muted">
          Code order: {cfg.axes.map((a) => dimById.get(a)?.name).join(' · ')}. All {typeSet.types.length} letter combinations map to exactly one type. Families
          follow the first two letters.
        </p>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th />
                <th>Code</th>
                <th>Type</th>
                <th>Family</th>
                <th>Sources</th>
              </tr>
            </thead>
            <tbody>
              {typeSet.types.map((t) => (
                <tr key={t.id}>
                  <td style={{ width: 44 }}>
                    <div style={{ background: t.palette.background, borderRadius: 10, width: 40, height: 40, display: 'grid', placeItems: 'center' }}>
                      <Mascot mascot={mascotFor(t)} palette={t.palette} size={36} />
                    </div>
                  </td>
                  <td>
                    <b>{t.code}</b>
                  </td>
                  <td>
                    <b>{t.name}</b>
                    <div className="tiny muted">{t.tagline}</div>
                  </td>
                  <td className="small">{familyById.get(t.family)?.name}</td>
                  <td>
                    <Cite refs={t.refs} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h2>Light types</h2>
        <p className="small muted">
          Light code order: {scoring.light_code.axes.map((a) => dimById.get(a)?.name).join(' · ')}. All {typeSet.light_types.length} combinations map to exactly one
          light type.
        </p>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th />
                <th>Code</th>
                <th>Light type</th>
                <th>Home set-up</th>
                <th>Sources</th>
              </tr>
            </thead>
            <tbody>
              {typeSet.light_types.map((t) => (
                <tr key={t.id}>
                  <td style={{ width: 44 }}>
                    <div style={{ background: t.palette.background, borderRadius: 10, width: 40, height: 40, display: 'grid', placeItems: 'center' }}>
                      <LightEmblem emblem={t.emblem} palette={t.palette} size={36} />
                    </div>
                  </td>
                  <td>
                    <b>{t.code}</b>
                  </td>
                  <td>
                    <b>{t.name}</b>
                    <div className="tiny muted">{t.tagline}</div>
                  </td>
                  <td className="small">{t.setup.home}</td>
                  <td>
                    <Cite refs={t.refs} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h2>Scoring mechanism</h2>
        <div className="grid-2 small">
          <div>
            <h3>1. Items → angle score</h3>
            <p>
              Each answer is keyed toward an angle's first pole (reverse items flipped: keyed = 4 − answer; choice options carry their own keyed values).
              The angle score is 100 × the evidence-weighted mean of keyed answers ÷ 4, from 0 (second pole) to 100 (first pole). At least{' '}
              {scoring.dimension_scoring.min_answered_ratio * 100}% of the scored items must be answered. Senses also gets channel sub-scores.
            </p>
            <h3>2. Reaction task (optional)</h3>
            <p>
              {scoring.task_integration.contributions.map((c) => `${c.metric} → ${c.dimension} (weight ${c.weight}, mapped ${c.from[0]}–${c.from[1]} → 0–100)`).join('; ')}.{' '}
              <Cite refs={scoring.task_integration.refs} />
            </p>
          </div>
          <div>
            <h3>3. Type code</h3>
            <p>
              Letter = first pole if score ≥ {cfg.midpoint}. Clarity = distance from the midpoint (0–100): {cfg.clarity_bands.map((b) => `${b.label} ≥ ${b.min}`).join(' · ')}.
              Angles with clarity &lt; {cfg.borderline_clarity} are <i>balanced</i>: shown in lower case, with the neighbour type named. <Cite refs={cfg.refs} />
            </p>
            <h3>4. Validity</h3>
            <p>
              Attention checks, {scoring.validity.consistency_pairs.pairs.length} opposite-keyed consistency pairs, straight-lining (run ≥{' '}
              {scoring.validity.straightlining.max_identical_run} or SD &lt; {scoring.validity.straightlining.min_response_sd}), and speed (median &lt;{' '}
              {scoring.validity.speed.caution_median_seconds_per_item} s per item). <Cite refs={scoring.validity.refs} />
            </p>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>References</h2>
        <p className="small muted">
          {references.references.filter((r) => r.doi).length} of {references.references.length} references have a DOI, each checked against Crossref with{' '}
          <code>npm run verify-refs</code>.
        </p>
        <ol className="small" style={{ paddingLeft: '1.4em' }}>
          {references.references.map((r) => (
            <li key={r.key} id={`ref-${r.key}`} style={{ marginBottom: 8 }}>
              {formatReference(r)}{' '}
              {refLink(r) && (
                <a href={refLink(r)} target="_blank" rel="noreferrer">
                  {r.doi ? `doi:${r.doi}` : r.url}
                </a>
              )}
              <div className="tiny muted">
                [{r.key}] {r.supports}
              </div>
            </li>
          ))}
        </ol>
        {refByKey.size === 0 && <p>No references loaded.</p>}
      </div>
    </div>
  );
}
