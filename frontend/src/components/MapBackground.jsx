// Decorative city map with jeepneys driving along their routes (original SVG artwork).
// Used behind Log In and Register. `tone="red"` for the brand panel, `tone="light"` behind the form.
const ROUTES = [
  { id: 'r1', d: 'M -40 180 L 220 180 L 220 420 L 520 420 L 520 640 L 860 640', color: '#FFC72C', code: '17B', dur: 22 },
  { id: 'r2', d: 'M 120 960 L 120 560 L 380 560 L 380 260 L 660 260 L 660 -40', color: '#FFFFFF', code: '13C', dur: 26 },
  { id: 'r3', d: 'M 860 360 L 600 360 L 600 760 L 300 760 L 300 960', color: '#12355B', code: '04L', dur: 24 },
];

const STOPS = [[220, 180], [220, 420], [520, 420], [520, 640], [120, 560], [380, 560], [380, 260], [660, 260], [600, 360], [600, 760], [300, 760]];

function MiniJeep({ route, begin }) {
  return (
    <g>
      <g transform="translate(-22 -11)">
        <rect x="0" y="0" width="44" height="18" rx="4" fill="#C8102E" stroke="#14171C" strokeWidth="1.5" />
        <rect x="4" y="3" width="26" height="6" rx="1.5" fill="#E8EEF5" />
        <rect x="32" y="3" width="9" height="7" rx="1.5" fill="#E8EEF5" />
        <rect x="6" y="-5" width="22" height="6" rx="1.5" fill="#FFC72C" stroke="#14171C" strokeWidth="1" />
        <text x="17" y="-0.5" textAnchor="middle" fontSize="5.5" fontWeight="800" fill="#14171C" fontFamily="Barlow, sans-serif">{route.code}</text>
        <circle cx="10" cy="19" r="4" fill="#14171C" />
        <circle cx="34" cy="19" r="4" fill="#14171C" />
      </g>
      <animateMotion dur={`${route.dur}s`} begin={begin} repeatCount="indefinite" rotate="auto" path={route.d} />
    </g>
  );
}

export default function MapBackground({ tone = 'red' }) {
  const light = tone === 'light';
  const street = light ? '#D5D9DE' : 'rgba(255,255,255,0.16)';
  const road = light ? '#C4CAD1' : 'rgba(255,255,255,0.28)';
  const block = light ? '#EEF0F3' : 'rgba(0,0,0,0.08)';
  const sea = light ? '#DCE8F3' : 'rgba(18,53,91,0.55)';
  const park = light ? '#DDEEDD' : 'rgba(255,255,255,0.12)';

  const blocks = [];
  for (let x = 0; x < 800; x += 80) {
    for (let y = 0; y < 900; y += 80) {
      if ((x * 7 + y * 3) % 5 !== 0) blocks.push(<rect key={`${x}-${y}`} x={x + 10} y={y + 10} width="60" height="60" rx="6" fill={block} />);
    }
  }

  return (
    <svg className={`map-bg ${light ? 'light' : ''}`} viewBox="0 0 800 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {blocks}
      {/* streets */}
      {Array.from({ length: 11 }, (_, i) => <line key={`v${i}`} x1={i * 80} y1="0" x2={i * 80} y2="900" stroke={street} strokeWidth="3" />)}
      {Array.from({ length: 12 }, (_, i) => <line key={`h${i}`} x1="0" y1={i * 80} x2="800" y2={i * 80} stroke={street} strokeWidth="3" />)}
      {/* main roads */}
      <path d="M 0 700 Q 300 620 800 120" stroke={road} strokeWidth="16" fill="none" strokeLinecap="round" />
      <path d="M 40 0 Q 140 450 40 900" stroke={road} strokeWidth="12" fill="none" />
      {/* parks and sea (coastline) */}
      <rect x="410" y="90" width="140" height="130" rx="18" fill={park} />
      <path d="M 560 900 Q 640 780 800 760 L 800 900 Z" fill={sea} />
      {/* jeepney routes */}
      {ROUTES.map((r) => (
        <path key={r.id} d={r.d} stroke={r.color} strokeWidth="6" fill="none" strokeLinejoin="round" strokeDasharray="14 10" opacity={light ? 0.55 : 0.85} />
      ))}
      {STOPS.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="8" fill="#FFFFFF" stroke="#14171C" strokeWidth="3" />
      ))}
      {/* jeepneys */}
      {ROUTES.map((r, i) => <MiniJeep key={r.id} route={r} begin={`-${i * 5}s`} />)}
      {ROUTES.map((r, i) => <MiniJeep key={`${r.id}b`} route={r} begin={`-${i * 5 + r.dur / 2}s`} />)}
    </svg>
  );
}
