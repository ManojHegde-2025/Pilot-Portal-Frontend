import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../utils/api';
import { useToast } from '../context/ToastContext';
import { maskEmail } from '../components/ChangePasswordCard';
import PasswordField from '../components/PasswordField';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isStrongPasswordClient(password) {
  return (
    typeof password === 'string' &&
    password.length >= 8 &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}

const STEPS = [
  { key: 'email', label: '1. Email' },
  { key: 'otp', label: '2. Verify OTP' },
  { key: 'reset', label: '3. New Password' },
];

const ForgotPassword = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [step, setStep] = useState('email'); // 'email' | 'otp' | 'reset'
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [error, setError] = useState('');
  const [otpExpiredOrExhausted, setOtpExpiredOrExhausted] = useState(false);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = setInterval(() => {
      setCooldownSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownSeconds]);

  const clearSensitiveState = useCallback(() => {
    setOtp('');
    setResetToken('');
    setNewPassword('');
    setConfirmPassword('');
  }, []);

  const requestResetOtp = async (isResendAction = false) => {
    const trimmedEmail = email.trim();
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      const msg = 'Please enter a valid registered email address.';
      setError(msg);
      return;
    }

    if (isResendAction && (isResending || cooldownSeconds > 0)) return;
    if (!isResendAction && isLoading) return;

    setError('');
    setOtpExpiredOrExhausted(false);
    if (isResendAction) {
      setIsResending(true);
    } else {
      setIsLoading(true);
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/user/forgot-password/request-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail }),
      });

      const json = await response.json();

      if (!response.ok) {
        if (response.status === 429 && json.retryAfterSeconds) {
          setCooldownSeconds(Number(json.retryAfterSeconds));
        }
        const msg = json.error || 'Unable to send verification code right now.';
        setError(msg);
        showToast({ type: 'error', title: 'Reset Request Failed', message: msg });
        return;
      }

      setOtp('');
      setResetToken('');
      setCooldownSeconds(Number(json.cooldownSeconds) || 60);
      setStep('otp');
      showToast({
        type: 'success',
        title: isResendAction ? 'Verification Code Resent' : 'Verification Code Sent',
        message: json.message || 'Check your email inbox for the 6-digit verification code.',
      });
    } catch {
      const msg = 'Could not connect to the server. Please try again.';
      setError(msg);
      showToast({ type: 'error', title: 'Network Error', message: msg });
    } finally {
      setIsLoading(false);
      setIsResending(false);
    }
  };

  const handleRequestOtpSubmit = async (e) => {
    e.preventDefault();
    await requestResetOtp(false);
  };

  const handleVerifyOtpSubmit = async (e) => {
    e.preventDefault();
    if (isLoading || isResending) return;

    setError('');
    setOtpExpiredOrExhausted(false);

    const cleanOtp = otp.trim();
    if (!cleanOtp) {
      setError('Please enter the 6-digit verification code sent to your email.');
      return;
    }
    if (!/^\d{6}$/.test(cleanOtp)) {
      setError('Verification code must be a 6-digit number.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/forgot-password/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), otp: cleanOtp }),
      });

      const json = await response.json();

      if (!response.ok || !json.resetToken) {
        const msg = json.error || 'Verification code is invalid or has expired.';
        const expiredFlag = /expired|maximum|exceeded/i.test(msg);
        setOtpExpiredOrExhausted(expiredFlag);
        setError(msg);
        showToast({
          type: 'error',
          title: expiredFlag ? 'Code Expired or Locked' : 'Verification Failed',
          message: msg,
        });
        return;
      }

      setResetToken(json.resetToken);
      setOtp('');
      setError('');
      setStep('reset');
      showToast({
        type: 'success',
        title: 'Code Verified',
        message: 'Enter and confirm your new Pilot Portal password.',
      });
    } catch {
      const msg = 'Could not verify your code. Please check your connection and try again.';
      setError(msg);
      showToast({ type: 'error', title: 'Network Error', message: msg });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;

    setError('');

    if (!newPassword || !confirmPassword) {
      setError('Please enter and confirm your new password.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    if (!isStrongPasswordClient(newPassword)) {
      setError(
        'Use a strong password with at least 8 characters, uppercase, lowercase, numbers, and a symbol.'
      );
      return;
    }

    if (!resetToken) {
      setError('Your reset session has expired. Please verify a new code.');
      setStep('email');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/forgot-password/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resetToken,
          newPassword,
          confirmPassword,
        }),
      });

      const json = await response.json();

      if (!response.ok) {
        const msg = json.error || 'Unable to reset password right now.';
        setError(msg);
        showToast({ type: 'error', title: 'Password Reset Failed', message: msg });
        if (/expired|already been used|start again/i.test(msg)) {
          clearSensitiveState();
        }
        return;
      }

      const successMessage =
        json.message || 'Password reset successfully. You can now log in with your new password.';
      clearSensitiveState();
      showToast({
        type: 'success',
        title: 'Password Reset Complete',
        message: successMessage,
      });
      navigate('/login', {
        replace: true,
        state: { passwordResetSuccess: successMessage },
      });
    } catch {
      const msg = 'Could not reset password. Please check your connection and try again.';
      setError(msg);
      showToast({ type: 'error', title: 'Network Error', message: msg });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangeEmail = () => {
    clearSensitiveState();
    setError('');
    setOtpExpiredOrExhausted(false);
    setStep('email');
  };

  const activeIndex = STEPS.findIndex((s) => s.key === step);
  const masked = maskEmail(email.trim());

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

      {step === 'email' && (
        <form className="login" onSubmit={handleRequestOtpSubmit} noValidate>
          <div className="auth-step-indicator" aria-label="Password reset progress">
            {STEPS.map((item, idx) => (
              <span
                key={item.key}
                className={`auth-step-pill ${idx === activeIndex ? 'is-active' : ''}`}
              >
                {item.label}
              </span>
            ))}
          </div>

          <h3>Forgot Password</h3>
          <p className="form-subtitle">
            Enter your registered email address to receive a 6-digit verification code.
          </p>

          <div className="form-group">
            <label htmlFor="forgot-email">Registered Email:</label>
            <input
              id="forgot-email"
              type="email"
              onChange={(e) => setEmail(e.target.value)}
              value={email}
              placeholder="pilot@aeroclubnitte.in"
              autoComplete="email"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="btn-pill-primary"
            style={{ width: '100%', padding: '11px 20px' }}
          >
            {isLoading && <span className="btn-spinner" aria-hidden="true" />}
            <span>{isLoading ? 'Sending Code...' : 'Send Verification Code'}</span>
          </button>

          {error && (
            <div className="error" role="alert">
              {error}
            </div>
          )}

          <div className="auth-back-row">
            <Link to="/login" className="auth-forgot-link">
              Back to Login
            </Link>
          </div>
        </form>
      )}

      {step === 'otp' && (
        <form className="login" onSubmit={handleVerifyOtpSubmit} noValidate>
          <div className="auth-step-indicator" aria-label="Password reset progress">
            {STEPS.map((item, idx) => (
              <span
                key={item.key}
                className={`auth-step-pill ${
                  idx === activeIndex ? 'is-active' : idx < activeIndex ? 'is-complete' : ''
                }`}
              >
                {item.label}
              </span>
            ))}
          </div>

          <h3>Verify Code</h3>
          <p className="form-subtitle">
            If <span className="mono-inline">{masked || email.trim()}</span> is registered, enter
            the 6-digit code sent to your inbox. Codes expire in 5 minutes.
          </p>

          <div className="form-group">
            <label htmlFor="forgot-otp-input">6-Digit Verification Code:</label>
            <input
              id="forgot-otp-input"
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

          <button
            type="submit"
            disabled={isLoading || isResending}
            className="btn-pill-primary"
            style={{ width: '100%', padding: '11px 20px' }}
          >
            {isLoading && <span className="btn-spinner" aria-hidden="true" />}
            <span>{isLoading ? 'Verifying...' : 'Verify Code'}</span>
          </button>

          {otpExpiredOrExhausted && (
            <div className="auth-inline-alert" role="status">
              Request a fresh 6-digit code using Resend OTP below once the cooldown completes.
            </div>
          )}

          {error && (
            <div className="error" role="alert">
              {error}
            </div>
          )}

          <div className="otp-actions-row">
            <button
              type="button"
              className="btn-pill-ghost"
              onClick={handleChangeEmail}
              disabled={isLoading || isResending}
            >
              Change Email
            </button>

            <button
              type="button"
              className="btn-pill-ghost"
              onClick={() => requestResetOtp(true)}
              disabled={isResending || cooldownSeconds > 0 || isLoading}
            >
              {isResending
                ? 'Resending...'
                : cooldownSeconds > 0
                ? `Resend OTP (${cooldownSeconds}s)`
                : 'Resend OTP'}
            </button>
          </div>

          <div className="auth-back-row">
            <Link to="/login" className="auth-forgot-link">
              Back to Login
            </Link>
          </div>
        </form>
      )}

      {step === 'reset' && (
        <form className="login" onSubmit={handleResetPasswordSubmit} noValidate>
          <div className="auth-step-indicator" aria-label="Password reset progress">
            {STEPS.map((item, idx) => (
              <span
                key={item.key}
                className={`auth-step-pill ${
                  idx === activeIndex ? 'is-active' : idx < activeIndex ? 'is-complete' : ''
                }`}
              >
                {item.label}
              </span>
            ))}
          </div>

          <h3>Set New Password</h3>
          <p className="form-subtitle">
            Create a strong password (8+ characters with uppercase, lowercase, number, and symbol).
          </p>

          <PasswordField
            id="forgot-new-password"
            label="New Password:"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Enter a strong password"
            autoComplete="new-password"
            required
          />

          <PasswordField
            id="forgot-confirm-password"
            label="Confirm New Password:"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter your new password"
            autoComplete="new-password"
            required
          />

          <button
            type="submit"
            disabled={isLoading}
            className="btn-pill-primary"
            style={{ width: '100%', padding: '11px 20px' }}
          >
            {isLoading && <span className="btn-spinner" aria-hidden="true" />}
            <span>{isLoading ? 'Resetting Password...' : 'Reset Password'}</span>
          </button>

          {error && (
            <div className="error" role="alert">
              {error}
            </div>
          )}

          <div className="otp-actions-row">
            <button
              type="button"
              className="btn-pill-ghost"
              onClick={handleChangeEmail}
              disabled={isLoading}
            >
              Start Over
            </button>

            <Link to="/login" className="auth-forgot-link">
              Back to Login
            </Link>
          </div>
        </form>
      )}
    </div>
  );
};

export default ForgotPassword;
