import { useState } from "react";
import { useSignup } from "../hooks/useSignup";
import PasswordField from "../components/PasswordField";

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

      <form className="signup" onSubmit={handleSubmit}>
        <h3>Sign Up</h3>
        <p className="form-subtitle">Register as an AeroClub NITTE pilot.</p>

        <div className="form-group">
          <label htmlFor="signup-name">Pilot Name:</label>
          <input
            id="signup-name"
            type="text"
            onChange={(e) => setName(e.target.value)}
            value={name}
            placeholder="Your name"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="signup-email">Email:</label>
          <input
            id="signup-email"
            type="email"
            onChange={(e) => setEmail(e.target.value)}
            value={email}
            placeholder="pilot@aeroclubnitte.in"
            autoComplete="email"
          />
        </div>

        <PasswordField
          id="signup-password"
          label="Password:"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Strong password"
          autoComplete="new-password"
        />

        <div className="form-group">
          <label htmlFor="signup-invite">Club Invite Code:</label>
          <input
            id="signup-invite"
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
          {isLoading && <span className="btn-spinner" aria-hidden="true" />}
          <span>{isLoading ? 'Creating account...' : 'Sign Up'}</span>
        </button>
        {error && <div className="error" role="alert">{error}</div>}
      </form>
    </div>
  );
};

export default Signup;
