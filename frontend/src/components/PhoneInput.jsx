// Philippine mobile number field with a fixed +63 prefix.
// The user types 917 123 4567 (or 0917…); we keep digits only and format as they type.
export function formatLocal(digits) {
  const d = digits.slice(0, 10);
  return [d.slice(0, 3), d.slice(3, 6), d.slice(6, 10)].filter(Boolean).join(' ');
}

export function toLocalDigits(value) {
  let d = String(value || '').replace(/\D/g, '');
  if (d.startsWith('63')) d = d.slice(2);
  if (d.startsWith('0')) d = d.slice(1);
  return d.slice(0, 10);
}

export const isValidPhMobile = (digits) => /^9\d{9}$/.test(digits);

export default function PhoneInput({ id, digits, onChange, invalid = false }) {
  return (
    <div className={`input-group phone ${invalid ? 'invalid' : ''}`}>
      <span className="input-prefix" aria-hidden="true">🇵🇭 +63</span>
      <input
        id={id}
        className="input"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        placeholder="917 123 4567"
        value={formatLocal(digits)}
        onChange={(e) => onChange(toLocalDigits(e.target.value))}
      />
    </div>
  );
}
