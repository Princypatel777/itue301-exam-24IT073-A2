import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

export default function LoginPage() {
  const { customer, token, role, login, logout } = useAuth();
  const navigate = useNavigate();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('customer');
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [error, setError] = useState('');

  // =========================================================================
  // TEMPORARY DEVELOPMENT LOGIN (For testing without backend server)
  // =========================================================================
  function runTempDevLogin({ devName, devEmail, devRole }) {
    login({
      customer: {
        name: devName,
        email: devEmail,
        role: devRole,
      },
      token: `temp-dev-token-${devRole}`,
      role: devRole,
    });

    navigate(devRole === 'agent' ? '/agent' : '/book');
  }

  // =========================================================================
  // REAL API INTEGRATION (Connects to /api/v1/auth/login and /api/v1/auth/register)
  // =========================================================================
  async function submitAuthWithApi() {
    if (isRegisterMode) {
      const registerResponse = await fetch(`${API_BASE_URL}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          phone: phone.trim() || undefined,
        }),
      });

      const registerData = await registerResponse.json().catch(() => ({}));
      if (!registerResponse.ok) {
        throw new Error(registerData?.message || 'Registration failed.');
      }

      setSuccessMessage('Registration successful! Please sign in with your credentials.');
      setIsRegisterMode(false);
      setPassword('');
      return;
    }

    const loginResponse = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: email.trim(),
        password,
      }),
    });

    const loginData = await loginResponse.json().catch(() => ({}));
    if (!loginResponse.ok) {
      throw new Error(loginData?.message || 'Invalid email or password.');
    }

    const userRole = loginData.role || loginData.customer?.role || 'customer';

    if (userRole !== selectedRole) {
      throw new Error(
        `This account has role '${userRole}'. Please select '${userRole}' to sign in.`
      );
    }

    login({
      customer: loginData.customer,
      token: loginData.token,
      role: userRole,
    });

    navigate(userRole === 'agent' ? '/agent' : '/book');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    if (isRegisterMode && !name.trim()) {
      setError('Please enter your full name to register.');
      return;
    }

    if (API_BASE_URL) {
      setSubmitting(true);
      try {
        await submitAuthWithApi();
      } catch (err) {
        if (err instanceof TypeError && err.message === 'Failed to fetch') {
          setError(
            `Cannot reach backend server at ${API_BASE_URL}. Please start the backend server (cd backend && npm start).`
          );
        } else {
          setError(err.message || 'Authentication failed.');
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Fallback temporary development login when VITE_API_URL is not configured
    const derivedName = isRegisterMode
      ? name.trim()
      : email.split('@')[0] || 'User';

    runTempDevLogin({
      devName: derivedName,
      devEmail: email.trim(),
      devRole: isRegisterMode ? 'customer' : selectedRole,
    });
  }

  if (token) {
    return (
      <section className="auth-wrapper">
        <div className="card">
          <div className="page-header">
            <h1>Welcome to SwiftParcel</h1>
            <p>
              Signed in as <strong>{customer?.name || customer?.email}</strong> (
              {role})
            </p>
          </div>

          <div className="form-stack">
            <Link to="/book" className="btn btn-primary btn-full">
              Book a Parcel
            </Link>
            <Link to="/my-parcels" className="btn btn-secondary btn-full">
              View My Parcels
            </Link>
            {role === 'agent' && (
              <Link to="/agent" className="btn btn-secondary btn-full">
                Open Agent Panel
              </Link>
            )}
            <button
              type="button"
              className="btn btn-danger btn-full"
              onClick={logout}
            >
              Logout
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="auth-wrapper">
      <div className="card">
        <div className="page-header">
          <h1>{isRegisterMode ? 'Create Account' : 'Sign In to SwiftParcel'}</h1>
          <p>
            {isRegisterMode
              ? 'Register as a customer to book and track parcels.'
              : 'Sign in as Customer, Agent, or Admin.'}
          </p>
        </div>

        <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            aria-selected={!isRegisterMode}
            className={`auth-tab ${!isRegisterMode ? 'active' : ''}`}
            onClick={() => {
              setIsRegisterMode(false);
              setError('');
              setSuccessMessage('');
            }}
          >
            Login
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isRegisterMode}
            className={`auth-tab ${isRegisterMode ? 'active' : ''}`}
            onClick={() => {
              setIsRegisterMode(true);
              setError('');
              setSuccessMessage('');
            }}
          >
            Register
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {successMessage && <div className="alert alert-success">{successMessage}</div>}

        <form className="form-stack" onSubmit={handleSubmit}>
          {isRegisterMode && (
            <>
              <div className="form-group">
                <label htmlFor="auth-name">Full Name</label>
                <input
                  id="auth-name"
                  type="text"
                  placeholder="e.g. Aarav Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="auth-phone">Phone (optional)</label>
                <input
                  id="auth-phone"
                  type="tel"
                  placeholder="e.g. 9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="auth-email">Email Address</label>
            <input
              id="auth-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {!isRegisterMode && (
            <div className="form-group">
              <label>Role</label>
              <div className="radio-group radio-group-3" role="radiogroup" aria-label="Login role">
                <label className="radio-option">
                  <input
                    type="radio"
                    name="loginRole"
                    value="customer"
                    checked={selectedRole === 'customer'}
                    onChange={(e) => setSelectedRole(e.target.value)}
                  />
                  Customer
                </label>

                <label className="radio-option">
                  <input
                    type="radio"
                    name="loginRole"
                    value="agent"
                    checked={selectedRole === 'agent'}
                    onChange={(e) => setSelectedRole(e.target.value)}
                  />
                  Agent
                </label>

                <label className="radio-option">
                  <input
                    type="radio"
                    name="loginRole"
                    value="admin"
                    checked={selectedRole === 'admin'}
                    onChange={(e) => setSelectedRole(e.target.value)}
                  />
                  Admin
                </label>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={submitting}
          >
            {submitting
              ? 'Please wait...'
              : isRegisterMode
                ? 'Register Customer'
                : 'Login'}
          </button>
        </form>
      </div>
    </section>
  );
}
