import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuthContext } from '../hooks/useAuthContext';
import { useToast } from '../context/ToastContext';
import { API_BASE_URL } from '../utils/api';
import ChangePasswordCard from '../components/ChangePasswordCard';
import { UserIcon, EditIcon, SafeFlightIcon } from '../components/Icons';

const PROFILE_NAME_MIN_LENGTH = 2;
const PROFILE_NAME_MAX_LENGTH = 80;

export function validateProfileName(rawName) {
  if (typeof rawName !== 'string') {
    return { valid: false, error: 'Please enter a valid name.' };
  }
  const cleaned = Array.from(rawName)
    .filter((ch) => {
      const code = ch.charCodeAt(0);
      return code >= 32 && code !== 127;
    })
    .join('')
    .trim();
  const trimmed = cleaned;
  if (!trimmed) {
    return { valid: false, error: 'Name cannot be empty or whitespace only.' };
  }
  if (trimmed.length < PROFILE_NAME_MIN_LENGTH) {
    return {
      valid: false,
      error: `Name must be at least ${PROFILE_NAME_MIN_LENGTH} characters long.`,
    };
  }
  if (trimmed.length > PROFILE_NAME_MAX_LENGTH) {
    return {
      valid: false,
      error: `Name cannot exceed ${PROFILE_NAME_MAX_LENGTH} characters.`,
    };
  }
  return { valid: true, name: trimmed };
}

const Account = () => {
  const { user, updateUser } = useAuthContext();
  const { showToast } = useToast();

  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState('');

  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [isSavingName, setIsSavingName] = useState(false);
  const [nameError, setNameError] = useState('');
  const [nameSuccess, setNameSuccess] = useState('');

  const fetchProfile = useCallback(
    async (signal) => {
      if (!user?.token) return;
      setIsProfileLoading(true);
      setProfileError('');

      try {
        const response = await fetch(`${API_BASE_URL}/api/user/profile`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
          signal,
        });

        const json = await response.json();
        if (!response.ok) {
          throw new Error(json.error || 'Could not load account profile.');
        }

        if (typeof updateUser === 'function') {
          updateUser({
            name: typeof json.name === 'string' ? json.name : '',
            email: json.email || user.email,
          });
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return;
        setProfileError(err?.message || 'Unable to load your latest profile details.');
      } finally {
        setIsProfileLoading(false);
      }
    },
    // Only re-fetch when token changes; updateUser stays stable except via token lifecycle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user?.token]
  );

  useEffect(() => {
    if (!user?.token) return undefined;
    const controller = new AbortController();
    fetchProfile(controller.signal);
    return () => controller.abort();
  }, [user?.token, fetchProfile]);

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

  const registeredName = typeof user.name === 'string' ? user.name.trim() : '';
  const initials = registeredName
    ? registeredName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase() || 'AC'
    : 'AC';

  const handleStartEdit = () => {
    setNameInput(registeredName);
    setNameError('');
    setNameSuccess('');
    setIsEditingName(true);
  };

  const handleCancelEdit = () => {
    setNameInput(registeredName);
    setNameError('');
    setIsEditingName(false);
  };

  const handleSaveName = async (e) => {
    e.preventDefault();
    if (!user?.token || isSavingName) return;

    setNameError('');
    setNameSuccess('');

    const validation = validateProfileName(nameInput);
    if (!validation.valid) {
      setNameError(validation.error);
      return;
    }

    setIsSavingName(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/update-profile`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({ name: validation.name }),
      });

      const json = await response.json();
      if (!response.ok) {
        const msg = json.error || 'Could not update your registered name.';
        setNameError(msg);
        showToast({ type: 'error', title: 'Update Failed', message: msg });
        return;
      }

      const updatedName = typeof json.name === 'string' ? json.name : validation.name;
      if (typeof updateUser === 'function') {
        updateUser({
          name: updatedName,
          email: json.email || user.email,
        });
      }

      const successMsg = json.message || 'Profile name updated successfully.';
      setIsEditingName(false);
      setNameInput(updatedName);
      setNameSuccess(successMsg);
      showToast({
        type: 'success',
        title: 'Profile Updated',
        message: `Registered name set to ${updatedName}.`,
      });
    } catch {
      const msg = 'Could not connect to the server to update your name.';
      setNameError(msg);
      showToast({ type: 'error', title: 'Network Error', message: msg });
    } finally {
      setIsSavingName(false);
    }
  };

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
        <p>Authenticated account details from your AeroClub NITTE Pilot Portal profile.</p>
      </div>

      {/* Authenticated Account Overview */}
      <section className="account-card" aria-label="Account Details">
        <div className="account-profile-head">
          <div className="account-identity">
            <div className="account-avatar-lg" aria-hidden="true">
              {initials}
            </div>
            <div className="account-identity-text">
              <h3>
                {isProfileLoading && !registeredName
                  ? 'Loading profile...'
                  : registeredName || 'Name Not Set'}
              </h3>
              {user.email && <p>{user.email}</p>}
            </div>
          </div>

          <div className="account-head-actions">
            {!isEditingName && (
              <button
                type="button"
                className="btn-pill-ghost account-edit-trigger"
                onClick={handleStartEdit}
              >
                <EditIcon size={14} />
                <span>{registeredName ? 'Edit Name' : 'Add Name'}</span>
              </button>
            )}
            <span className="status-badge tone-safe">
              <span className="status-badge-dot" aria-hidden="true" />
              <span>Authenticated Session</span>
            </span>
          </div>
        </div>

        {profileError && (
          <div className="error account-profile-alert" role="alert">
            <span>{profileError}</span>
            <button
              type="button"
              className="btn-pill-ghost"
              onClick={() => fetchProfile()}
              style={{ marginLeft: '10px', padding: '4px 10px', fontSize: '0.78rem' }}
            >
              Retry
            </button>
          </div>
        )}

        {nameSuccess && (
          <div className="success-banner" role="status">
            <SafeFlightIcon size={16} />
            <span>{nameSuccess}</span>
          </div>
        )}

        {isEditingName ? (
          <form className="account-edit-form" onSubmit={handleSaveName} noValidate>
            <div className="form-group">
              <label htmlFor="account-edit-name-input">Registered Pilot Name</label>
              <input
                id="account-edit-name-input"
                type="text"
                className="form-input"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Enter your full name"
                maxLength={PROFILE_NAME_MAX_LENGTH}
                autoComplete="name"
                required
              />
            </div>

            {nameError && (
              <div className="error" role="alert">
                {nameError}
              </div>
            )}

            <div className="account-edit-actions">
              <button
                type="submit"
                className="btn-pill-primary"
                disabled={isSavingName}
              >
                {isSavingName && <span className="btn-spinner" aria-hidden="true" />}
                <span>{isSavingName ? 'Saving...' : 'Save Name'}</span>
              </button>

              <button
                type="button"
                className="btn-pill-ghost"
                onClick={handleCancelEdit}
                disabled={isSavingName}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="account-details-grid">
            <div className="account-field-box">
              <span className="account-field-label">Pilot Name</span>
              <span className="account-field-value">
                {isProfileLoading && !registeredName
                  ? 'Loading...'
                  : registeredName || 'Not set'}
              </span>
            </div>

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
        )}

        {!isProfileLoading && !registeredName && !isEditingName && (
          <p className="account-note">
            No pilot name is saved on your account yet. Click &ldquo;Add Name&rdquo; to set your
            registered name.
          </p>
        )}
      </section>

      {/* Functional Email OTP Change Password */}
      <ChangePasswordCard user={user} />
    </div>
  );
};

export default Account;
