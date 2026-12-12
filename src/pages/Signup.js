import { useState } from "react";
import { useSignup } from "../hooks/useSignup";

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { signup, isLoading, error } = useSignup();
  const [inviteCode, setInviteCode] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    await signup(name, email, password, inviteCode);
  };

  return (
    <div className="auth-page-wrap">
      <div className="auth-club-header">
        <span className="eyebrow-caption">AEROCLUB NITTE</span>
        <p className="club-motto">We not only navigate skies, we also navigate dreams</p>
      </div>

      <form className="signup" onSubmit={handleSubmit}>
        <h3>Sign Up</h3>
        <p className="form-subtitle">Register as an AeroClub NITTE pilot.</p>

        <div className="form-group">
          <label>Pilot Name:</label>
          <input
            type="text"
            onChange={(e) => setName(e.target.value)}
            value={name}
            placeholder="Your name"
            required
          />
        </div>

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
            placeholder="Strong password"
            autoComplete="new-password"
          />
        </div>

        <div className="form-group">
          <label>Club Invite Code:</label>
          <input
            type="password"
            onChange={(e) => setInviteCode(e.target.value)}
            value={inviteCode}
            placeholder="Enter the secret code"
            required
          />
        </div>

        <button
          disabled={isLoading}
          className="btn-pill-primary"
          style={{ width: '100%', padding: '11px 20px' }}
        >
          {isLoading ? 'Creating account...' : 'Sign Up'}
        </button>
        {error && <div className="error">{error}</div>}
      </form>
    </div>
  );
};

export default Signup;
