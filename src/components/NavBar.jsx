import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useLang } from '../i18n/index.jsx';

const IconHome = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
);

const IconList = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/>
    <line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
  </svg>
);

const IconPlus = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);

export default function NavBar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { t } = useLang();

  const isActive = (path) => {
    if (path === '/') return pathname === '/';
    return pathname.startsWith(path) && pathname !== '/loans/new';
  };

  return (
    <nav className="nav-bar">
      <NavLink to="/" className={() => `nav-tab ${isActive('/') ? 'active' : ''}`}>
        <IconHome />
        {t('nav_overview')}
      </NavLink>

      <button className="nav-add" onClick={() => navigate('/loans/new')}>
        <div className="nav-add-circle"><IconPlus /></div>
        <span style={{ color: 'var(--text3)', fontSize: 11, fontWeight: 600 }}>{t('nav_new')}</span>
      </button>

      <NavLink to="/loans" className={() => `nav-tab ${isActive('/loans') ? 'active' : ''}`}>
        <IconList />
        {t('nav_loans')}
      </NavLink>
    </nav>
  );
}
