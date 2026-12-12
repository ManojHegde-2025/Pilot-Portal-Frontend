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
    <form className="auth-card" onSubmit={handleSubmit}>
      <div>
        <h3>Pilot Login</h3>
        <p className="auth-card-sub">Sign in with your AeroClub NITTE account.</p>
      </div>

      <div className="form-group">
        <label>Email</label>
        <input
          type="email"
          onChange={(e) => setEmail(e.target.value)}
          value={email}
          placeholder="pilot@aeroclubnitte.in"
          autoComplete="email"
        />
      </div>

      <div className="form-group">
        <label>Password</label>
        <input
          type="password"
          onChange={(e) => setPassword(e.target.value)}
          value={password}
          placeholder="Enter your password"
          autoComplete="current-password"
        />
      </div>

      <button disabled={isLoading} className="btn-primary" style={{ width: '100%', padding: '10px 16px' }}>
        {isLoading ? 'Authenticating...' : 'Login'}
      </button>
      {error && <div className="error">{error}</div>}
    </form>
  );
};

export default Login;
