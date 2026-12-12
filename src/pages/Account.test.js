import React from 'react';
import '@testing-library/jest-dom';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Account from './Account';
import Navbar from '../components/Navbar';
import ToastContainer from '../components/ToastContainer';
import { AuthContextProvider } from '../context/AuthContext';
import { FlightLogsContextProvider } from '../context/FlightLogsContext';
import { ToastProvider } from '../context/ToastContext';

jest.mock(
  'react-router-dom',
  () => {
    const ReactMod = require('react');
    const RouterCtx = ReactMod.createContext({
      location: { pathname: '/account', state: null },
      navigate: () => {},
    });

    const MemoryRouter = ({ initialEntries = ['/account'], children }) => {
      const [location, setLocation] = ReactMod.useState({
        pathname: initialEntries[0] || '/account',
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

    const Link = ({ to, children, ...rest }) =>
      ReactMod.createElement('a', { href: to, ...rest }, children);

    const NavLink = ({ to, children, className, ...rest }) => {
      const cls = typeof className === 'function' ? className({ isActive: to === '/account' }) : className;
      return ReactMod.createElement('a', { href: to, className: cls, ...rest }, children);
    };

    const useNavigate = () => ReactMod.useContext(RouterCtx).navigate;
    const useLocation = () => ReactMod.useContext(RouterCtx).location;

    return { MemoryRouter, Link, NavLink, useNavigate, useLocation };
  },
  { virtual: true }
);

function renderAccountWithNavbar() {
  return render(
    <AuthContextProvider>
      <FlightLogsContextProvider>
        <ToastProvider>
          <Navbar />
          <Account />
          <ToastContainer />
        </ToastProvider>
      </FlightLogsContextProvider>
    </AuthContextProvider>
  );
}

describe('Account editable name & synchronization', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  test('displays actual stored name from backend (never email prefix), updates Navbar & Account on save, and persists across reload', async () => {
    localStorage.setItem(
      'user',
      JSON.stringify({
        email: 'emailprefixonly@aeroclubnitte.in',
        token: 'jwt-valid-token',
      })
    );

    global.fetch = jest
      .fn()
      // 1. Initial GET /api/user/profile fetch on Account mount
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          name: 'Asha Shetty',
          email: 'emailprefixonly@aeroclubnitte.in',
        }),
      })
      // 2. PATCH /api/user/update-profile with trimmed name
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          message: 'Profile name updated successfully.',
          name: 'Manoj Hegde',
          email: 'emailprefixonly@aeroclubnitte.in',
        }),
      })
      // 3. Reloaded mount GET /api/user/profile confirms persisted name
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          name: 'Manoj Hegde',
          email: 'emailprefixonly@aeroclubnitte.in',
        }),
      });

    const { unmount } = renderAccountWithNavbar();

    await waitFor(() => {
      expect(screen.getAllByText('Asha Shetty').length).toBeGreaterThanOrEqual(2);
    });

    // Must never display the email prefix as user name
    expect(screen.queryByText('emailprefixonly')).not.toBeInTheDocument();

    // Open Edit Name form
    fireEvent.click(screen.getByRole('button', { name: /Edit Name/i }));
    const nameInput = screen.getByLabelText(/Registered Pilot Name/i);
    expect(nameInput.value).toBe('Asha Shetty');

    // Empty and whitespace-only names are rejected client-side without calling fetch
    fireEvent.change(nameInput, { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Name/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/cannot be empty or whitespace only/i);

    fireEvent.change(nameInput, { target: { value: '    ' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Name/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/cannot be empty or whitespace only/i);
    expect(global.fetch).toHaveBeenCalledTimes(1);

    // Valid name with surrounding spaces saves trimmed value
    fireEvent.change(nameInput, { target: { value: '  Manoj Hegde  ' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Name/i }));

    await waitFor(() => {
      expect(screen.getAllByText('Manoj Hegde').length).toBeGreaterThanOrEqual(2);
    });

    expect(global.fetch).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining('/api/user/update-profile'),
      expect.objectContaining({
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer jwt-valid-token',
        },
        body: JSON.stringify({ name: 'Manoj Hegde' }),
      })
    );

    // LocalStorage updated so page refresh starts with persisted name immediately
    const storedAfterSave = JSON.parse(localStorage.getItem('user'));
    expect(storedAfterSave.name).toBe('Manoj Hegde');

    // Simulate page refresh (unmount and mount fresh component tree)
    unmount();
    renderAccountWithNavbar();

    await waitFor(() => {
      expect(screen.getAllByText('Manoj Hegde').length).toBeGreaterThanOrEqual(2);
    });
  });

  test('handles missing name gracefully on legacy accounts without falling back to email prefix', async () => {
    localStorage.setItem(
      'user',
      JSON.stringify({
        email: 'legacyuser@aeroclubnitte.in',
        token: 'jwt-legacy-token',
      })
    );

    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        name: '',
        email: 'legacyuser@aeroclubnitte.in',
      }),
    });

    renderAccountWithNavbar();

    await waitFor(() => {
      expect(screen.getByText('Name Not Set')).toBeInTheDocument();
    });

    expect(screen.queryByText('legacyuser')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Add Name/i })).toBeInTheDocument();
  });
});
