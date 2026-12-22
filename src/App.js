import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Home from './pages/Home';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import Account from './pages/Account';
import Form from './components/FlightLogForm';
import History from './pages/History';
import PilotStats from './pages/PilotStats';
import ToastContainer from './components/ToastContainer';
import { useAuthContext } from './hooks/useAuthContext';
import { API_BASE_URL } from './utils/api';

function App() {
  const { user, updateUser } = useAuthContext();

  // Backfill stored name once for legacy sessions created before login returned user.name
  useEffect(() => {
    if (!user?.token || user.name !== undefined) return undefined;
    const controller = new AbortController();

    fetch(`${API_BASE_URL}/api/user/profile`, {
      headers: { Authorization: `Bearer ${user.token}` },
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json && typeof updateUser === 'function') {
          updateUser({
            name: typeof json.name === 'string' ? json.name : '',
            email: json.email || user.email,
          });
        }
      })
      .catch(() => {});

    return () => controller.abort();
  }, [user?.token, user?.name, user?.email, updateUser]);

  return (
    <div className="app-layout">
      <BrowserRouter>
        <Navbar />
        <main className="pages">
          <Routes>
            {/* If logged in, go to Form. Otherwise, go to Login */}
            <Route path="/" element={user ? <Form /> : <Navigate to="/login" replace />} />
            <Route path="/home" element={user ? <Home /> : <Navigate to="/login" replace />} />
            <Route path="/form" element={user ? <Form /> : <Navigate to="/login" replace />} />
            <Route path="/history" element={user ? <History /> : <Navigate to="/login" replace />} />
            <Route path="/pilot-stats" element={user ? <PilotStats /> : <Navigate to="/login" replace />} />
            <Route path="/account" element={user ? <Account /> : <Navigate to="/login" replace />} />

            {/* Auth routes */}
            <Route path="/login" element={!user ? <Login /> : <Navigate to="/" replace />} />
            <Route path="/signup" element={!user ? <Signup /> : <Navigate to="/" replace />} />
            <Route path="/forgot-password" element={!user ? <ForgotPassword /> : <Navigate to="/" replace />} />
          </Routes>
        </main>
        <ToastContainer />
      </BrowserRouter>
    </div>
  );
}

export default App;
