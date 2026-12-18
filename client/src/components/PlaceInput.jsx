// Origin / destination box with suggestions from boarding points, landmarks and aliases.
import { useEffect, useId, useState } from 'react';
import { api, qs } from '../api/client.js';

export default function PlaceInput({ label, value, onChange, placeholder }) {
  const [suggestions, setSuggestions] = useState([]);
  const listId = useId();

  useEffect(() => {
    if (!value || value.length < 2) { setSuggestions([]); return undefined; }
    // Wait 250ms after the user stops typing before asking the server.
    const t = setTimeout(() => {
      api.get(`/places/suggest${qs({ q: value })}`).then((d) => setSuggestions(d.suggestions)).catch(() => {});
    }, 250);
    return () => clearTimeout(t);
  }, [value]);

  return (
    <div className="field">
      <label>{label}</label>
      <input className="input" list={listId} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      <datalist id={listId}>
        {suggestions.map((s) => <option key={`${s.source}-${s.label}`} value={s.label} />)}
      </datalist>
    </div>
  );
}
