import React from 'react';
import { Link } from 'react-router-dom';
import { useAuthContext } from '../hooks/useAuthContext';
import { UserIcon, LockIcon } from '../components/Icons';

const Account = () => {
  const { user } = useAuthContext();

  if (!user) {
    return (
      <div className="account-page page-animate">
        <div className="empty-state-box">
          <span className="empty-state-icon">
            <UserIcon size={20} />
          </span>
          <h3 className="empty-state-title">Account Information Unavailable</h3>
          <p className="empty-state-desc">
            Sign in with your AeroClub NITTE account to view your pilot profile details.
          </p>
          <Link to="/login" className="btn-pill-primary">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  const displayName = user.name || (user.email ? user.email.split('@')[0] : 'Pilot');
  const initials =
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'AC';

  return (
    <div className="account-page page-animate">
      <div className="page-intro">
        <span className="eyebrow-caption">
          <span className="eyebrow-dot" aria-hidden="true" />
          Pilot Profile
        </span>
        <h2>
          My <span className="heading-accent">Account</span>
        </h2>
        <p>Authenticated account details from your active Pilot Portal session.</p>
      </div>

      {/* Authenticated Account Overview */}
      <section className="account-card" aria-label="Account Details">
        <div className="account-profile-head">
          <div className="account-identity">
            <div className="account-avatar-lg" aria-hidden="true">
              {initials}
            </div>
            <div className="account-identity-text">
              <h3>{user.name || displayName}</h3>
              {user.email && <p>{user.email}</p>}
            </div>
          </div>

          <span className="status-badge tone-safe">
            <span className="status-badge-dot" aria-hidden="true" />
            <span>Authenticated Session</span>
          </span>
        </div>

        <div className="account-details-grid">
          {user.name && (
            <div className="account-field-box">
              <span className="account-field-label">Pilot Name</span>
              <span className="account-field-value">{user.name}</span>
            </div>
          )}

          {user.email && (
            <div className="account-field-box">
              <span className="account-field-label">Registered Email</span>
              <span className="account-field-value mono">{user.email}</span>
            </div>
          )}

          <div className="account-field-box">
            <span className="account-field-label">Portal Status</span>
            <span className="account-field-value">Active AeroClub Member</span>
          </div>
        </div>

        {!user.name && (
          <p className="account-note">
            Note: Your current login session only provides your registered email address; display
            name is returned when registering a new account.
          </p>
        )}
      </section>

      {/* Change Password Placeholder (Explicitly Not Implemented Yet) */}
      <section className="account-card" aria-label="Change Password Information">
        <div className="account-security-head">
          <div className="account-security-title">
            <span className="focal-icon-wrap" aria-hidden="true">
              <LockIcon size={17} />
            </span>
            <h3>Change Password</h3>
          </div>

          <span className="status-badge tone-info">
            <span className="status-badge-dot" aria-hidden="true" />
            <span>Not Available Yet</span>
          </span>
        </div>

        <p className="account-note">
          Authenticated password changes and email OTP password recovery are planned for a future
          backend update and are not enabled in this release.
        </p>
      </section>
    </div>
  );
};

export default Account;
