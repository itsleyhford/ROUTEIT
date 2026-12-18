// Password field with a Show / Hide button.
import { useState } from 'react';

export default function PasswordInput({ id, value, onChange, autoComplete = 'new-password', invalid = false }) {
  const [show, setShow] = useState(false);
  return (
    <div className={`input-group ${invalid ? 'invalid' : ''}`}>
      <input id={id} className="input" type={show ? 'text' : 'password'} value={value} onChange={onChange} autoComplete={autoComplete} />
      <button type="button" className="input-addon-btn" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
        {show ? 'Hide' : 'Show'}
      </button>
    </div>
  );
}
