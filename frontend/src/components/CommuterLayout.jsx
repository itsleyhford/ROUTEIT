import { Outlet } from 'react-router-dom';
import BottomNav from './BottomNav.jsx';

// Mobile-first frame (max 480px wide) with the bottom nav for all commuter pages.
export default function CommuterLayout() {
  return (
    <div className="app-shell">
      <Outlet />
      <BottomNav />
    </div>
  );
}
