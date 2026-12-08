import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  function handleLogout() {
    logout();
    navigate('/');
  }

  const isLoginPage = pathname === '/';

  return (
    <header className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon" aria-hidden="true">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
              <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
              <line x1="12" y1="22.08" x2="12" y2="12" />
            </svg>
          </span>
          Swift<span>Parcel</span>
        </Link>

        {!isLoginPage && (
          <>
            <nav className="navbar-links" aria-label="Primary Navigation">
              <Link
                to="/"
                className={`nav-link ${pathname === '/' ? 'active' : ''}`}
              >
                Home
              </Link>
              {role !== 'agent' && (
                <Link
                  to="/book"
                  className={`nav-link ${pathname === '/book' ? 'active' : ''}`}
                >
                  Book Parcel
                </Link>
              )}
              <Link
                to="/my-parcels"
                className={`nav-link ${pathname === '/my-parcels' ? 'active' : ''}`}
              >
                My Parcels
              </Link>
              {(!token || role === 'agent') && (
                <Link
                  to="/agent"
                  className={`nav-link ${pathname === '/agent' ? 'active' : ''}`}
                >
                  Agent Panel
                </Link>
              )}
            </nav>

            {token && (
              <div className="navbar-user">
                <span>{customer?.name || customer?.email}</span>
                {role && <span className="role-pill">{role}</span>}
                <button
                  type="button"
                  className="btn btn-outline-light"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </header>
  );
}
