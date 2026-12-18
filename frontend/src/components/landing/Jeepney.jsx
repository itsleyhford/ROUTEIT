// Side view of a Cebu-style jeepney, drawn in SVG (original artwork for ROUTE IT).
// The signboard shows `code`, the wheels spin and the body bounces (see landing.css).
export default function Jeepney({ code = '17B', className = '' }) {
  return (
    <svg className={`jeepney ${className}`} viewBox="0 0 340 170" role="img" aria-label={`Jeepney ${code}`}>
      {/* exhaust puffs */}
      <g className="jeep-exhaust">
        <circle cx="14" cy="128" r="6" />
        <circle cx="8" cy="120" r="4" />
        <circle cx="4" cy="132" r="3" />
      </g>

      <g className="jeep-body">
        {/* roof rack */}
        <rect x="40" y="22" width="190" height="6" rx="3" fill="#9AA3AD" />
        <rect x="60" y="14" width="4" height="10" fill="#9AA3AD" />
        <rect x="120" y="14" width="4" height="10" fill="#9AA3AD" />
        <rect x="180" y="14" width="4" height="10" fill="#9AA3AD" />

        {/* signboard on the roof */}
        <rect x="236" y="8" width="70" height="26" rx="4" fill="#FFC72C" stroke="#14171C" strokeWidth="3" />
        <text x="271" y="28" textAnchor="middle" className="jeep-code">{code}</text>

        {/* roof */}
        <path d="M30 34 H300 Q312 34 312 46 V50 H24 V42 Q24 34 30 34 Z" fill="#FFFFFF" stroke="#14171C" strokeWidth="2" />
        <rect x="24" y="48" width="288" height="4" fill="#D5D9DE" />

        {/* passenger cabin */}
        <rect x="24" y="52" width="230" height="74" fill="#C8102E" />
        {/* windows with passengers */}
        {[34, 78, 122, 166, 210].map((x, i) => (
          <g key={x}>
            <rect x={x} y="58" width="38" height="30" rx="4" fill="#12355B" />
            <circle cx={x + 19} cy={74 + (i % 2) * 2} r="6" fill="#5B636D" />
            <rect x={x + 11} y={80 + (i % 2) * 2} width="16" height="8" rx="4" fill="#5B636D" />
          </g>
        ))}

        {/* hood and front */}
        <path d="M254 52 H300 Q312 52 314 64 L320 92 Q330 94 330 104 V126 H254 Z" fill="#C8102E" />
        <path d="M262 58 H298 Q304 58 305 64 L308 84 H262 Z" fill="#BFD4EA" opacity="0.9" />
        {/* grille + headlight */}
        <rect x="318" y="100" width="12" height="18" rx="2" fill="#D5D9DE" />
        <circle cx="322" cy="96" r="5" fill="#FFC72C" stroke="#14171C" strokeWidth="1.5" />

        {/* paint stripes, like jeepney body art */}
        <rect x="24" y="94" width="306" height="6" fill="#FFC72C" />
        <rect x="24" y="103" width="306" height="3" fill="#FFFFFF" />
        <text x="140" y="120" textAnchor="middle" className="jeep-body-text">ROUTE IT</text>

        {/* rear entrance + bumper */}
        <rect x="24" y="58" width="6" height="68" fill="#9E0B23" />
        <rect x="16" y="124" width="320" height="8" rx="3" fill="#9AA3AD" />
      </g>

      {/* wheels */}
      {[78, 270].map((cx) => (
        <g key={cx} className="jeep-wheel" style={{ transformOrigin: `${cx}px 134px` }}>
          <circle cx={cx} cy="134" r="22" fill="#14171C" />
          <circle cx={cx} cy="134" r="11" fill="#D5D9DE" />
          <rect x={cx - 2} y="114" width="4" height="40" fill="#14171C" opacity="0.6" />
          <rect x={cx - 20} y="132" width="40" height="4" fill="#14171C" opacity="0.6" />
        </g>
      ))}
    </svg>
  );
}
