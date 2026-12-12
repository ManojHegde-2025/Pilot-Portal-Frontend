import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuthContext } from '../hooks/useAuthContext';
import { useToast } from '../context/ToastContext';
import { API_BASE_URL } from '../utils/api';
import { FLIGHT_STATUS_OPTIONS } from '../utils/flightFilters';
import StatCard from '../components/StatCard';
import {
  TelemetryPulseIcon,
  SafeFlightIcon,
  RepairIcon,
  PropIcon,
  AirframeIcon,
  AvionicsIcon,
  CrashAlertIcon,
  FlightFormIcon,
  ArrowRightIcon,
} from '../components/Icons';

const ICON_BY_KEY = {
  safe: <SafeFlightIcon size={16} />,
  reparable: <RepairIcon size={16} />,
  propBroke: <PropIcon size={16} />,
  fuselage: <AirframeIcon size={16} />,
  avionics: <AvionicsIcon size={16} />,
  crash: <CrashAlertIcon size={16} />,
};

const Home = () => {
  const { user } = useAuthContext();
  const { showToast } = useToast();
  const [flightLogs, setFlightLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchLogs = useCallback(
    async (signal) => {
      if (!user) return;
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(`${API_BASE_URL}/api/flight-logs`, {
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
          const msg = err.message || 'Could not connect to the server.';
          setError(msg);
          showToast({ type: 'error', title: 'Dashboard Sync Failed', message: msg });
        }
      } finally {
        setIsLoading(false);
      }
    },
    [user, showToast]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchLogs(controller.signal);
    return () => controller.abort();
  }, [fetchLogs]);

  // --- CALCULATE ALL SEVEN EXISTING STATISTICS ---
  const countsByKey = FLIGHT_STATUS_OPTIONS.reduce((acc, option) => {
    acc[option.key] = flightLogs.filter((log) => log.flightStatus === option.value).length;
    return acc;
  }, {});

  const totalCount = flightLogs.length;

  const pilotDisplayName =
    user && typeof user.name === 'string' && user.name.trim()
      ? user.name.trim()
      : 'Pilot';

  return (
    <div className="dashboard-page page-animate">
      {user && (
        <header className="welcome-header">
          <span className="eyebrow-caption">
            <span className="eyebrow-dot" aria-hidden="true" />
            Welcome {pilotDisplayName}
          </span>
          <h1 className="dashboard-heading">
            Operations <span className="heading-accent">Dashboard</span>
          </h1>
          <p className="club-motto">
            We Don&apos;t Just Navigate Skies, We Navigate Dreams
          </p>
        </header>
      )}

      {error && (
        <div className="alert-banner" role="alert">
          <div className="alert-banner-msg">
            <CrashAlertIcon size={17} />
            <span>{error}</span>
          </div>
          <button type="button" className="btn-pill-ghost" onClick={() => fetchLogs()}>
            Retry
          </button>
        </div>
      )}

      {/* Asymmetric 7-Statistic Grid (All Cards Clickable) */}
      <section className="dashboard-asymmetric-grid" aria-label="Flight Statistics">
        {/* Focal Card: Total Flights -> Complete History */}
        <Link
          to="/history"
          className="focal-total-card stat-card-clickable"
          aria-label={`View Total Flights (${totalCount}) in Flight History`}
        >
          <div className="focal-card-top">
            <span className="focal-kicker">AEROCLUB NITTE</span>
            <span className="focal-icon-wrap">
              <TelemetryPulseIcon size={18} />
            </span>
          </div>

          <div className="focal-number-block">
            <p className="focal-stat-number">{isLoading ? '—' : totalCount}</p>
            <h2 className="focal-stat-title">Total Flights</h2>
          </div>

          <div className="focal-card-foot focal-card-foot-link">
            <span>All recorded club sorties</span>
            <span className="card-nav-hint" aria-hidden="true">
              <span>View all</span>
              <ArrowRightIcon size={13} />
            </span>
          </div>
        </Link>

        {/* Six Supporting Outcome Statistics -> Filtered History */}
        <div className="stats-six-grid">
          {isLoading
            ? Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="skeleton-card"
                  style={{ minHeight: 142 }}
                  aria-hidden="true"
                />
              ))
            : FLIGHT_STATUS_OPTIONS.map((option) => (
                <StatCard
                  key={option.key}
                  label={option.label}
                  count={countsByKey[option.key] || 0}
                  tone={option.tone}
                  icon={ICON_BY_KEY[option.key]}
                  to={`/history?status=${encodeURIComponent(option.value)}`}
                />
              ))}
        </div>
      </section>

      {!isLoading && !error && flightLogs.length === 0 && (
        <div className="empty-state-box">
          <span className="empty-state-icon">
            <FlightFormIcon size={18} />
          </span>
          <h3 className="empty-state-title">No Flight Records Yet</h3>
          <p className="empty-state-desc">
            Your dashboard statistics will update automatically once your first sortie is logged.
          </p>
          <Link to="/form" className="btn-pill-primary">
            Log First Flight
          </Link>
        </div>
      )}
    </div>
  );
};

export default Home;
