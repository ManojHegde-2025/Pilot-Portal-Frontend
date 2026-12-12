import React from 'react';
import '@testing-library/jest-dom';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Login from './Login';
import ForgotPassword from './ForgotPassword';
import ToastContainer from '../components/ToastContainer';
import { AuthContextProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';

jest.mock(
  'react-router-dom',
  () => {
    const ReactMod = require('react');
    const RouterCtx = ReactMod.createContext(null);

    const MemoryRouter = ({ initialEntries = ['/login'], children }) => {
      const [location, setLocation] = ReactMod.useState({
        pathname: initialEntries[0] || '/login',
        state: null,
      });
      const navigate = (to, options = {}) => {
        setLocation({ pathname: to, state: options.state || null });
      };
      return ReactMod.createElement(
        RouterCtx.Provider,
        { value: { location, navigate } },
        children
      );
    };

    const Routes = ({ children }) => {
      const { location } = ReactMod.useContext(RouterCtx);
      const childArray = ReactMod.Children.toArray(children);
      const matched = childArray.find((child) => child.props.path === location.pathname);
      return matched ? matched.props.element : null;
    };

    const Route = ({ element }) => element;

    const Link = ({ to, children, ...rest }) => {
      const { navigate } = ReactMod.useContext(RouterCtx);
      return ReactMod.createElement(
        'a',
        {
          href: to,
          ...rest,
          onClick: (e) => {
            e.preventDefault();
            navigate(to);
          },
        },
        children
      );
    };

    const useNavigate = () => ReactMod.useContext(RouterCtx).navigate;
    const useLocation = () => ReactMod.useContext(RouterCtx).location;

    return { MemoryRouter, Routes, Route, Link, useNavigate, useLocation };
  },
  { virtual: true }
);

function renderAuthFlow(initialEntries = ['/login']) {
  return render(
    <AuthContextProvider>
      <ToastProvider>
        <MemoryRouter initialEntries={initialEntries}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
          </Routes>
          <ToastContainer />
        </MemoryRouter>
      </ToastProvider>
    </AuthContextProvider>
  );
}

describe('ForgotPassword flow', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  test('navigates from Login Forgot Password link to /forgot-password and validates email', () => {
    global.fetch = jest.fn();
    renderAuthFlow(['/login']);

    const forgotLink = screen.getByRole('link', { name: /Forgot Password\?/i });
    expect(forgotLink).toBeInTheDocument();

    fireEvent.click(forgotLink);

    expect(screen.getByRole('heading', { name: /Forgot Password/i })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Registered Email/i), {
      target: { value: 'invalid-email' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Send Verification Code/i }));

    expect(screen.getByText(/valid registered email address/i)).toBeInTheDocument();
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test('handles loading state, expired OTP feedback, password validation, visibility toggle, and reset redirect', async () => {
    let resolveOtpRequest;
    const otpRequestPromise = new Promise((resolve) => {
      resolveOtpRequest = resolve;
    });

    global.fetch = jest
      .fn()
      // 1. Request OTP
      .mockImplementationOnce(() => otpRequestPromise)
      // 2. Expired OTP attempt
      .mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => ({
          error: 'Verification code has expired. Please request a new code.',
        }),
      })
      // 3. Valid OTP verify -> resetToken
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          message: 'Verification code confirmed. Set your new password below.',
          resetToken: '000000000000000000000001.abcdef123456',
          expiresInSeconds: 600,
        }),
      })
      // 4. Reset password
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          message: 'Password reset successfully. You can now log in with your new password.',
        }),
      });

    renderAuthFlow(['/forgot-password']);

    fireEvent.change(screen.getByLabelText(/Registered Email/i), {
      target: { value: 'pilot@aeroclubnitte.in' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Send Verification Code/i }));

    // Loading state displayed while request is in flight
    expect(screen.getByRole('button', { name: /Sending Code.../i })).toBeDisabled();

    resolveOtpRequest({
      ok: true,
      status: 200,
      json: async () => ({
        message: 'If an account is registered with that email address, a 6-digit verification code has been sent.',
        expiresInSeconds: 300,
        cooldownSeconds: 60,
      }),
    });

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Verify Code/i })).toBeInTheDocument();
    });

    expect(global.fetch).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining('/api/user/forgot-password/request-otp'),
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'pilot@aeroclubnitte.in' }),
      })
    );

    // Resend countdown should be active
    expect(screen.getByRole('button', { name: /Resend OTP \(\d+s\)/i })).toBeDisabled();

    // Empty / short OTP blocked client-side
    fireEvent.change(screen.getByLabelText(/6-Digit Verification Code/i), {
      target: { value: '123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Verify Code/i }));
    expect(screen.getByText(/must be a 6-digit number/i)).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledTimes(1);

    // Expired OTP error renders clear helper notice
    fireEvent.change(screen.getByLabelText(/6-Digit Verification Code/i), {
      target: { value: '111111' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Verify Code/i }));

    await waitFor(() => {
      expect(screen.getAllByText(/Verification code has expired\. Please request a new code\./i).length).toBeGreaterThanOrEqual(1);
    });
    expect(screen.getByText(/Request a fresh 6-digit code/i)).toBeInTheDocument();

    // Valid OTP transitions to Step 3 (New Password)
    fireEvent.change(screen.getByLabelText(/6-Digit Verification Code/i), {
      target: { value: '654321' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Verify Code/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Set New Password/i })).toBeInTheDocument();
    });

    const newPwInput = screen.getByLabelText('New Password:');
    const confirmPwInput = screen.getByLabelText('Confirm New Password:');

    // Weak password rejected client-side
    fireEvent.change(newPwInput, { target: { value: 'weak' } });
    fireEvent.change(confirmPwInput, { target: { value: 'weak' } });
    fireEvent.click(screen.getByRole('button', { name: /Reset Password/i }));
    expect(screen.getByText(/at least 8 characters/i)).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledTimes(3);

    // Mismatch rejected client-side + visibility toggle keeps entered value
    fireEvent.change(newPwInput, { target: { value: 'Pilot@2026Strong' } });
    fireEvent.change(confirmPwInput, { target: { value: 'Other@2026Strong' } });
    fireEvent.click(screen.getByRole('button', { name: 'Show New Password:' }));
    expect(newPwInput.type).toBe('text');
    expect(newPwInput.value).toBe('Pilot@2026Strong');

    fireEvent.click(screen.getByRole('button', { name: /Reset Password/i }));
    expect(screen.getByText(/do not match/i)).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledTimes(3);

    // Matching strong password submits and redirects to /login with success message
    fireEvent.change(confirmPwInput, { target: { value: 'Pilot@2026Strong' } });
    fireEvent.click(screen.getByRole('button', { name: /Reset Password/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /^Login$/i })).toBeInTheDocument();
    });

    expect(global.fetch).toHaveBeenNthCalledWith(
      4,
      expect.stringContaining('/api/user/forgot-password/reset-password'),
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resetToken: '000000000000000000000001.abcdef123456',
          newPassword: 'Pilot@2026Strong',
          confirmPassword: 'Pilot@2026Strong',
        }),
      })
    );

    expect(
      screen.getAllByText(/Password reset successfully\. You can now log in with your new password\./i).length
    ).toBeGreaterThanOrEqual(1);
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
  });
});
