import { useRef, useState } from 'react';
import type { Report, Responses } from '../../engine';
import { content, dimById, lightAngles, lightAxes, lightTypeById } from '../content';
import { downloadSvgAsPng } from '../lib/download';
import { leanPole } from '../lib/profile';
import { AxisBar } from './AxisBar';
import { Cite } from './Citations';
import { TopicIcon } from './Icons';
import { LightCard } from './LightCard';
import { LightScene } from './LightScene';
import { SensoryMap } from './SensoryMap';

/** "Your light profile": light type, three light axes, light sensitivity map, daylight/evening angles and ideal lighting. */
export function LightProfile({ report, responses }: { report: Report; responses: Responses }) {
  const cardRef = useRef<SVGSVGElement>(null);
  const [busy, setBusy] = useState(false);
  const cls = report.light;
  const type = cls.typeId ? lightTypeById.get(cls.typeId)! : content.typeSet.light_types[0];
  const neighbour = cls.neighbourTypeId ? lightTypeById.get(cls.neighbourTypeId) : null;
  const scoreOf = (id: string) => report.dimensions.find((d) => d.dimensionId === id)!;
  const glare = scoreOf('GLR');
  const glareDef = dimById.get('GLR')!;
  const balanced = cls.letters.filter((l) => l.borderline).map((l) => dimById.get(l.dimensionId)!);

  const picks = content.testSet.items
    .filter((i) => i.format === 'image_choice' && typeof responses[i.id] === 'number')
    .map((i) => ({ item: i, option: i.options![responses[i.id]] }))
    .filter((p) => p.option?.image);
  const sun = scoreOf('SUN');
  const eve = scoreOf('EVE');
  const highChannels = glare.channels.filter((c) => c.band?.id === 'high');
  const ideal: { icon: string; title: string; text: string; list?: string[] }[] = [
    { icon: 'home', title: 'At home', text: type.setup.home },
    { icon: 'work', title: 'Work & study', text: type.setup.work },
    { icon: 'screen', title: 'Screens', text: type.setup.screens },
    { icon: 'rhythm', title: 'Evenings', text: eve.borderline || !leanPole(eve) ? 'Notice how evening light affects your sleep; dimming and warming lights before bed rarely hurts.' : leanPole(eve)!.tips[0] },
    { icon: 'sun', title: 'Daylight & seasons', text: sun.borderline || !leanPole(sun) ? 'Get some outdoor light each day, especially in the morning.' : leanPole(sun)!.tips[0] },
    {
      icon: 'glare',
      title: 'Glare & flicker',
      text: highChannels.length ? 'For the channels that bother you most:' : 'None of the glare channels stand out for you, so most lighting should feel fine.',
      list: highChannels.map((c) => {
        const ch = glareDef.channels!.find((x) => x.id === c.channelId)!;
        return `${ch.name}: ${ch.tips.high}`;
      }),
    },
  ];

  const download = async () => {
    if (!cardRef.current) return;
    setBusy(true);
    try {
      await downloadSvgAsPng(cardRef.current, `light-type-${type.code.toLowerCase()}.png`, 2);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card" style={{ marginTop: 20 }}>
      <h2>Your light profile</h2>
      <p className="muted small">
        A closer look at light from three angles, giving one of 8 light types. Liking light and being bothered by harsh light are measured separately,
        because research treats them as different things. <Cite refs={content.scoring.light_code.refs} />
      </p>
      <div className="result-hero" style={{ marginTop: 12 }}>
        <div className="typecard-wrap">
          <LightCard ref={cardRef} type={type} axisScores={lightAxes.map((d) => ({ id: d.id, score: scoreOf(d.id).score, borderline: scoreOf(d.id).borderline }))} version={report.versions.testSet} />
          <div className="row no-print" style={{ marginTop: 12, justifyContent: 'center' }}>
            <button className="btn small secondary" onClick={download} disabled={busy}>
              {busy ? 'Preparing…' : 'Download light card (PNG)'}
            </button>
          </div>
        </div>
        <div>
          <span className="eyebrow">Your light type</span>
          <h2 style={{ fontSize: '2rem', margin: '4px 0 2px' }}>{type.name}</h2>
          <div className="code-letters">
            {cls.letters.map((l) => (
              <div key={l.dimensionId} className={`cl ${l.borderline ? 'balanced' : ''}`}>
                <b>{l.borderline ? l.letter.toLowerCase() : l.letter}</b>
                <span>{dimById.get(l.dimensionId)!.poles[l.poleIndex].name}</span>
              </div>
            ))}
          </div>
          <p>{type.summary}</p>
          {balanced.length > 0 && neighbour && (
            <p className="small notice">
              <span>
                <b>Balanced on {balanced.map((d) => d.name).join(' and ')}.</b> You'd sometimes feel at home as <b>{neighbour.name}</b> ({neighbour.code}) too.
              </span>
            </p>
          )}
          {lightAxes.map((dim) => (
            <div key={dim.id} style={{ marginTop: 14 }}>
              <AxisBar dim={dim} score={scoreOf(dim.id)} />
            </div>
          ))}
        </div>
      </div>

      <div className="grid-2" style={{ marginTop: 20 }}>
        <div className="angle-panel" style={{ marginTop: 0 }}>
          <h3>Light sensitivity map</h3>
          <p className="small muted">Your Glare & flicker angle in four channels.</p>
          <SensoryMap senses={glare} note="0 = hardy, 100 = very sensitive." />
        </div>
        <div className="angle-panel" style={{ marginTop: 0 }}>
          <h3>Daylight & evening light</h3>
          {lightAngles.map((dim) => {
            const d = scoreOf(dim.id);
            const pole = leanPole(d);
            return (
              <div key={dim.id} style={{ marginTop: 12 }}>
                <AxisBar dim={dim} score={d} />
                {pole && <p className="small muted" style={{ margin: '6px 0 0' }}>{d.borderline ? 'You sit near the middle on this angle.' : pole.description}</p>}
                <div className="tiny" style={{ marginTop: 4 }}>
                  <Cite refs={dim.refs} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {picks.length > 0 && (
        <>
          <h3 style={{ marginTop: 22 }}>Your picture choices</h3>
          <div className="picgrid cols-3" style={{ maxWidth: 'none', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}>
            {picks.map(({ item, option }) => (
              <div key={item.id} className="pic" style={{ cursor: 'default' }}>
                <LightScene spec={option.image!} title={option.label} />
                <span className="pic-label">
                  <b>{option.label}</b>
                  <br />
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        </>
      )}

      <h3 style={{ marginTop: 22 }}>Your ideal lighting</h3>
      <div className="comfort">
        {ideal.map((c) => (
          <div className="comfort-item" key={c.title}>
            <div className="head">
              <div className="icon">
                <TopicIcon name={c.icon} />
              </div>
              <div style={{ fontWeight: 700 }}>{c.title}</div>
            </div>
            <div style={{ fontSize: '0.93rem' }}>{c.text}</div>
            {c.list && c.list.length > 0 && (
              <ul className="ticks small" style={{ marginTop: 6 }}>
                {c.list.map((li) => (
                  <li key={li}>{li}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
      <p className="tiny muted" style={{ marginTop: 10, marginBottom: 0 }}>
        Colour temperature in kelvin (K): about 2700 K is warm white, 4000 K neutral, 5000 K+ cool or daylight white. These are practical suggestions, not
        medical advice. If winter low mood is strong, talk to a doctor.
      </p>
    </div>
  );
}
