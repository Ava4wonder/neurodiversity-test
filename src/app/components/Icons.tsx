// 24x24 stroke icons (currentColor).
const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

export function TopicIcon({ name, size = 22 }: { name?: string; size?: number }) {
  const s = { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true };
  switch (name) {
    case 'light':
      return (
        <svg {...s}>
          <path {...P} d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3Z" />
        </svg>
      );
    case 'sound':
      return (
        <svg {...s}>
          <path {...P} d="M4 9v6h4l5 4V5L8 9H4ZM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
        </svg>
      );
    case 'temperature':
      return (
        <svg {...s}>
          <path {...P} d="M14 14.8V5a2 2 0 1 0-4 0v9.8a4 4 0 1 0 4 0ZM12 10v7" />
        </svg>
      );
    case 'humidity':
      return (
        <svg {...s}>
          <path {...P} d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z" />
          <path {...P} d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5" />
        </svg>
      );
    case 'food':
      return (
        <svg {...s}>
          <path {...P} d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 21V3c-2 1-3 4-3 7s1 4 3 4" />
        </svg>
      );
    case 'movement':
      return (
        <svg {...s}>
          <circle {...P} cx="13" cy="4.5" r="1.8" />
          <path {...P} d="m9 21 2.5-6 2.5 2v4M7 12l3-4 4 1 2 3h3M11.5 15l1-6" />
        </svg>
      );
    case 'rhythm':
      return (
        <svg {...s}>
          <path {...P} d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
        </svg>
      );
    case 'workspace':
      return (
        <svg {...s}>
          <path {...P} d="M3 10h18M5 10v10M19 10v10M8 10V6h8v4M10 6V4h4v2" />
        </svg>
      );
    case 'touch':
      return (
        <svg {...s}>
          <path {...P} d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11.5v-2a1.5 1.5 0 0 1 3 0V12M14 10.5a1.5 1.5 0 0 1 3 0V12M17 11.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.5a6 6 0 0 1-4.8-2.4L5 15.5a1.6 1.6 0 0 1 2.6-1.9L8 14" />
        </svg>
      );
    case 'smell':
      return (
        <svg {...s}>
          <path {...P} d="M12 21c-3.5 0-6-2.5-6-6 0-4 3-6 3-10 2 1.5 3 3.5 3 5.5C13 9 14 7.5 14 6c2.5 2 4 5 4 8.5 0 3.8-2.5 6.5-6 6.5Z" />
        </svg>
      );
    case 'pace':
      return (
        <svg {...s}>
          <path {...P} d="M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM12 9v4l2.5 2.5M10 2h4" />
        </svg>
      );
    case 'people':
      return (
        <svg {...s}>
          <circle {...P} cx="9" cy="8" r="3.2" />
          <path {...P} d="M3 20c.6-3.6 3-5.5 6-5.5s5.4 1.9 6 5.5M16 5a3 3 0 0 1 0 6M18 14.5c1.7.8 2.7 2.6 3 5.5" />
        </svg>
      );
    case 'plans':
      return (
        <svg {...s}>
          <rect {...P} x="3.5" y="5" width="17" height="15" rx="2.5" />
          <path {...P} d="M3.5 10h17M8 3v4M16 3v4M8 14h3" />
        </svg>
      );
    case 'body':
      return (
        <svg {...s}>
          <path {...P} d="M12 20s-7-4.3-8.7-8.6C2.2 8.4 4.1 5 7.4 5c1.9 0 3.4 1 4.6 2.7C13.2 6 14.7 5 16.6 5c3.3 0 5.2 3.4 4.1 6.4C19 15.7 12 20 12 20Z" />
          <path {...P} d="M7 12h2.5l1.5-2.5 2 5 1.5-2.5H17" />
        </svg>
      );
    case 'focus':
      return (
        <svg {...s}>
          <circle {...P} cx="12" cy="12" r="8.5" />
          <circle {...P} cx="12" cy="12" r="4.5" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
        </svg>
      );
    case 'glare':
      return (
        <svg {...s}>
          <circle {...P} cx="9" cy="9" r="3.5" />
          <path {...P} d="M9 2.5v1.5M2.5 9H4M4.4 4.4l1 1M13.6 4.4l-1 1M14 14l7 7M17 13l4 4M13 17l4 4" />
        </svg>
      );
    case 'flicker':
      return (
        <svg {...s}>
          <path {...P} d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3Z" />
          <path {...P} d="M3 5l2 1M21 5l-2 1M2 11h2M20 11h2" />
        </svg>
      );
    case 'patterns':
      return (
        <svg {...s}>
          <rect {...P} x="3.5" y="3.5" width="17" height="17" rx="2.5" />
          <path {...P} d="M7 3.5v17M11 3.5v17M15 3.5v17" />
        </svg>
      );
    case 'screen':
      return (
        <svg {...s}>
          <rect {...P} x="3" y="4" width="18" height="12" rx="2" />
          <path {...P} d="M8 20h8M12 16v4" />
        </svg>
      );
    case 'sun':
      return (
        <svg {...s}>
          <circle {...P} cx="12" cy="12" r="4" />
          <path {...P} d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      );
    case 'home':
      return (
        <svg {...s}>
          <path {...P} d="M3.5 11 12 4l8.5 7M6 9.5V20h12V9.5M10 20v-5h4v5" />
        </svg>
      );
    case 'work':
      return (
        <svg {...s}>
          <path {...P} d="M5 20h14M8 20V9l8-4M16 5l2 3-2 1M8 9h0" />
          <path {...P} d="M15.5 9.5 13 15h6Z" />
        </svg>
      );
    default:
      return (
        <svg {...s}>
          <circle {...P} cx="12" cy="12" r="8" />
        </svg>
      );
  }
}

export function StatusIcon({ status }: { status: 'ok' | 'caution' | 'invalid' }) {
  const color = status === 'ok' ? 'var(--ok)' : status === 'caution' ? 'var(--caution)' : 'var(--critical)';
  return (
    <svg width={20} height={20} viewBox="0 0 24 24" aria-hidden>
      <circle cx="12" cy="12" r="10" fill={color} />
      {status === 'ok' ? (
        <path d="m7.5 12.5 3 3 6-6" stroke="#fff" strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M12 7v6M12 16.5v.5" stroke={status === 'caution' ? '#3a2a00' : '#fff'} strokeWidth={2.4} strokeLinecap="round" />
      )}
    </svg>
  );
}

export function GearIcon() {
  return (
    <svg width={20} height={20} viewBox="0 0 24 24" aria-hidden>
      <circle {...P} cx="12" cy="12" r="3" />
      <path {...P} d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
    </svg>
  );
}
