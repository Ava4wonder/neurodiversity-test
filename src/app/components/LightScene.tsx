import { useId } from 'react';
import type { SceneSpec } from '../../engine';
import { lightSetting } from '../../engine/scene';

// Rendered picture options. Every surface colour goes through the lighting
// model in src/engine/scene.ts, so options differ only in the light:
// brightness = equal lightness steps, colour temperature = equal-strength tint.
// No animation, no flashing, no high-contrast stripe patterns (WCAG 2.3).

const VB = '0 0 240 150';

function Room({ spec, uid }: { spec: SceneSpec; uid: string }) {
  const s = lightSetting(spec.cct ?? 4000, spec.level ?? 1);
  const glowOpacity = [0.35, 0.3, 0.22][spec.level ?? 1];
  return (
    <g>
      <rect width={240} height={150} fill={s.wall} />
      <rect x={150} y={26} width={54} height={38} rx={2} fill={s.surface('#6E5A45')} />
      <rect x={154} y={30} width={46} height={30} fill={s.surface('#8FB0C9')} />
      <path d="M154 60 L170 44 L182 54 L192 46 L200 60 Z" fill={s.surface('#6F9A63')} />
      <rect y={108} width={240} height={42} fill={s.surface('#A47D58')} />
      <ellipse cx={104} cy={132} rx={78} ry={10} fill={s.surface('#CBB89A')} />
      {/* sofa */}
      <rect x={30} y={70} width={120} height={34} rx={9} fill={s.surface('#5F8F88')} />
      <rect x={24} y={92} width={132} height={22} rx={7} fill={s.surface('#547E78')} />
      <rect x={20} y={84} width={16} height={32} rx={6} fill={s.surface('#5F8F88')} />
      <rect x={144} y={84} width={16} height={32} rx={6} fill={s.surface('#5F8F88')} />
      <rect x={44} y={76} width={30} height={20} rx={5} fill={s.surface('#E3CFA4')} />
      <rect x={108} y={76} width={30} height={20} rx={5} fill={s.surface('#D88B6C')} />
      {/* side table + lamp */}
      <rect x={172} y={94} width={32} height={20} rx={2} fill={s.surface('#7E5B40')} />
      <rect x={186} y={70} width={4} height={24} fill={s.surface('#5A5148')} />
      <circle cx={188} cy={66} r={34} fill={`url(#${uid}-glow)`} opacity={glowOpacity * 2} />
      <path d="M176 54 L200 54 L206 72 L170 72 Z" fill={s.glow} />
      {/* plant */}
      <rect x={210} y={98} width={16} height={16} rx={3} fill={s.surface('#C7724E')} />
      <path d="M218 98 Q206 80 212 72 Q220 84 218 98 Q224 78 234 76 Q230 92 218 98" fill={s.surface('#5E8C4A')} />
      <defs>
        <radialGradient id={`${uid}-glow`}>
          <stop offset="0%" stopColor={s.glow} stopOpacity={0.9} />
          <stop offset="100%" stopColor={s.glow} stopOpacity={0} />
        </radialGradient>
      </defs>
    </g>
  );
}

function Desk({ spec, uid }: { spec: SceneSpec; uid: string }) {
  const s = lightSetting(spec.cct ?? 4000, spec.level ?? 1);
  return (
    <g>
      <rect width={240} height={150} fill={s.wall} />
      {/* shelf with books */}
      <rect x={140} y={34} width={84} height={5} fill={s.surface('#7E5B40')} />
      {['#B5523B', '#3F6E8C', '#D9B44A', '#6C8F5B', '#8B5E8F'].map((c, i) => (
        <rect key={c} x={146 + i * 14} y={12 + (i % 2) * 4} width={11} height={22 - (i % 2) * 4} fill={s.surface(c)} />
      ))}
      {/* desk */}
      <rect y={98} width={240} height={14} fill={s.surface('#C9A77C')} />
      <rect y={112} width={240} height={38} fill={s.surface('#8A6A4B')} />
      {/* laptop: the screen emits its own light, independent of the room */}
      <path d="M58 98 L148 98 L156 104 L50 104 Z" fill={s.surface('#B9BCC2')} />
      <rect x={66} y={44} width={74} height={54} rx={3} fill={s.surface('#2F3238')} />
      <rect x={70} y={48} width={66} height={46} fill="#E4E9F0" />
      {[56, 64, 72, 80].map((y) => (
        <rect key={y} x={76} y={y} width={y === 80 ? 30 : 52} height={3} rx={1.5} fill="#9AA3AE" />
      ))}
      {/* papers and mug */}
      <path d="M160 100 L196 96 L200 104 L164 108 Z" fill={s.surface('#FFFFFF')} />
      <rect x={24} y={84} width={16} height={16} rx={3} fill={s.surface('#C2563B')} />
      {/* desk lamp */}
      <path d="M214 100 L214 60 L192 44" stroke={s.surface('#3D3F45')} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M200 98 L228 98" stroke={s.surface('#3D3F45')} strokeWidth={5} strokeLinecap="round" />
      <path d="M180 38 L200 50 L194 58 L172 48 Z" fill={s.surface('#3D3F45')} />
      <path d="M176 50 L192 58 L150 98 L120 98 Z" fill={`url(#${uid}-cone)`} />
      <defs>
        <linearGradient id={`${uid}-cone`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={s.glow} stopOpacity={0.55} />
          <stop offset="100%" stopColor={s.glow} stopOpacity={0.05} />
        </linearGradient>
      </defs>
    </g>
  );
}

/** Same room and light colour; only the type of light source changes. */
function Lamp({ spec, uid }: { spec: SceneSpec; uid: string }) {
  const s = lightSetting(3500, 1);
  const v = spec.variant;
  return (
    <g>
      <rect width={240} height={150} fill={s.wall} />
      <rect y={112} width={240} height={38} fill={s.surface('#A47D58')} />
      <rect x={70} y={92} width={100} height={8} rx={2} fill={s.surface(v === 'spot' || v === 'bare' ? '#D9D2C6' : '#B48A62')} />
      <rect x={80} y={100} width={6} height={30} fill={s.surface('#6E5139')} />
      <rect x={154} y={100} width={6} height={30} fill={s.surface('#6E5139')} />
      <rect x={100} y={80} width={22} height={12} rx={2} fill={s.surface('#FFFFFF')} />
      <rect x={128} y={76} width={10} height={16} rx={3} fill={s.surface('#3F6E8C')} />
      {v === 'bare' && (
        <g>
          <rect width={240} height={150} fill="#000" opacity={0.18} />
          <line x1={120} y1={0} x2={120} y2={34} stroke={s.surface('#333')} strokeWidth={2} />
          <circle cx={120} cy={42} r={30} fill={`url(#${uid}-hot)`} />
          <circle cx={120} cy={42} r={8} fill="#FFFFFF" />
          <g stroke="#FFFFFF" strokeWidth={1.5} opacity={0.85}>
            {[0, 45, 90, 135].map((a) => (
              <line key={a} x1={120 - 26 * Math.cos((a * Math.PI) / 180)} y1={42 - 26 * Math.sin((a * Math.PI) / 180)} x2={120 + 26 * Math.cos((a * Math.PI) / 180)} y2={42 + 26 * Math.sin((a * Math.PI) / 180)} />
            ))}
          </g>
          <ellipse cx={120} cy={94} rx={14} ry={3} fill="#FFFFFF" opacity={0.9} />
          <ellipse cx={120} cy={134} rx={60} ry={6} fill="#000" opacity={0.35} />
        </g>
      )}
      {v === 'spot' && (
        <g>
          <rect width={240} height={150} fill="#000" opacity={0.32} />
          <rect x={108} y={0} width={24} height={6} fill={s.surface('#E5E5E5')} />
          <path d="M110 6 L130 6 L170 92 L70 92 Z" fill={`url(#${uid}-beam)`} />
          <rect x={112} y={5} width={16} height={3} fill="#FFFFFF" />
          <ellipse cx={120} cy={93} rx={50} ry={5} fill="#FFFFFF" opacity={0.75} />
          <ellipse cx={122} cy={93} rx={10} ry={2} fill="#FFFFFF" />
        </g>
      )}
      {v === 'shade' && (
        <g>
          <circle cx={60} cy={70} r={60} fill={`url(#${uid}-soft)`} />
          <rect x={58} y={66} width={4} height={26} fill={s.surface('#5A5148')} />
          <path d="M44 46 L76 46 L82 68 L38 68 Z" fill={s.glow} />
          <ellipse cx={60} cy={92} rx={14} ry={3} fill={s.surface('#5A5148')} />
        </g>
      )}
      {v === 'indirect' && (
        <g>
          <ellipse cx={200} cy={0} rx={140} ry={60} fill={`url(#${uid}-soft)`} />
          <rect x={198} y={30} width={4} height={82} fill={s.surface('#5A5148')} />
          <path d="M188 30 L212 30 L206 20 L194 20 Z" fill={s.surface('#D8D2C8')} />
          <ellipse cx={200} cy={112} rx={10} ry={2.5} fill={s.surface('#5A5148')} />
        </g>
      )}
      <defs>
        <radialGradient id={`${uid}-hot`}>
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={1} />
          <stop offset="40%" stopColor={s.glow} stopOpacity={0.7} />
          <stop offset="100%" stopColor={s.glow} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${uid}-soft`}>
          <stop offset="0%" stopColor={s.glow} stopOpacity={0.75} />
          <stop offset="100%" stopColor={s.glow} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${uid}-beam`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.75} />
          <stop offset="100%" stopColor={s.glow} stopOpacity={0.25} />
        </linearGradient>
      </defs>
    </g>
  );
}

/** Daylight through a window; only the window treatment (and so glare and brightness) changes. */
function Window({ spec, uid }: { spec: SceneSpec; uid: string }) {
  const v = spec.variant;
  // neutral light: this question is about brightness and glare, not colour
  const level = v === 'blinds' ? 1 : 2;
  const s = lightSetting(4000, level);
  const sky = v === 'sun' ? '#BFE3FF' : v === 'shaded' ? '#DCE6EE' : v === 'blinds' ? s.surface('#E3E6E8') : '#E8EEF3';
  return (
    <g>
      <rect width={240} height={150} fill={s.wall} />
      <rect y={112} width={240} height={38} fill={s.surface('#A47D58')} />
      <rect x={40} y={16} width={100} height={84} fill={s.surface('#EDEDED')} />
      <rect x={46} y={22} width={88} height={72} fill={sky} />
      {v === 'sun' && (
        <g>
          <circle cx={112} cy={36} r={22} fill={`url(#${uid}-sun)`} />
          <circle cx={112} cy={36} r={7} fill="#FFFFFF" />
          <path d="M46 94 L134 94 L200 150 L84 150 Z" fill="#FFFFFF" opacity={0.55} />
          <path d="M56 112 L124 112 L150 128 L80 128 Z" fill="#FFFFFF" opacity={0.6} />
        </g>
      )}
      {v === 'shaded' && <path d="M46 70 Q70 58 90 66 Q112 56 134 66 L134 94 L46 94 Z" fill={s.surface('#7FA36B')} />}
      {v === 'sheer' && (
        <g>
          <rect x={46} y={22} width={88} height={72} fill="#FFFFFF" opacity={0.72} />
          {[56, 72, 88, 104, 120].map((x) => (
            <path key={x} d={`M${x} 22 Q${x + 4} 58 ${x} 94`} stroke="#FFFFFF" strokeWidth={3} fill="none" opacity={0.6} />
          ))}
          <ellipse cx={90} cy={58} rx={70} ry={50} fill={`url(#${uid}-soft)`} />
        </g>
      )}
      {v === 'blinds' && (
        <g>
          {/* low-contrast slats: reads as filtered light, not as a stripe pattern */}
          {[22, 34, 46, 58, 70, 82].map((y) => (
            <rect key={y} x={46} y={y} width={88} height={10} fill={s.surface('#D5D2CB')} />
          ))}
        </g>
      )}
      <rect x={40} y={56} width={100} height={3} fill={s.surface('#EDEDED')} />
      <rect x={88} y={16} width={3} height={84} fill={s.surface('#EDEDED')} />
      {/* armchair */}
      <rect x={160} y={84} width={44} height={36} rx={8} fill={s.surface('#5F8F88')} />
      <rect x={152} y={100} width={60} height={22} rx={7} fill={s.surface('#547E78')} />
      <defs>
        <radialGradient id={`${uid}-sun`}>
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={1} />
          <stop offset="100%" stopColor="#FFF6D8" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${uid}-soft`}>
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.5} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
        </radialGradient>
      </defs>
    </g>
  );
}

/** Same room light (neutral, medium); only the screen mode changes. */
function Screen({ spec }: { spec: SceneSpec }) {
  const s = lightSetting(4000, 1);
  const mode = spec.variant;
  const bg = mode === 'bright' ? '#FFFFFF' : mode === 'dimmed' ? '#B9BCC1' : mode === 'dark' ? '#1E2228' : '#F2D3A2';
  const text = mode === 'dark' ? '#C9CED6' : mode === 'night' ? '#6B4A23' : mode === 'dimmed' ? '#3A3D42' : '#222222';
  return (
    <g>
      <rect width={240} height={150} fill={s.wall} />
      <rect y={110} width={240} height={40} fill={s.surface('#8A6A4B')} />
      <rect x={44} y={14} width={152} height={98} rx={6} fill={s.surface('#2F3238')} />
      <rect x={50} y={20} width={140} height={86} fill={bg} />
      {mode === 'bright' && <rect x={44} y={14} width={152} height={98} rx={6} fill="#FFFFFF" opacity={0.08} />}
      {[32, 42, 52, 62, 72, 82].map((y, i) => (
        <rect key={y} x={60} y={y} width={i === 5 ? 60 : 120} height={4} rx={2} fill={text} opacity={0.85} />
      ))}
      <path d="M100 112 L140 112 L146 122 L94 122 Z" fill={s.surface('#9EA2A8')} />
    </g>
  );
}

export function LightScene({ spec, title }: { spec: SceneSpec; title?: string }) {
  const uid = useId().replace(/:/g, '');
  const inner =
    spec.scene === 'room' ? (
      <Room spec={spec} uid={uid} />
    ) : spec.scene === 'desk' ? (
      <Desk spec={spec} uid={uid} />
    ) : spec.scene === 'lamp' ? (
      <Lamp spec={spec} uid={uid} />
    ) : spec.scene === 'window' ? (
      <Window spec={spec} uid={uid} />
    ) : (
      <Screen spec={spec} />
    );
  return (
    <svg viewBox={VB} width="100%" role="img" aria-label={title} style={{ display: 'block', borderRadius: 10 }}>
      {inner}
    </svg>
  );
}
