import { useNavigate } from 'react-router-dom';

// Fixed header for commuter screens. Pass `back` to show a back arrow (goes to the previous screen).
export default function TopBar({ title, back = false, right = null }) {
  const navigate = useNavigate();
  return (
    <header className="top-bar">
      {back && (
        <button type="button" className="icon-btn" aria-label="Back" onClick={() => navigate(-1)}>←</button>
      )}
      <h1>{title}</h1>
      <span className="spacer" />
      {right}
    </header>
  );
}
