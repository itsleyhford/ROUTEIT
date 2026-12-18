// Route result card. The jeepney code comes first in big type,
// because that is what commuters look for on the street.
import CodeBadge from './CodeBadge.jsx';

export default function RouteOptionCard({ option, onClick }) {
  const first = option.legs[0];
  return (
    <button type="button" className="card card-link" onClick={onClick} style={{ width: '100%', textAlign: 'left', border: 0, cursor: 'pointer', font: 'inherit' }}>
      <div className="row" style={{ flexWrap: 'wrap' }}>
        {option.legs.map((leg, i) => (
          <span key={leg.routeId} className="row">
            {i > 0 && <span aria-hidden="true">→</span>}
            <CodeBadge code={leg.code} type={leg.vehicleType} size={option.legs.length === 1 ? 'lg' : 'md'} />
          </span>
        ))}
      </div>
      <p style={{ margin: '8px 0 4px', fontWeight: 600 }}>
        Board at {first.board.name}{first.board.landmarkHint ? ` (${first.board.landmarkHint})` : ''}
      </p>
      <p className="caption" style={{ margin: 0 }}>
        {option.transfers === 0 ? 'No transfer' : `${option.transfers} transfer${option.transfers > 1 ? 's' : ''}`}
        {' · '}{option.legs.reduce((n, l) => n + l.stops.length - 1, 0)} stops · about {option.totalDistanceKm} km
      </p>
    </button>
  );
}
