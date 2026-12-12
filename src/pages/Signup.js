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
    <form className="auth-card" onSubmit={handleSubmit}>
      <div>
        <h3>Pilot Sign Up</h3>
        <p className="auth-card-sub">Register using your club invite code.</p>
      </div>

      <div className="form-group">
        <label>Pilot Name</label>
        <input
          type="text"
          onChange={(e) => setName(e.target.value)}
          value={name}
          placeholder="Your name"
          required
        />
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
          placeholder="Strong password"
          autoComplete="new-password"
        />
      </div>

      <div className="form-group">
        <label>Club Invite Code</label>
        <input
          type="password"
          onChange={(e) => setInviteCode(e.target.value)}
          value={inviteCode}
          placeholder="Enter the secret code"
          required
        />
      </div>

      <button disabled={isLoading} className="btn-primary" style={{ width: '100%', padding: '10px 16px' }}>
        {isLoading ? 'Creating Account...' : 'Sign Up'}
      </button>
      {error && <div className="error">{error}</div>}
    </form>
  );
};

export default Signup;
