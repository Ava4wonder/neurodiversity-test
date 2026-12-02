import type { DimensionScore, Responses } from '../../engine';
import { content, dimById, itemById, lightTypeById } from '../content';
import { TopicIcon } from './Icons';

interface Card {
  key: string;
  icon: string;
  title: string;
  advice: string;
  basis: string;
}

const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1).replace(/\.$/, '');

function answerLabel(itemId: string, responses: Responses): string | null {
  const item = itemById.get(itemId);
  const raw = responses[itemId];
  if (!item || typeof raw !== 'number') return null;
  if (item.format === 'choice' || item.format === 'image_choice') return item.options?.[raw]?.label ?? null;
  if (item.format === 'bipolar' && item.poles) {
    const [l, r] = item.poles;
    return ['Strongly: ' + l, 'Leaning: ' + l, 'In between', 'Leaning: ' + r, 'Strongly: ' + r][raw];
  }
  return content.testSet.response_scale.labels[raw];
}

/** Practical environment suggestions derived from channel scores, angle leanings and direct preference answers. */
export function Surroundings({ dims, responses, lightTypeId }: { dims: DimensionScore[]; responses: Responses; lightTypeId?: string | null }) {
  const cards: Card[] = [];
  const senses = dims.find((d) => d.dimensionId === 'SNS');
  const sensesDef = dimById.get('SNS');
  const direct: Record<string, string> = { light: 'ENV-01', sound: 'ENV-02', climate: 'ENV-03' };
  const lightType = lightTypeId ? lightTypeById.get(lightTypeId) : undefined;

  senses?.channels.forEach((c) => {
    const ch = sensesDef?.channels?.find((x) => x.id === c.channelId);
    if (!ch || c.score === null) return;
    let advice = c.band?.id === 'high' ? ch.tips.high : c.band?.id === 'low' ? ch.tips.low : `Middle of the range: ${ch.tips.low.charAt(0).toLowerCase()}${ch.tips.low.slice(1)}, but notice days when you need more calm.`;
    if (c.channelId === 'light' && lightType) advice = `${lightType.name}: ${lightType.setup.home} See your light profile above for more.`;
    const ans = direct[c.channelId] ? answerLabel(direct[c.channelId], responses) : null;
    cards.push({ key: c.channelId, icon: ch.icon, title: ch.name, advice, basis: `${ch.name} sensitivity ${c.score}/100${ans ? ` · you chose "${ans}"` : ''}` });
  });

  const angleCards: { id: string; icon: string; title: string }[] = [
    { id: 'STM', icon: 'pace', title: 'Pace & stimulation' },
    { id: 'SOC', icon: 'people', title: 'People & mood' },
    { id: 'CHG', icon: 'plans', title: 'Plans & routine' },
    { id: 'RHY', icon: 'rhythm', title: 'Timing' },
    { id: 'BOD', icon: 'body', title: 'Body signals' },
    { id: 'FOC', icon: 'focus', title: 'Focus' },
  ];
  for (const a of angleCards) {
    const d = dims.find((x) => x.dimensionId === a.id);
    const def = dimById.get(a.id);
    if (!d || !def || d.leaning === null) continue;
    const pole = def.poles[d.leaning];
    const pct = Math.round(Math.max(d.score!, 100 - d.score!));
    cards.push({
      key: a.id,
      icon: a.icon,
      title: a.title,
      advice: d.borderline ? `You have a bit of both. Some days: ${lower(def.poles[0].tips[0])}. Other days: ${lower(def.poles[1].tips[0])}.` : pole.tips[0],
      basis: `${def.name}: ${pct}% ${pole.name}`,
    });
  }

  return (
    <div className="comfort">
      {cards.map((c) => (
        <div className="comfort-item" key={c.key}>
          <div className="head">
            <div className="icon">
              <TopicIcon name={c.icon} />
            </div>
            <div style={{ fontWeight: 700 }}>{c.title}</div>
          </div>
          <div style={{ fontSize: '0.95rem' }}>{c.advice}</div>
          <div className="tiny muted" style={{ marginTop: 8 }}>
            {c.basis}
          </div>
        </div>
      ))}
    </div>
  );
}
