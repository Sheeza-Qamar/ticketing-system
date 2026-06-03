import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  MdDashboard, MdConfirmationNumber, MdPeople, MdLogout,
  MdMenu, MdClose, MdPerson, MdKeyboardArrowDown
} from 'react-icons/md';
import styles from './AdminLayout.module.css';
import { APP_NAME } from '../../constants/appBranding';
import '../../styles/adminTheme.css';

const navItems = [
  { to: '/dashboard', icon: MdDashboard,           label: 'Dashboard' },
  { to: '/tickets',   icon: MdConfirmationNumber,   label: 'Tickets'   },
  { to: '/users',     icon: MdPeople,               label: 'Users', adminOnly: true },
];

export default function AdminLayout({ children }) {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className={`${styles.shell} admin-theme`}>
      <aside className={`${styles.sidebar} ${sidebarOpen ? '' : styles.collapsed}`}>
        <Link to="/dashboard" className={styles.logo}>
          <span className={styles.logoMark}>⬡</span>
          {sidebarOpen && <span className={styles.logoText}>{APP_NAME}</span>}
        </Link>

        <nav className={styles.nav}>
          {navItems.map(({ to, icon: Icon, label, adminOnly }) => {
            if (adminOnly && !isAdmin) return null;
            return (
              <NavLink
                key={to} to={to}
                className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
              >
                <Icon size={20} />
                {sidebarOpen && <span>{label}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className={styles.sidebarBottom}>
          <button className={styles.navItem} onClick={handleLogout}>
            <MdLogout size={20} />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className={styles.main}>
        {/* Topbar */}
        <header className={styles.topbar}>
          <button className={styles.menuBtn} onClick={() => setSidebarOpen(v => !v)}>
            {sidebarOpen ? <MdClose size={22} /> : <MdMenu size={22} />}
          </button>
          <div className={styles.topbarRight}>
            <div className={styles.profile} onClick={() => setProfileOpen(v => !v)}>
              <div className={styles.avatar}>
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </div>
              <div className={styles.profileInfo}>
                <span className={styles.profileName}>{user?.firstName} {user?.lastName}</span>
                <span className={styles.profileRole}>{user?.role?.replace('ROLE_', '')}</span>
              </div>
              <MdKeyboardArrowDown size={16} className={styles.chevron} />
              {profileOpen && (
                <div className={styles.dropdown}>
                  <div className={styles.dropdownHeader}>
                    <div className={styles.avatarLg}>{user?.firstName?.[0]}{user?.lastName?.[0]}</div>
                    <div>
                      <div style={{ fontWeight: 700, color: '#0f172a' }}>{user?.firstName} {user?.lastName}</div>
                      <div className={styles.dropdownEmail}>{user?.email}</div>
                    </div>
                  </div>
                  <hr className={styles.dropdownDivider} />
                  <button className={styles.dropdownItem} onClick={handleLogout}>
                    <MdLogout size={16} /> Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className={styles.content}>
          {children}
        </main>
      </div>
    </div>
  );
}
