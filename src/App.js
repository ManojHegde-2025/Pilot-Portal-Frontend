import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Home from './pages/Home';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Form from './components/FlightLogForm';
import History from './pages/History';
import { useAuthContext } from './hooks/useAuthContext';

function App() {
  const { user } = useAuthContext();

  if (!user) {
    return (
      <BrowserRouter>
        <div className="auth-shell">
          <Navbar />
          <main className="auth-main">
            <section className="auth-info">
              <span className="auth-kicker">AeroClub NITTE // Operations</span>
              <h1 className="auth-heading">
                Flight telemetry &amp; <span>operations portal.</span>
              </h1>
              <p className="auth-desc">
                Record pre-flight briefs, log post-flight battery and wind telemetry, and monitor
                fleet readiness across Fixed-Wing and Multirotor sorties.
              </p>
            </section>

            <section>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="*" element={<Navigate to="/login" replace />} />
              </Routes>
            </section>
          </main>
          <footer className="auth-footer">
            <span>AEROCLUB NITTE PILOT PORTAL</span>
            <span>We not only navigate skies, we also navigate dreams</span>
          </footer>
        </div>
      </BrowserRouter>
    );
  }

  return (
    <BrowserRouter>
      <div className="app-shell">
        <div className="main-stage">
          <Navbar />
          <main className="pages">
            <Routes>
              <Route path="/" element={<Form />} />
              <Route path="/home" element={<Home />} />
              <Route path="/form" element={<Form />} />
              <Route path="/history" element={<History />} />
              <Route path="/login" element={<Navigate to="/" replace />} />
              <Route path="/signup" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
