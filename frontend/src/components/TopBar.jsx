import { useNavigate } from 'react-router-dom';

// Page heading for commuter pages. Pass `back` to show a back link (goes to the previous page),
// `subtitle` for a line under the title, and `right` for buttons on the right side.
export default function TopBar({ title, subtitle = null, back = false, right = null }) {
  const navigate = useNavigate();
  return (
    <div className="page-head">
      {back && (
        <button type="button" className="back-link" onClick={() => navigate(-1)}>← Back</button>
      )}
      <div className="row page-head-row">
        <div>
          <h1>{title}</h1>
          {subtitle && <p className="muted page-sub">{subtitle}</p>}
        </div>
        <span className="spacer" />
        {right}
      </div>
    </div>
  );
}
