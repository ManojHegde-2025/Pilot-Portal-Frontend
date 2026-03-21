import React, { useEffect, useState } from 'react';
import { useAuthContext } from '../hooks/useAuthContext';

const Home = () => {
  const { user } = useAuthContext();
  const [flightLogs, setFlightLogs] = useState([]);

  // Fetch all flight logs when the dashboard loads
  useEffect(() => {
    const fetchLogs = async () => {
      const response = await fetch('https://pilot-portal-backend.onrender.com/api/flight-logs', {
        headers: { 'Authorization': `Bearer ${user.token}` },
      });
      const json = await response.json();

      if (response.ok) {
        setFlightLogs(json);
      }
    };

    if (user) {
      fetchLogs();
    }
  }, [user]);

  // --- CALCULATE STATISTICS ---
  const stats = {
    total: flightLogs.length,
    safe: flightLogs.filter(log => log.flightStatus === 'Safe flight \u2705').length,
    reparable: flightLogs.filter(log => log.flightStatus === 'Flight with damage(reparable) \u274E').length,
    propBroke: flightLogs.filter(log => log.flightStatus === 'Safe landing but Prop broke \u2714\uFE0F').length,
    fuselage: flightLogs.filter(log => log.flightStatus === 'fuselage or wing with prop broke \uD83D\uDEAB').length,
    avionics: flightLogs.filter(log => log.flightStatus === 'avionics damage \u203C\uFE0F').length,
    crash: flightLogs.filter(log => log.flightStatus === 'Crash \u274C').length,
  };

  return (
    <div className="home pages">
      {user && (
        <div className="welcome-message" style={{ textAlign: 'center', marginBottom: '0px' }}>
          <h2 className='pp' > Welcome to Pilot Portal </h2>
          <h2 className='un' > {user.name} </h2>
          <h2 className='db' > Dashboard </h2>
        </div>
      )}

      {/* --- DASHBOARD GRID --- */}
      <div className="dashboard-grid">
        <div className="stat-card total-card">
          <h3>Total Flights</h3>
          <p className="stat-number">{stats.total}</p>
        </div>

        <div className="stat-card safe-card">
          <h3>Safe Flights ✅</h3>
          <p className="stat-number">{stats.safe}</p>
        </div>

        <div className="stat-card safe-card">
          <h3>Flight With Damage (Repearable) ❎</h3>
          <p className="stat-number">{stats.reparable}</p>
        </div>

        <div className="stat-card warning-card">
          <h3>Safe Landing but Prop Broke ✔️</h3>
          <p className="stat-number">{stats.propBroke}</p>
        </div>

        <div className="stat-card danger-card">
          <h3>Fuselage/Wing With Prop Broke 🚫</h3>
          <p className="stat-number">{stats.fuselage}</p>
        </div>

        <div className="stat-card danger-card">
          <h3>Avionics Damage ‼️</h3>
          <p className="stat-number">{stats.avionics}</p>
        </div>

        <div className="stat-card critical-card">
          <h3>Crashes ❌</h3>
          <p className="stat-number">{stats.crash}</p>
        </div>
      </div>
    </div>
  );
}

export default Home;
