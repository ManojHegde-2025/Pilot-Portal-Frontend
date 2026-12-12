import React, { useState, useEffect, useCallback } from 'react';
import { API_BASE_URL } from '../utils/api';
import { useToast } from '../context/ToastContext';
import PasswordField from './PasswordField';
import { LockIcon, SafeFlightIcon } from './Icons';

export function maskEmail(email) {
  if (!email || typeof email !== 'string' || !email.includes('@')) return '';
  const [local, domain] = email.split('@');
  if (local.length <= 1) return `*@${domain}`;
  if (local.length === 2) return `${local[0]}*@${domain}`;
  return `${local.slice(0, 2)}${'*'.repeat(Math.min(local.length - 2, 5))}@${domain}`;
}

const ChangePasswordCard = ({ user }) => {
  const { showToast } = useToast();

  const [step, setStep] = useState('idle'); // 'idle' | 'verify'
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [isRequesting, setIsRequesting] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = setInterval(() => {
      setCooldownSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownSeconds]);

  const clearSensitiveFields = useCallback(() => {
    setOtp('');
    setNewPassword('');
    setConfirmPassword('');
  }, []);

  const handleRequestOtp = async () => {
    if (!user?.token || isRequesting || cooldownSeconds > 0) return;

    setIsRequesting(true);
    setError('');
    setSuccessMessage('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/user/change-password/request-otp`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      const json = await response.json();

      if (!response.ok) {
        if (response.status === 429 && json.retryAfterSeconds) {
          setCooldownSeconds(Number(json.retryAfterSeconds));
        }
        const msg = json.error || 'Could not send verification code.';
        setError(msg);
        showToast({ type: 'error', title: 'Verification Code Error', message: msg });
        return;
      }

      clearSensitiveFields();
      setCooldownSeconds(Number(json.cooldownSeconds) || 60);
      setStep('verify');
      showToast({
        type: 'success',
        title: 'Verification Code Sent',
        message: 'Check your registered email for the 6-digit code.',
      });
    } catch {
      const msg = 'Could not connect to the server to send verification code.';
      setError(msg);
      showToast({ type: 'error', title: 'Network Error', message: msg });
    } finally {
      setIsRequesting(false);
    }
  };

  const handleVerifyAndSubmit = async (e) => {
    e.preventDefault();
    if (!user?.token || isVerifying) return;

    setError('');
    setSuccessMessage('');

    const cleanOtp = otp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      const msg = 'Please enter the 6-digit numeric verification code.';
      setError(msg);
      return;
    }

    if (!newPassword || !confirmPassword) {
      setError('Please enter and confirm your new password.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setIsVerifying(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/change-password/verify-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({
          otp: cleanOtp,
          newPassword,
          confirmPassword,
        }),
      });
      const json = await response.json();

      if (!response.ok) {
        const msg =
          json.remainingAttempts !== undefined
            ? `${json.error} (${json.remainingAttempts} attempts remaining)`
            : json.error || 'Could not update password.';
        setError(msg);
        showToast({ type: 'error', title: 'Password Update Failed', message: msg });
        return;
      }

      clearSensitiveFields();
      setStep('idle');
      setCooldownSeconds(0);
      const okMsg = json.message || 'Password updated successfully.';
      setSuccessMessage(okMsg);
      showToast({
        type: 'success',
        title: 'Password Updated',
        message: okMsg,
      });
    } catch {
      const msg = 'Could not connect to the server to update password.';
      setError(msg);
      showToast({ type: 'error', title: 'Network Error', message: msg });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleCancel = () => {
    clearSensitiveFields();
    setError('');
    setStep('idle');
  };

  const maskedEmail = maskEmail(user?.email);

  return (
    <section className="account-card" aria-label="Change Password">
      <div className="account-security-head">
        <div className="account-security-title">
          <span className="focal-icon-wrap" aria-hidden="true">
            <LockIcon size={17} />
          </span>
          <div>
            <h3>Change Password</h3>
            {maskedEmail && (
              <p className="account-note" style={{ marginTop: 2 }}>
                Verification codes are sent to <span className="mono-inline">{maskedEmail}</span>
              </p>
            )}
          </div>
        </div>

        <span className="status-badge tone-info">
          <span className="status-badge-dot" aria-hidden="true" />
          <span>Email OTP Protected</span>
        </span>
      </div>

      {successMessage && (
        <div className="success-banner" role="status">
          <SafeFlightIcon size={17} />
          <span>{successMessage}</span>
        </div>
      )}

      {step === 'idle' ? (
        <div className="otp-idle-box">
          <p className="account-note">
            Request a 6-digit verification code (valid for 5 minutes) to authorize a password
            change for your account.
          </p>
          <div>
            <button
              type="button"
              className="btn-pill-primary"
              onClick={handleRequestOtp}
              disabled={isRequesting || cooldownSeconds > 0 || !user?.email}
            >
              {isRequesting && <span className="btn-spinner" aria-hidden="true" />}
              <span>
                {isRequesting
                  ? 'Sending Code...'
                  : cooldownSeconds > 0
                  ? `Wait ${cooldownSeconds}s`
                  : 'Send Verification Code'}
              </span>
            </button>
          </div>
        </div>
      ) : (
        <form className="otp-verify-form" onSubmit={handleVerifyAndSubmit} noValidate>
          <p className="account-note">
            Enter the 6-digit code sent to <span className="mono-inline">{maskedEmail}</span>.
            Codes expire in 5 minutes.
          </p>

          <div className="form-group">
            <label htmlFor="otp-code-input">6-Digit Verification Code</label>
            <input
              id="otp-code-input"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              className="form-input otp-code-input"
              placeholder="000000"
              value={otp}
              onChange={(e) => {
                const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 6);
                setOtp(digitsOnly);
              }}
              required
            />
          </div>

          <div className="form-grid-2">
            <PasswordField
              id="account-new-password"
              label="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Strong password"
              autoComplete="new-password"
              required
            />

            <PasswordField
              id="account-confirm-password"
              label="Confirm New Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              autoComplete="new-password"
              required
            />
          </div>

          <div className="otp-actions-row">
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="submit"
                className="btn-pill-primary"
                disabled={isVerifying}
              >
                {isVerifying && <span className="btn-spinner" aria-hidden="true" />}
                <span>{isVerifying ? 'Updating...' : 'Update Password'}</span>
              </button>

              <button
                type="button"
                className="btn-pill-ghost"
                onClick={handleCancel}
                disabled={isVerifying}
              >
                Cancel
              </button>
            </div>

            <button
              type="button"
              className="btn-pill-ghost"
              onClick={handleRequestOtp}
              disabled={isRequesting || cooldownSeconds > 0 || isVerifying}
            >
              {isRequesting
                ? 'Resending...'
                : cooldownSeconds > 0
                ? `Resend OTP (${cooldownSeconds}s)`
                : 'Resend OTP'}
            </button>
          </div>
        </form>
      )}

      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}
    </section>
  );
};

export default ChangePasswordCard;
