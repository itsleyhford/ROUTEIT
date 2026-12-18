// Shows stops and the route line on an OpenStreetMap map (Leaflet, free, no API key).
// Pass `legs` (from route search) or `stops` (one jeepney code).
// Pass `onPick` to let the admin click the map to pin a location.
// Pass `choices` + `onChoose` for the route path editor: every boarding point is shown, clicking one
// adds it (or removes it) and the chosen stops are numbered in order.
import { useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Marker, Polyline, Tooltip, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const CEBU_CENTER = [10.3157, 123.8854];
const LEG_COLORS = ['#C8102E', '#12355B', '#A8540A', '#1E7B3C'];

function ClickToPick({ onPick }) {
  useMapEvents({ click: (e) => onPick({ latitude: e.latlng.lat, longitude: e.latlng.lng }) });
  return null;
}

/** Zooms the map so every stop is visible, and again whenever the stops change. */
function FitToPoints({ points }) {
  const map = useMap();
  const key = points.map((p) => `${p[0]},${p[1]}`).join('|');
  useEffect(() => {
    if (points.length > 1) map.fitBounds(points, { padding: [24, 24], animate: false });
    else if (points.length === 1) map.setView(points[0], 16, { animate: false });
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

/** Round red marker with the stop's number, used by the route path editor. */
const numberIcon = (n) => L.divIcon({ className: 'num-marker', html: `<span>${n}</span>`, iconSize: [28, 28], iconAnchor: [14, 14] });

export default function RouteMap({ legs, stops, pin, onPick, choices, onChoose, chooseHint = 'click to add', tall = false }) {
  const lines = legs
    ? legs.map((l) => l.stops)
    : stops ? [stops] : [];
  const allPoints = lines.flat();
  const fitSource = choices && allPoints.length < 2 ? choices : allPoints;
  const fitPoints = pin && !choices
    ? [[pin.latitude, pin.longitude]]
    : [...fitSource, ...(pin ? [pin] : [])].map((p) => [p.latitude, p.longitude]);
  const chosen = new Set(allPoints.map((p) => p.id));
  const center = pin ? [pin.latitude, pin.longitude] : allPoints[0] ? [allPoints[0].latitude, allPoints[0].longitude] : CEBU_CENTER;

  return (
    <div className={`map-box ${tall ? 'tall' : ''}`}>
      <MapContainer center={center} zoom={14} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {lines.map((line, i) => (
          <Polyline key={i} positions={line.map((p) => [p.latitude, p.longitude])} pathOptions={{ color: LEG_COLORS[i % LEG_COLORS.length], weight: 5 }} />
        ))}
        {choices?.filter((p) => !chosen.has(p.id)).map((p) => (
          <CircleMarker key={`c${p.id}`} center={[p.latitude, p.longitude]} radius={8} pathOptions={{ color: '#12355B', fillColor: '#FFFFFF', fillOpacity: 1, weight: 3 }} eventHandlers={{ click: () => onChoose(p) }}>
            <Tooltip>{p.name} · {chooseHint}</Tooltip>
          </CircleMarker>
        ))}
        {choices && allPoints.map((p, i) => (
          <Marker key={`n${p.id}-${i}`} position={[p.latitude, p.longitude]} icon={numberIcon(i + 1)} eventHandlers={{ click: () => onChoose(p) }}>
            <Tooltip>{i + 1}. {p.name} · click to remove</Tooltip>
          </Marker>
        ))}
        {!choices && allPoints.map((p, i) => (
          <CircleMarker key={`${p.id}-${i}`} center={[p.latitude, p.longitude]} radius={7} pathOptions={{ color: '#14171C', fillColor: '#FFC72C', fillOpacity: 1 }}>
            <Tooltip>{p.name}</Tooltip>
          </CircleMarker>
        ))}
        {pin && (
          <CircleMarker center={[pin.latitude, pin.longitude]} radius={10} pathOptions={{ color: '#C8102E', fillColor: '#C8102E', fillOpacity: 0.8 }} />
        )}
        {onPick && <ClickToPick onPick={onPick} />}
        <FitToPoints points={fitPoints} />
      </MapContainer>
    </div>
  );
}
