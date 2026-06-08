import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, CheckSquare, Shield } from 'lucide-react';
import styles from './Navbar.module.css';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null; // Hide navigation bar for login / register pages

  return (
    <nav className={styles.navbar}>
      {/* Brand logo details */}
      <div className={styles.brand} style={{ cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>
        <CheckSquare size={24} strokeWidth={2.5} />
        <span>Taskflow</span>
      </div>

      {/* Navigation routes links */}
      <ul className={styles.navLinks}>
        <li>
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              isActive ? `${styles.link} ${styles.activeLink}` : styles.link
            }
          >
            Dashboard
          </NavLink>
        </li>
        {isAdmin && (
          <li>
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                isActive ? `${styles.link} ${styles.activeLink}` : styles.link
              }
              style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <Shield size={14} />
              <span>Admin Panel</span>
            </NavLink>
          </li>
        )}
      </ul>

      {/* User profile actions */}
      <div className={styles.profileArea}>
        <div className={styles.userInfo}>
          <span className={styles.userName}>{user.name}</span>
          <span
            className={`${styles.userBadge} ${
              user.role === 'admin' ? styles.badgeAdmin : styles.badgeUser
            }`}
          >
            {user.role}
          </span>
        </div>
        <button onClick={handleLogout} className={styles.logoutBtn} title="Sign Out">
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
