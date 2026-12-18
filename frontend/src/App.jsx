// All pages and their URLs. Numbers in comments match the Figma frame names.
import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import CommuterLayout from './components/CommuterLayout.jsx';
import AdminLayout from './components/AdminLayout.jsx';

import Landing from './pages/Landing.jsx';
import AuthLayout from './components/AuthLayout.jsx';
import Login from './pages/commuter/Login.jsx';
import ChangePassword from './pages/ChangePassword.jsx';
import OfflineBanner from './components/OfflineBanner.jsx';
import Register from './pages/commuter/Register.jsx';
import Home from './pages/commuter/Home.jsx';
import RouteResults from './pages/commuter/RouteResults.jsx';
import RouteDetails from './pages/commuter/RouteDetails.jsx';
import CodeSearch from './pages/commuter/CodeSearch.jsx';
import CodeDetails from './pages/commuter/CodeDetails.jsx';
import MyReports from './pages/commuter/MyReports.jsx';
import SavedRoutes from './pages/commuter/SavedRoutes.jsx';
import Profile from './pages/commuter/Profile.jsx';

import Reports from './pages/admin/Reports.jsx';
import Ratings from './pages/admin/Ratings.jsx';
import AdminLogin from './pages/admin/AdminLogin.jsx';
import Dashboard from './pages/admin/Dashboard.jsx';
import RouteList from './pages/admin/RouteList.jsx';
import RouteForm from './pages/admin/RouteForm.jsx';
import BoardingPoints from './pages/admin/BoardingPoints.jsx';
import Landmarks from './pages/admin/Landmarks.jsx';
import Users from './pages/admin/Users.jsx';
import ActivityLogs from './pages/admin/ActivityLogs.jsx';
import AdminProfile from './pages/admin/AdminProfile.jsx';

export default function App() {
  return (
    <>
    <OfflineBanner />
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />                 {/* Landing page */}
      {/* One shared layout, so switching between these pages only animates the form */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />            {/* 03 */}
        <Route path="/register" element={<Register />} />      {/* 04 */}
        <Route path="/admin/login" element={<AdminLogin />} /> {/* 50 */}
        <Route path="/change-password" element={<ChangePassword />} /> {/* after an admin reset */}
      </Route>

      {/* Commuter: login required before searching */}
      <Route element={<ProtectedRoute role="commuter" />}>
        <Route element={<CommuterLayout />}>
          <Route path="/home" element={<Home />} />                {/* 05 */}
          <Route path="/results" element={<RouteResults />} />     {/* 07 */}
          <Route path="/route" element={<RouteDetails />} />       {/* 08 + 09 */}
          <Route path="/codes" element={<CodeSearch />} />         {/* 10 */}
          <Route path="/codes/:code" element={<CodeDetails />} />  {/* 11 */}
          <Route path="/saved" element={<SavedRoutes />} />        {/* 13 */}
          <Route path="/reports" element={<MyReports />} />        {/* Route issue reports */}
          <Route path="/profile" element={<Profile />} />          {/* 14 + 15 */}
        </Route>
      </Route>

      {/* Admin */}
      <Route element={<ProtectedRoute role="admin" redirectTo="/admin/login" />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />               {/* Admin dashboard */}
          <Route path="routes" element={<RouteList />} />                  {/* 51 */}
          <Route path="routes/new" element={<RouteForm />} />              {/* 52 */}
          <Route path="routes/:id" element={<RouteForm />} />              {/* 53 / 54 */}
          <Route path="boarding-points" element={<BoardingPoints />} />    {/* 55–57 */}
          <Route path="landmarks" element={<Landmarks />} />               {/* 58 */}
          <Route path="users" element={<Users />} />                       {/* 59 / 60 */}
          <Route path="activity-logs" element={<ActivityLogs />} />        {/* 61 */}
          <Route path="reports" element={<Reports />} />                   {/* Route issue reports */}
          <Route path="ratings" element={<Ratings />} />                   {/* Route ratings */}
          <Route path="profile" element={<AdminProfile />} />              {/* 62 */}
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </>
  );
}
