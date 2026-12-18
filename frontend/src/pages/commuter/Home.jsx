// 05 – Home: origin and destination search (Route Search Management)
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import TopBar from '../../components/TopBar.jsx';
import PlaceInput from '../../components/PlaceInput.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');

  function submit(e) {
    e.preventDefault();
    navigate(`/results?${new URLSearchParams({ origin, destination })}`);
  }

  function swap() {
    setOrigin(destination);
    setDestination(origin);
  }

  return (
    <>
      <TopBar title="ROUTE IT" />
      <main className="page stack">
        <div>
          <h2>Hi, {user?.fullName?.split(' ')[0]}!</h2>
          <p className="muted">Where are you going today?</p>
        </div>
        <form className="card stack" onSubmit={submit}>
          <PlaceInput label="From" value={origin} onChange={setOrigin} placeholder="e.g. USC TC, Colon, IT Park" />
          <button type="button" className="btn btn-ghost btn-sm" onClick={swap} aria-label="Swap origin and destination">⇅ Swap</button>
          <PlaceInput label="To" value={destination} onChange={setDestination} placeholder="e.g. Ayala, SM, Carbon" />
          <button className="btn btn-primary btn-block" disabled={!origin.trim() || !destination.trim()}>Find Route</button>
        </form>
        <Link to="/codes" className="card card-link">
          <h3># Search by jeepney code</h3>
          <p className="caption" style={{ margin: 0 }}>Already know the code? See its route and stops.</p>
        </Link>
      </main>
    </>
  );
}
