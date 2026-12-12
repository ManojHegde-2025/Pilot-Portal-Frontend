import React, { useEffect, useState, useCallback } from 'react';
import { useAuthContext } from '../hooks/useAuthContext';
import StatCard from '../components/StatCard';
import {
  TelemetryPulseIcon,
  SafeFlightIcon,
  RepairIcon,
  PropIcon,
  AirframeIcon,
  AvionicsIcon,
  CrashAlertIcon,
} from '../components/Icons';

const Home = () => {
  const { user } = useAuthContext();
  const [flightLogs, setFlightLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchLogs = useCallback(
    async (signal) => {
      if (!user) return;
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch('https://pilot-portal-backend.onrender.com/api/flight-logs', {
          headers: { Authorization: `Bearer ${user.token}` },
          signal,
        });
        const json = await response.json();

        if (!response.ok) {
          throw new Error(json.error || 'Failed to fetch flight logs');
        }
        setFlightLogs(Array.isArray(json) ? json : []);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Could not connect to the server.');
        }
      } finally {
        setIsLoading(false);
      }
    },
    [user]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchLogs(controller.signal);
    return () => controller.abort();
  }, [fetchLogs]);

  // --- CALCULATE ALL SEVEN EXISTING STATISTICS ---
  const stats = {
    total: flightLogs.length,
    safe: flightLogs.filter((log) => log.flightStatus === 'Safe flight \u2705').length,
    reparable: flightLogs.filter(
      (log) => log.flightStatus === 'Flight with damage(reparable) \u274E'
    ).length,
    propBroke: flightLogs.filter(
      (log) => log.flightStatus === 'Safe landing but Prop broke \u2714\uFE0F'
    ).length,
    fuselage: flightLogs.filter(
      (log) => log.flightStatus === 'fuselage or wing with prop broke \uD83D\uDEAB'
    ).length,
    avionics: flightLogs.filter((log) => log.flightStatus === 'avionics damage \u203C\uFE0F')
      .length,
    crash: flightLogs.filter((log) => log.flightStatus === 'Crash \u274C').length,
  };

  const pilotDisplayName =
    user?.name || (user?.email ? user.email.split('@')[0] : 'Pilot');

  const outcomeCards = [
    {
      key: 'safe',
      label: 'Safe Flights \u2705',
      count: stats.safe,
      tone: 'safe',
      icon: <SafeFlightIcon size={16} />,
    },
    {
      key: 'reparable',
      label: 'Flight With Damage (Repairable) \u274E',
      count: stats.reparable,
      tone: 'info',
      icon: <RepairIcon size={16} />,
    },
    {
      key: 'propBroke',
      label: 'Safe Landing but Prop Broke \u2714\uFE0F',
      count: stats.propBroke,
      tone: 'warn',
      icon: <PropIcon size={16} />,
    },
    {
      key: 'fuselage',
      label: 'Fuselage/Wing With Prop Broke \uD83D\uDEAB',
      count: stats.fuselage,
      tone: 'orange',
      icon: <AirframeIcon size={16} />,
    },
    {
      key: 'avionics',
      label: 'Avionics Damage \u203C\uFE0F',
      count: stats.avionics,
      tone: 'orange',
      icon: <AvionicsIcon size={16} />,
    },
    {
      key: 'crash',
      label: 'Crashes \u274C',
      count: stats.crash,
      tone: 'danger',
      icon: <CrashAlertIcon size={16} />,
    },
  ];

  return (
    <div className="dashboard-page">
      {user && (
        <header className="welcome-header">
          <span className="eyebrow-caption">
            Welcome to Pilot Portal &middot; {pilotDisplayName}
          </span>
          <h1 className="dashboard-heading">Dashboard</h1>
          <p className="club-motto">
            We not only navigate skies, we also navigate dreams
          </p>
        </header>
      )}

      {error && (
        <div className="alert-banner" role="alert">
          <span>{error}</span>
          <button type="button" className="btn-pill-ghost" onClick={() => fetchLogs()}>
            Retry
          </button>
        </div>
      )}

      {/* Asymmetric 7-Statistic Grid */}
      <section className="dashboard-asymmetric-grid" aria-label="Flight Statistics">
        {/* Focal Card: Total Flights */}
        <article className="focal-total-card">
          <div className="focal-card-top">
            <span className="focal-kicker">AEROCLUB NITTE</span>
            <span className="focal-icon-wrap">
              <TelemetryPulseIcon size={18} />
            </span>
          </div>

          <div className="focal-number-block">
            <p className="focal-stat-number">{isLoading ? '—' : stats.total}</p>
            <h2 className="focal-stat-title">Total Flights</h2>
          </div>

          <div className="focal-card-foot">
            All recorded club sorties
          </div>
        </article>

        {/* Six Supporting Outcome Statistics */}
        <div className="stats-six-grid">
          {isLoading
            ? Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="skeleton-card"
                  style={{ minHeight: 136 }}
                  aria-hidden="true"
                />
              ))
            : outcomeCards.map((card) => (
                <StatCard
                  key={card.key}
                  label={card.label}
                  count={card.count}
                  tone={card.tone}
                  icon={card.icon}
                />
              ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
