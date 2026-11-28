import { axes, content, extraAngles } from '../content';
import { Mascot } from '../components/Mascot';
import { MiniType } from '../components/MiniType';

/** Gallery of all 16 types, grouped by family, with the four angles explained. */
export function Types({ myTypeId }: { myTypeId?: string | null }) {
  const { families, types } = content.typeSet;
  return (
    <div>
      <h1>The 16 sensitivity types</h1>
      <p className="muted" style={{ maxWidth: 760 }}>
        Your type is a 4-letter code: one letter for each angle. The first two letters (Senses and Stimulation) set your family and mascot. The badges
        show the other two: a heart (Attuned) or shield (Buffered), and a sprout (Rooted) or paper plane (Open).
      </p>

      <div className="card">
        <h2>The four angles</h2>
        <div className="grid-2">
          {axes.map((dim) => (
            <div key={dim.id} className="angle-panel" style={{ marginTop: 0 }}>
              <div className="eyebrow">{dim.name}</div>
              <p className="small muted" style={{ margin: '4px 0 10px' }}>
                {dim.question}
              </p>
              <div className="grid-2 small" style={{ gap: 10 }}>
                {dim.poles.map((p) => (
                  <div key={p.name}>
                    <span className="axis-letter" data-on="true">
                      {p.letter}
                    </span>
                    <b>{p.name}</b>
                    <div className="muted">{p.short}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="small muted" style={{ marginTop: 14, marginBottom: 0 }}>
          Plus three extra angles shown in every report: {extraAngles.map((d) => `${d.name} (${d.poles[0].name} ↔ ${d.poles[1].name})`).join(', ')}.
        </p>
      </div>

      {families.map((f) => (
        <div className="card" key={f.id}>
          <div className="row" style={{ gap: 14, marginBottom: 12, flexWrap: 'nowrap' }}>
            <Mascot mascot={f.mascot} palette={types.find((t) => t.family === f.id)!.palette} size={56} />
            <div>
              <h2 style={{ margin: 0 }}>
                {f.name} <span className="muted small">({Object.values(f.letters).join('')}··)</span>
              </h2>
              <div className="small muted">{f.description}</div>
            </div>
          </div>
          <div className="mini-types">
            {types
              .filter((t) => t.family === f.id)
              .map((t) => (
                <MiniType key={t.id} type={t} highlight={t.id === myTypeId} />
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}
