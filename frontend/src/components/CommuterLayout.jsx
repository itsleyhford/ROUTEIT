import { Outlet } from 'react-router-dom';
import SiteHeader from './SiteHeader.jsx';

// Website frame for all commuter pages: top navbar, full-width content, footer.
export default function CommuterLayout() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <div className="site-content">
        <Outlet />
      </div>
      <footer className="site-footer">
        <span>ROUTE IT · Jeepney routes for Cebu City</span>
        <span>Always check the jeepney signboard before you ride.</span>
      </footer>
    </div>
  );
}
