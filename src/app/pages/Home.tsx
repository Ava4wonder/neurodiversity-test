import { activeItems, itemDimensions, itemWeight } from '../../engine';
import { axes, content, extraAngles } from '../content';
import { Mascot } from '../components/Mascot';
import type { SessionState } from '../state';

interface Props {
  session: SessionState;
  onConsent: (v: boolean) => void;
  onStart: () => void;
  onResume: () => void;
  hasProgress: boolean;
  hasResults: boolean;
  onResults: () => void;
}

export function Home({ session, onConsent, onStart, onResume, hasProgress, hasResults, onResults }: Props) {
  const { testSet, typeSet, references } = content;
  const items = activeItems(content);
  const scored = items.filter((i) => itemWeight(content, i) > 0 && itemDimensions(i).length > 0).length;
  const withDoi = references.references.filter((r) => r.doi).length;

  return (
    <div>
      <section className="hero">
        <div className="mascot-parade" aria-hidden>
          {typeSet.families.map((f) => {
            const t = typeSet.types.find((x) => x.family === f.id)!;
            return (
              <div className="m" key={f.id} style={{ background: t.palette.background, width: 84, height: 84 }}>
                <Mascot mascot={f.mascot} palette={t.palette} size={74} />
              </div>
            );
          })}
        </div>
        <h1 style={{ marginTop: 26 }}>{testSet.meta.title}</h1>
        <p className="lead">
          {testSet.meta.subtitle}. Find out how you respond to sound, light, texture, temperature, stimulation, people and change. You get one of 16
          sensitivity types, one of {content.typeSet.light_types.length} light types, and a cartoon card for each.
        </p>
        <div className="row" style={{ justifyContent: 'center' }}>
          {hasResults && (
            <button className="btn secondary" onClick={onResults}>
              View my last results
            </button>
          )}
          {hasProgress && !hasResults && (
            <button className="btn secondary" onClick={onResume}>
              Resume where I left off
            </button>
          )}
          <a className="btn ghost" href="#/types">
            See all 16 types
          </a>
        </div>
      </section>

      <div className="card" style={{ margin: '28px 0' }}>
        <h2>Four angles, one code</h2>
        <p className="small muted">Like other personality-type tests, your result looks at you from several angles. Neither end of any angle is better.</p>
        <div className="grid-2">
          {axes.map((dim) => (
            <div key={dim.id} className="row" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', gap: 4 }}>
                {dim.poles.map((p) => (
                  <span key={p.name} className="axis-letter" data-on="true" style={{ width: 30, height: 30, fontSize: '1rem' }}>
                    {p.letter}
                  </span>
                ))}
              </div>
              <div>
                <b>{dim.name}</b>: {dim.poles[0].name} ↔ {dim.poles[1].name}
                <div className="small muted">{dim.question}</div>
              </div>
            </div>
          ))}
        </div>
        <p className="small muted" style={{ marginTop: 14, marginBottom: 0 }}>
          Plus {extraAngles.map((d) => d.name.toLowerCase()).join(', ')}, a sensory map (sound, light, touch, smell and taste, temperature and humidity),
          your ideal surroundings, and a detailed <b>light profile</b>: brightness, glare and flicker, warm vs cool light, daylight and evening light, which
          gives one of {content.typeSet.light_types.length} light types.
        </p>
      </div>

      <div className="grid-3" style={{ margin: '20px 0' }}>
        <div className="card">
          <div className="stat">~{testSet.meta.estimated_minutes} min</div>
          <div className="muted small">{items.length} statements, plus an optional 90-second reaction game</div>
        </div>
        <div className="card">
          <div className="stat">{scored} scored</div>
          <div className="muted small">statements, each tagged with its evidence level and sources</div>
        </div>
        <div className="card">
          <div className="stat">{references.references.length} sources</div>
          <div className="muted small">
            cited, {withDoi} DOIs checked against Crossref. See <a href="#/method">Method &amp; evidence</a>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h2>Who is this for?</h2>
          <ul className="ticks small">
            <li>People who feel a bit different: easily overloaded by noise or crowds, picky about textures or temperature, bored quickly, or drained by other people's moods.</li>
            <li>People who don't meet, and aren't looking for, a diagnosis, but want to understand their sensitivities and shape their surroundings.</li>
            <li>Anyone curious. Sensitivity is a normal trait that everyone has to some degree.</li>
          </ul>
        </div>
        <div className="card">
          <h2>Before you begin</h2>
          <ul className="ticks small" style={{ marginBottom: 16 }}>
            <li>
              <b>This is not a diagnosis</b> and no type is better than another.
            </li>
            <li>Your answers stay in this browser. Nothing is sent to a server.</li>
            <li>
              Version {testSet.meta.version} (<i>{testSet.meta.status}</i>). Not yet compared with population norms.
            </li>
          </ul>
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 16, cursor: 'pointer' }}>
            <input type="checkbox" checked={session.consent} onChange={(e) => onConsent(e.target.checked)} style={{ width: 20, height: 20, marginTop: 3, accentColor: 'var(--accent)', flex: 'none' }} />
            <span>I am {testSet.meta.min_age} or older and understand this is a self-reflection tool, not a diagnosis.</span>
          </label>
          <button className="btn" disabled={!session.consent} onClick={onStart} style={{ width: '100%' }}>
            {hasProgress ? 'Start again from the beginning' : 'Start the test'}
          </button>
        </div>
      </div>
    </div>
  );
}
