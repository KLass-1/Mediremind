import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import authService from '../services/authService';

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const user = authService.getUser();
  const isAuth = authService.isAuthenticated();

  const handleLogout = () => {
    authService.logout();
    navigate('/');
    setMobileOpen(false);
  };

  const dashboardPath = user?.role === 'caretaker' ? '/caretaker-dashboard' : '/patient-dashboard';

  const navLinks = isAuth ? [
    { to: dashboardPath, label: 'Dashboard' },
    { to: '/manual-schedule', label: 'Add Medicine' },
    { to: '/upload-prescription', label: 'Upload Prescription' },
    { to: '/profile', label: 'Profile' }
  ] : [];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-container">
          {/* Logo */}
          <Link to="/" className="logo-link">
            <div className="logo-icon">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <span>
              Medi<span style={{ color: 'var(--primary-600)' }}>Remind</span>
            </span>
          </Link>

          {/* Desktop Links */}
          <div className="nav-links">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`nav-link ${isActive(link.to) ? 'active' : ''}`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Auth Buttons */}
          <div className="nav-actions">
            {isAuth ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '14px', color: 'var(--gray-500)' }}>
                  Hi, <span style={{ fontWeight: '500', color: 'var(--gray-700)' }}>{user?.name?.split(' ')[0]}</span>
                </span>
                <button onClick={handleLogout} className="btn-secondary" style={{ padding: '8px 16px' }}>
                  Logout
                </button>
              </div>
            ) : (
              <>
                <Link to="/login" className="btn-secondary" style={{ padding: '8px 16px' }}>Sign In</Link>
                <Link to="/register" className="btn-primary" style={{ padding: '8px 16px' }}>Get Started</Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="hamburger"
            aria-label="Toggle menu"
          >
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="mobile-menu animate-fade-in">
          {isAuth && (
            <div style={{ padding: '0 16px 16px 16px', borderBottom: '1px solid var(--gray-100)', marginBottom: '8px' }}>
              <p style={{ fontSize: '14px', color: 'var(--gray-500)' }}>Signed in as</p>
              <p style={{ fontSize: '16px', fontWeight: '700', color: 'var(--gray-900)' }}>{user?.name}</p>
            </div>
          )}
          
          {navLinks.length > 0 ? (
            navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className="mobile-nav-link"
                style={isActive(link.to) ? { color: 'var(--primary-700)', backgroundColor: 'var(--primary-50)' } : {}}
              >
                {link.label}
              </Link>
            ))
          ) : (
            <Link to="/" onClick={() => setMobileOpen(false)} className="mobile-nav-link">Home</Link>
          )}

          <div style={{ marginTop: '8px', paddingTop: '12px', borderTop: '1px solid var(--gray-100)' }}>
            {isAuth ? (
              <button 
                onClick={handleLogout} 
                className="mobile-nav-link text-error w-full" 
                style={{ textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <svg style={{width:'18px', height:'18px'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Logout
              </button>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary text-center w-full">Sign In</Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary text-center w-full">Get Started</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
