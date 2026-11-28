import type { TypeDef } from '../../engine';
import { axes, mascotFor } from '../content';
import { Accessory, Mascot } from './Mascot';

/** Small type tile: mascot with badges, code, name, tagline. */
export function MiniType({ type, highlight = false, showTagline = true }: { type: TypeDef; highlight?: boolean; showTagline?: boolean }) {
  const p = type.palette;
  const accA = type.code[2] === axes[2].poles[0].letter ? 'heart' : 'shield';
  const accB = type.code[3] === axes[3].poles[0].letter ? 'sprout' : 'plane';
  return (
    <div className="mini-type" style={{ background: p.background, borderColor: highlight ? p.primary : undefined, borderWidth: highlight ? 2 : 1, color: p.ink }}>
      <svg viewBox="0 0 200 200" width={96} height={96} aria-hidden>
        <circle cx={100} cy={100} r={96} fill="#FFFFFF" opacity={0.6} />
        <g transform="translate(14 18) scale(0.86)">
          <Mascot mascot={mascotFor(type)} palette={p} asGroup />
        </g>
        <Accessory kind={accA} x={30} y={34} size={44} color={p.primary} ink={p.ink} />
        <Accessory kind={accB} x={170} y={34} size={44} color={p.primary} ink={p.ink} />
      </svg>
      <div className="code" style={{ color: p.primary }}>
        {type.code}
      </div>
      <div style={{ fontWeight: 700 }}>{type.name}</div>
      {showTagline && <div className="tiny" style={{ opacity: 0.8 }}>{type.tagline}</div>}
    </div>
  );
}
