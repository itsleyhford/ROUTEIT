// 62 – Admin Profile
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProfileForm } from '../commuter/Profile.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function AdminProfile() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState(false);

  return (
    <>
      <div className="admin-header">
        <h1>My Profile</h1><span className="spacer" />
        <button type="button" className="btn btn-secondary" onClick={() => setConfirm(true)}>Log Out</button>
      </div>
      <div style={{ maxWidth: 760 }}><ProfileForm /></div>
      {confirm && (
        <ConfirmModal title="Log out?" message="You will return to the admin log in page." confirmLabel="Log Out"
          onConfirm={async () => { await logout(); navigate('/admin/login', { replace: true }); }}
          onCancel={() => setConfirm(false)} />
      )}
    </>
  );
}
