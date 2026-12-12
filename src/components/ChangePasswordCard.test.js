import React from 'react';
import '@testing-library/jest-dom';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ChangePasswordCard, { maskEmail } from './ChangePasswordCard';
import { ToastProvider } from '../context/ToastContext';

const renderWithToast = (ui) => render(<ToastProvider>{ui}</ToastProvider>);

describe('ChangePasswordCard', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  test('maskEmail partially hides local part cleanly', () => {
    expect(maskEmail('a@gmail.com')).toBe('*@gmail.com');
    expect(maskEmail('ab@gmail.com')).toBe('a*@gmail.com');
    expect(maskEmail('manojhegde@aeroclubnitte.in')).toBe('ma*****@aeroclubnitte.in');
  });

  test('completes full OTP request, validation, visibility toggle, and verify flow', async () => {
    global.fetch = jest.fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          message: 'Verification code sent to your registered email address.',
          expiresInSeconds: 300,
          cooldownSeconds: 60,
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          message: 'Password updated successfully.',
        }),
      });

    renderWithToast(
      <ChangePasswordCard user={{ email: 'pilot@aeroclubnitte.in', token: 'jwt-token-123' }} />
    );

    expect(screen.getByText('pi***@aeroclubnitte.in')).toBeInTheDocument();

    // Step 1: Request OTP
    fireEvent.click(screen.getByRole('button', { name: /Send Verification Code/i }));

    await waitFor(() => {
      expect(screen.getByLabelText(/6-Digit Verification Code/i)).toBeInTheDocument();
    });

    expect(global.fetch).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining('/api/user/change-password/request-otp'),
      expect.objectContaining({
        method: 'POST',
        headers: { Authorization: 'Bearer jwt-token-123' },
      })
    );

    // Step 2: Mismatched password validation prevents second fetch
    const otpInput = screen.getByLabelText(/6-Digit Verification Code/i);
    const newPassInput = screen.getByLabelText('New Password');
    const confirmPassInput = screen.getByLabelText('Confirm New Password');

    fireEvent.change(otpInput, { target: { value: '123456' } });
    fireEvent.change(newPassInput, { target: { value: 'Strong@123' } });
    fireEvent.change(confirmPassInput, { target: { value: 'Mismatch@123' } });

    // Toggle password visibility
    fireEvent.click(screen.getByRole('button', { name: 'Show New Password' }));
    expect(newPassInput.type).toBe('text');
    expect(newPassInput.value).toBe('Strong@123');

    fireEvent.click(screen.getByRole('button', { name: /Update Password/i }));
    expect(screen.getByText(/do not match/i)).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledTimes(1);

    // Fix confirmation and submit
    fireEvent.change(confirmPassInput, { target: { value: 'Strong@123' } });
    fireEvent.click(screen.getByRole('button', { name: /Update Password/i }));

    await waitFor(() => {
      expect(screen.getByText(/Password updated successfully/i)).toBeInTheDocument();
    });

    expect(global.fetch).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining('/api/user/change-password/verify-otp'),
      expect.objectContaining({
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer jwt-token-123',
        },
        body: JSON.stringify({
          otp: '123456',
          newPassword: 'Strong@123',
          confirmPassword: 'Strong@123',
        }),
      })
    );

    // Returns to initial step & never stores OTP/password in browser storage
    expect(screen.getByRole('button', { name: /Send Verification Code/i })).toBeInTheDocument();
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
  });
});
