import { useState } from "react";
import { useLogin } from "../hooks/useLogin";

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, isLoading, error } = useLogin();

  const handleSubmit = async (e) => {
    e.preventDefault();
    await login(email, password);
  };

  return (
    <div className="auth-page-wrap">
      <div className="auth-club-header">
        <span className="eyebrow-caption">AEROCLUB NITTE</span>
        <p className="club-motto">We not only navigate skies, we also navigate dreams</p>
      </div>

      <form className="login" onSubmit={handleSubmit}>
        <h3>Login</h3>
        <p className="form-subtitle">Access your AeroClub NITTE Pilot Portal account.</p>

        <div className="form-group">
          <label>Email:</label>
          <input
            type="email"
            onChange={(e) => setEmail(e.target.value)}
            value={email}
            placeholder="pilot@aeroclubnitte.in"
            autoComplete="email"
          />
        </div>

        <div className="form-group">
          <label>Password:</label>
          <input
            type="password"
            onChange={(e) => setPassword(e.target.value)}
            value={password}
            placeholder="Enter your password"
            autoComplete="current-password"
          />
        </div>

        <button
          disabled={isLoading}
          className="btn-pill-primary"
          style={{ width: '100%', padding: '11px 20px' }}
        >
          {isLoading ? 'Logging in...' : 'Login'}
        </button>
        {error && <div className="error">{error}</div>}
      </form>
    </div>
  );
};

export default Login;
