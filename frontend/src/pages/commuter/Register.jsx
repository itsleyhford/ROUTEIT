// 04 – Register: two-step sign-up like PH ride apps
//   Step 1: your details (first name, last name, +63 mobile, email)
//   Step 2: secure your account (password + confirm, agree to Terms & Privacy)
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { api, qs } from '../../api/client.js';
import PhoneInput, { isValidPhMobile } from '../../components/PhoneInput.jsx';
import PasswordInput from '../../components/PasswordInput.jsx';

const NAME_OK = /^[\p{L} .'-]+$/u;
const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function TermsModal({ onClose }) {
  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="terms-title" onClick={(e) => e.stopPropagation()}>
        <h3 id="terms-title">Terms &amp; Privacy Policy</h3>
        <div className="caption terms-body">
          <p><strong>Using ROUTE IT.</strong> ROUTE IT gives jeepney route suggestions for Cebu City based on data kept by our administrators. Routes can change, so always check the jeepney signboard before you ride.</p>
          <p><strong>Your data.</strong> We collect your name, mobile number and email to create your account, and we save the routes you choose to keep. We record log-ins and account changes for security. We do not sell or share your data.</p>
          <p><strong>Your rights.</strong> Under the Data Privacy Act of 2012 (RA 10173), you can view and correct your details in your Profile, or ask an administrator to deactivate your account.</p>
          <p className="muted">This is a student capstone project of the University of Cebu Banilad.</p>
        </div>
        <div className="actions"><button type="button" className="btn btn-primary" onClick={onClose}>Got it</button></div>
      </div>
    </div>
  );
}

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ firstName: '', lastName: '', mobile: '', email: '', password: '', confirm: '', agreeTerms: false });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const pw = form.password;
  const rules = [
    { ok: pw.length >= 8, text: 'At least 8 characters' },
    { ok: /[A-Za-z]/.test(pw), text: 'At least one letter' },
    { ok: /\d/.test(pw), text: 'At least one number' },
  ];

  async function nextStep(e) {
    e.preventDefault();
    const err = {};
    if (!form.firstName.trim() || !NAME_OK.test(form.firstName.trim())) err.firstName = 'Enter your first name (letters only).';
    if (!form.lastName.trim() || !NAME_OK.test(form.lastName.trim())) err.lastName = 'Enter your last name (letters only).';
    if (!isValidPhMobile(form.mobile)) err.mobile = 'Enter a valid PH mobile number, e.g. 917 123 4567.';
    if (!EMAIL_OK.test(form.email.trim())) err.email = 'Enter a valid email address.';
    setErrors(err);
    setServerError('');
    if (Object.keys(err).length) return;

    // Warn early if the email or mobile number is already registered.
    setBusy(true);
    try {
      const d = await api.get(`/auth/check${qs({ email: form.email.trim(), mobile: `+63${form.mobile}` })}`);
      const taken = {};
      if (d.emailTaken) taken.email = 'This email already has an account. Log in instead.';
      if (d.mobileTaken) taken.mobile = 'This mobile number is already registered.';
      setErrors(taken);
      if (!Object.keys(taken).length) setStep(2);
    } catch (err2) {
      setServerError(err2.message);
    } finally {
      setBusy(false);
    }
  }

  async function submit(e) {
    e.preventDefault();
    const err = {};
    if (rules.some((r) => !r.ok)) err.password = 'Your password does not meet all the rules below.';
    if (form.password !== form.confirm) err.confirm = 'Passwords don’t match.';
    if (!form.agreeTerms) err.agreeTerms = 'Please agree to continue.';
    setErrors(err);
    if (Object.keys(err).length) return;

    setBusy(true);
    setServerError('');
    try {
      await register({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        mobile: `+63${form.mobile}`,
        email: form.email.trim(),
        password: form.password,
        agreeTerms: form.agreeTerms,
      });
      navigate('/home', { replace: true });
    } catch (err2) {
      setServerError(err2.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="row auth-top">
        {step === 2
          ? <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStep(1)}>← Back</button>
          : <Link to="/" className="logo-plate" aria-label="ROUTE IT home">ROUTE IT</Link>}
      </div>

      <div className="stepper" aria-label={`Step ${step} of 2`}>
        <span className={step >= 1 ? 'on' : ''} /><span className={step >= 2 ? 'on' : ''} />
      </div>
      <p className="caption" style={{ margin: '0 0 4px' }}>Step {step} of 2</p>

      <div key={step} className={step === 2 ? 'auth-anim from-right' : 'auth-anim from-left'}>
      {step === 1 ? (
        <>
          <h1>Create your account</h1>
          <p className="muted">Tell us a bit about yourself.</p>
          <form className="stack" onSubmit={nextStep} noValidate>
            {serverError && <div className="alert alert-error" role="alert">{serverError}</div>}
            <div className="form-grid two">
              <div className="field">
                <label htmlFor="firstName">First name</label>
                <input id="firstName" className={`input ${errors.firstName ? 'invalid' : ''}`} autoComplete="given-name" value={form.firstName} onChange={set('firstName')} />
                {errors.firstName && <span className="field-error">{errors.firstName}</span>}
              </div>
              <div className="field">
                <label htmlFor="lastName">Last name</label>
                <input id="lastName" className={`input ${errors.lastName ? 'invalid' : ''}`} autoComplete="family-name" value={form.lastName} onChange={set('lastName')} />
                {errors.lastName && <span className="field-error">{errors.lastName}</span>}
              </div>
            </div>
            <div className="field">
              <label htmlFor="mobile">Mobile number</label>
              <PhoneInput id="mobile" digits={form.mobile} onChange={(d) => setForm({ ...form, mobile: d })} invalid={Boolean(errors.mobile)} />
              {errors.mobile ? <span className="field-error">{errors.mobile}</span> : <span className="caption">You can use this to log in.</span>}
            </div>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" className={`input ${errors.email ? 'invalid' : ''}`} type="email" autoComplete="email" placeholder="juan@email.com" value={form.email} onChange={set('email')} />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>
            <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Checking…' : 'Next'}</button>
            <p className="caption" style={{ textAlign: 'center' }}>Already have an account? <Link to="/login">Log in</Link></p>
          </form>
        </>
      ) : (
        <>
          <h1>Secure your account</h1>
          <p className="muted">Hi {form.firstName.trim()}! Set a password for {form.email.trim()}.</p>
          <form className="stack" onSubmit={submit} noValidate>
            {serverError && <div className="alert alert-error" role="alert">{serverError}</div>}
            <div className="field">
              <label htmlFor="password">Password</label>
              <PasswordInput id="password" value={form.password} onChange={set('password')} invalid={Boolean(errors.password)} />
              {errors.password && <span className="field-error">{errors.password}</span>}
              <ul className="pw-rules">
                {rules.map((r) => <li key={r.text} className={r.ok ? 'ok' : ''}>{r.ok ? '✓' : '•'} {r.text}</li>)}
              </ul>
            </div>
            <div className="field">
              <label htmlFor="confirm">Confirm password</label>
              <PasswordInput id="confirm" value={form.confirm} onChange={set('confirm')} invalid={Boolean(errors.confirm)} />
              {errors.confirm && <span className="field-error">{errors.confirm}</span>}
            </div>
            <label className="check-row">
              <input type="checkbox" checked={form.agreeTerms} onChange={set('agreeTerms')} />
              <span>
                I agree to the{' '}
                <button type="button" className="link-btn" onClick={() => setShowTerms(true)}>Terms &amp; Privacy Policy</button>
              </span>
            </label>
            {errors.agreeTerms && <span className="field-error">{errors.agreeTerms}</span>}
            <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Creating account…' : 'Sign up'}</button>
          </form>
        </>
      )}
      </div>
      {showTerms && <TermsModal onClose={() => setShowTerms(false)} />}
    </>
  );
}
