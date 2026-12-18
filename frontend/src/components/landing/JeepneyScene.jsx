// Animated street scene for the landing page: a jeepney drives through Cebu,
// passing stops commuters know, while its signboard cycles through route codes.
import { useEffect, useState } from 'react';
import Jeepney from './Jeepney.jsx';

const CODES = ['17B', '13C', '04L', '12L', '01K', '62B'];
const STOPS = ['IT Park', 'Ayala', 'Fuente', 'Colon', 'Carbon', 'SM City', 'USC TC', 'JY Square'];
// Building heights for the skyline (repeated twice so the loop is seamless).
const BUILDINGS = [70, 110, 85, 140, 60, 95, 120, 75, 160, 90, 65, 130, 100, 80, 115, 70, 150, 85];

function Skyline() {
  let x = 0;
  return (
    <svg viewBox="0 0 1200 170" preserveAspectRatio="none" className="skyline-svg" aria-hidden="true">
      {BUILDINGS.map((h, i) => {
        const w = 48 + (i % 3) * 14;
        const rect = (
          <g key={i}>
            <rect x={x} y={170 - h} width={w} height={h} />
            {Array.from({ length: Math.floor(h / 26) }).map((_, r) => (
              <rect key={r} className="win" x={x + 10} y={170 - h + 12 + r * 26} width={w - 20} height="6" />
            ))}
          </g>
        );
        x += w + 18;
        return rect;
      })}
    </svg>
  );
}

export default function JeepneyScene() {
  const [codeIndex, setCodeIndex] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setCodeIndex((i) => (i + 1) % CODES.length), 2200);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="scene" aria-hidden="true">
      <div className="sun" />
      <div className="layer skyline"><Skyline /><Skyline /></div>
      <div className="layer stops">
        {[...STOPS, ...STOPS].map((s, i) => (
          <div className="stop-sign" key={i}>
            <span className="stop-plate">{s}</span>
            <span className="stop-pole" />
          </div>
        ))}
      </div>
      <div className="road"><div className="lane" /></div>
      <div className="jeep-wrap">
        <Jeepney code={CODES[codeIndex]} />
      </div>
    </div>
  );
}
