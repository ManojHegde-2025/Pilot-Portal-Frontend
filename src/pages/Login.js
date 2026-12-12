import { useState } from "react";
import { useLogin } from "../hooks/useLogin";
import PasswordField from "../components/PasswordField";

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, isLoading, error } = useLogin();

  const handleSubmit = async (e) => {
    e.preventDefault();
    await login(email, password);
  };

  return (
    <div className="auth-page-wrap page-animate">
      <div className="auth-club-header">
        <span className="eyebrow-caption">
          <span className="eyebrow-dot" aria-hidden="true" />
          AEROCLUB NITTE
        </span>
        <h2 className="auth-club-title">
          Pilot <span className="heading-accent">Portal</span>
        </h2>
        <p className="club-motto">We Don&apos;t Just Navigate Skies, We Navigate Dreams</p>
      </div>

      <form className="login" onSubmit={handleSubmit}>
        <h3>Login</h3>
        <p className="form-subtitle">Access your AeroClub NITTE Pilot Portal account.</p>

        <div className="form-group">
          <label htmlFor="login-email">Email:</label>
          <input
            id="login-email"
            type="email"
            onChange={(e) => setEmail(e.target.value)}
            value={email}
            placeholder="pilot@aeroclubnitte.in"
            autoComplete="email"
          />
        </div>

        <PasswordField
          id="login-password"
          label="Password:"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          autoComplete="current-password"
        />

        <button
          disabled={isLoading}
          className="btn-pill-primary"
          style={{ width: '100%', padding: '11px 20px' }}
        >
          {isLoading && <span className="btn-spinner" aria-hidden="true" />}
          <span>{isLoading ? 'Logging in...' : 'Login'}</span>
        </button>
        {error && <div className="error" role="alert">{error}</div>}
      </form>
    </div>
  );
};

export default Login;
