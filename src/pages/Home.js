import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { format, formatDistanceToNow } from 'date-fns';
import { useAuthContext } from '../hooks/useAuthContext';
import StatCard from '../components/StatCard';
import StatusBadge, { getStatusTone } from '../components/StatusBadge';
import FlightDurationChart from '../components/FlightDurationChart';
import {
  TelemetryPulseIcon,
  SafeFlightIcon,
  RepairIcon,
  PropIcon,
  AirframeIcon,
  AvionicsIcon,
  CrashAlertIcon,
  RefreshIcon,
  PlusIcon,
} from '../components/Icons';

const formatDurationTotal = (logs) => {
  const totalSeconds = logs.reduce(
    (sum, log) => sum + (Number(log.min) || 0) * 60 + (Number(log.sec) || 0),
    0
  );
  const hours = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m ${secs}s`;
};

const formatAverageDuration = (logs) => {
  if (!logs.length) return '0m 0s';
  const totalSeconds = logs.reduce(
    (sum, log) => sum + (Number(log.min) || 0) * 60 + (Number(log.sec) || 0),
    0
  );
  const avg = Math.round(totalSeconds / logs.length);
  return `${Math.floor(avg / 60)}m ${avg % 60}s`;
};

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
          setError(err.message || 'Could not connect to the flight operations server.');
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

  // --- PRESERVE ALL SEVEN EXISTING STATISTICS ---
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

  // --- REAL-DATA DERIVED ANALYTICS ---
  const safeRate = stats.total > 0 ? Math.round((stats.safe / stats.total) * 100) : 0;
  const totalDurationLabel = formatDurationTotal(flightLogs);
  const avgDurationLabel = formatAverageDuration(flightLogs);

  const fixedWingLogs = flightLogs.filter(
    (log) => !log.aircraftCategory || log.aircraftCategory === 'Fixed-Wing'
  );
  const multirotorLogs = flightLogs.filter((log) => log.aircraftCategory === 'Multirotor');

  const recentLogs = flightLogs.slice(0, 6);
  const alertFeedLogs = flightLogs.slice(0, 4);

  const pilotDisplayName =
    user?.name || (user?.email ? user.email.split('@')[0] : 'Pilot');

  const statusDistribution = [
    { label: 'Safe Flights', count: stats.safe, color: 'var(--status-safe)' },
    { label: 'Damage (Repairable)', count: stats.reparable, color: 'var(--cyan-accent)' },
    { label: 'Safe Landing / Prop Broke', count: stats.propBroke, color: 'var(--status-warn)' },
    { label: 'Fuselage / Wing & Prop', count: stats.fuselage, color: 'var(--status-danger)' },
    { label: 'Avionics Damage', count: stats.avionics, color: 'var(--status-danger)' },
    { label: 'Crashes', count: stats.crash, color: 'var(--status-danger)' },
  ];

  const feedIconForTone = (tone) => {
    if (tone === 'safe') return <SafeFlightIcon size={15} />;
    if (tone === 'info') return <RepairIcon size={15} />;
    if (tone === 'warn') return <PropIcon size={15} />;
    return <CrashAlertIcon size={15} />;
  };

  return (
    <div className="dashboard-stack">
      {/* Context Header */}
      <section className="dash-context-bar" aria-label="Dashboard header">
        <div>
          <h2 className="dash-context-title">Welcome back, {pilotDisplayName}</h2>
          <p className="dash-context-sub">
            Operational flight telemetry and status monitoring across AeroClub NITTE sorties.
          </p>
        </div>

        <div className="dash-context-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => fetchLogs()}
            disabled={isLoading}
          >
            <RefreshIcon size={14} />
            <span>{isLoading ? 'Syncing...' : 'Refresh'}</span>
          </button>
          <Link to="/history" className="btn-secondary">
            <span>View History</span>
          </Link>
          <Link to="/form" className="btn-primary">
            <PlusIcon size={14} />
            <span>Log Flight</span>
          </Link>
        </div>
      </section>

      {error && (
        <div className="alert-banner" role="alert">
          <span>{error}</span>
          <button type="button" className="btn-secondary" onClick={() => fetchLogs()}>
            Retry
          </button>
        </div>
      )}

      {/* Row 1: Primary 4 Compact Metric Cards */}
      <section className="kpi-grid-primary" aria-label="Primary flight statistics">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="skeleton-box" style={{ height: 118 }} aria-hidden="true" />
          ))
        ) : (
          <>
            <StatCard
              label="Total Flights"
              count={stats.total}
              total={stats.total}
              tone="blue"
              icon={<TelemetryPulseIcon size={16} />}
              badgeText={totalDurationLabel}
              supportingText="total airtime"
            />
            <StatCard
              label="Safe Flights"
              count={stats.safe}
              total={stats.total}
              tone="safe"
              icon={<SafeFlightIcon size={16} />}
              badgeText={`${safeRate}%`}
              supportingText="safe flight rate"
            />
            <StatCard
              label="Flight With Damage (Repairable)"
              count={stats.reparable}
              total={stats.total}
              tone="info"
              icon={<RepairIcon size={16} />}
            />
            <StatCard
              label="Safe Landing but Prop Broke"
              count={stats.propBroke}
              total={stats.total}
              tone="warn"
              icon={<PropIcon size={16} />}
            />
          </>
        )}
      </section>

      {/* Row 2: Secondary 3 Compact Metric Cards */}
      <section className="kpi-grid-secondary" aria-label="Critical damage and crash statistics">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="skeleton-box" style={{ height: 118 }} aria-hidden="true" />
          ))
        ) : (
          <>
            <StatCard
              label="Fuselage/Wing With Prop Broke"
              count={stats.fuselage}
              total={stats.total}
              tone="danger"
              icon={<AirframeIcon size={16} />}
            />
            <StatCard
              label="Avionics Damage"
              count={stats.avionics}
              total={stats.total}
              tone="danger"
              icon={<AvionicsIcon size={16} />}
            />
            <StatCard
              label="Crashes"
              count={stats.crash}
              total={stats.total}
              tone="danger"
              icon={<CrashAlertIcon size={16} />}
            />
          </>
        )}
      </section>

      {/* Row 3: Telemetry Area Chart + Operational Feed */}
      <section className="analytics-row-main" aria-label="Flight performance and recent telemetry">
        <article className="panel-card">
          <div className="section-header">
            <div>
              <h3 className="section-title">Flight Duration Telemetry</h3>
              <p className="section-subtitle">
                Airborne duration (minutes) across recent logged sorties
              </p>
            </div>
            <div className="chart-kpi-strip">
              <div className="chart-kpi-item">
                <span className="chart-kpi-label">Cumulative:</span>
                <span className="chart-kpi-value">{isLoading ? '—' : totalDurationLabel}</span>
              </div>
              <div className="chart-kpi-item">
                <span className="chart-kpi-label">Avg Sortie:</span>
                <span className="chart-kpi-value">{isLoading ? '—' : avgDurationLabel}</span>
              </div>
              <div className="chart-kpi-item">
                <span className="chart-kpi-label">Safe %:</span>
                <span className="chart-kpi-value" style={{ color: 'var(--cyan-accent)' }}>
                  {isLoading ? '—' : `${safeRate}%`}
                </span>
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="skeleton-box" style={{ height: 210 }} aria-hidden="true" />
          ) : (
            <FlightDurationChart logs={flightLogs} />
          )}
        </article>

        <article className="panel-card">
          <div className="section-header">
            <div>
              <h3 className="section-title">Latest Sortie Feed</h3>
              <p className="section-subtitle">Most recent operational entries</p>
            </div>
            <Link to="/history" className="section-link">
              View All
            </Link>
          </div>

          {isLoading ? (
            <div className="feed-list">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="skeleton-box" style={{ height: 54 }} aria-hidden="true" />
              ))}
            </div>
          ) : alertFeedLogs.length === 0 ? (
            <div className="empty-panel">
              <p>No flight entries logged yet.</p>
              <Link to="/form" className="btn-primary">
                Log First Flight
              </Link>
            </div>
          ) : (
            <div className="feed-list">
              {alertFeedLogs.map((log) => {
                const tone = getStatusTone(log.flightStatus);
                return (
                  <div key={log._id} className="feed-item">
                    <span className={`feed-icon-circle tone-${tone}`}>
                      {feedIconForTone(tone)}
                    </span>
                    <div className="feed-body">
                      <div className="feed-title">
                        #{log.flightNumber} · {log.pilot}
                      </div>
                      <div className="feed-sub">
                        {log.aircraftCategory || 'Fixed-Wing'} · Battery {log.batteryNumber}
                      </div>
                    </div>
                    <div className="feed-metric">
                      <div>
                        {log.min}m {log.sec}s
                      </div>
                      {log.createdAt && (
                        <div className="feed-sub">
                          {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </article>
      </section>

      {/* Row 4: Fleet Distribution + Recent Flight Activity Table */}
      <section className="analytics-row-bottom" aria-label="Distribution and recent activity table">
        <article className="panel-card">
          <div className="section-header">
            <div>
              <h3 className="section-title">Fleet &amp; Status Distribution</h3>
              <p className="section-subtitle">Fixed-Wing vs. Multirotor and outcome split</p>
            </div>
          </div>

          <div className="fleet-summary-grid">
            <div className="fleet-box">
              <div className="fleet-box-top">
                <span>Fixed-Wing</span>
                <AirframeIcon size={14} />
              </div>
              <div className="fleet-box-value">
                {isLoading ? '—' : fixedWingLogs.length}
              </div>
              <span className="fleet-box-meta">
                {isLoading ? 'Syncing' : `${formatDurationTotal(fixedWingLogs)} airtime`}
              </span>
            </div>

            <div className="fleet-box">
              <div className="fleet-box-top">
                <span>Multirotor</span>
                <PropIcon size={14} />
              </div>
              <div className="fleet-box-value">
                {isLoading ? '—' : multirotorLogs.length}
              </div>
              <span className="fleet-box-meta" style={{ color: 'var(--blue-primary)' }}>
                {isLoading ? 'Syncing' : `${formatDurationTotal(multirotorLogs)} airtime`}
              </span>
            </div>
          </div>

          <div className="dist-bars">
            {statusDistribution.map((row) => {
              const pct = stats.total > 0 ? Math.round((row.count / stats.total) * 100) : 0;
              return (
                <div key={row.label} className="dist-item">
                  <div className="dist-item-head">
                    <span className="dist-item-label">{row.label}</span>
                    <span className="dist-item-val">
                      {row.count} ({pct}%)
                    </span>
                  </div>
                  <div className="dist-track">
                    <div
                      className="dist-fill"
                      style={{ width: `${pct}%`, backgroundColor: row.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        <article className="panel-card">
          <div className="section-header">
            <div>
              <h3 className="section-title">Recent Flight Activity</h3>
              <p className="section-subtitle">Structured sortie records from flight logs</p>
            </div>
            <Link to="/history" className="section-link">
              View All
            </Link>
          </div>

          {isLoading ? (
            <div className="skeleton-box" style={{ height: 220 }} aria-hidden="true" />
          ) : recentLogs.length === 0 ? (
            <div className="empty-panel">
              <p>No recorded flights available yet.</p>
              <Link to="/form" className="btn-primary">
                Record Sortie
              </Link>
            </div>
          ) : (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Flight #</th>
                    <th>Pilot</th>
                    <th>Aircraft Category</th>
                    <th>Duration</th>
                    <th>Flight Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLogs.map((log) => (
                    <tr key={log._id}>
                      <td className="mono-cell" style={{ color: 'var(--blue-primary)' }}>
                        #{log.flightNumber}
                      </td>
                      <td>{log.pilot}</td>
                      <td>{log.aircraftCategory || 'Fixed-Wing'}</td>
                      <td className="mono-cell">
                        {log.min}m {log.sec}s
                      </td>
                      <td>
                        <StatusBadge status={log.flightStatus} compact />
                      </td>
                      <td className="mono-cell" style={{ color: 'var(--text-secondary)' }}>
                        {log.createdAt ? format(new Date(log.createdAt), 'dd/MM/yyyy') : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </article>
      </section>
    </div>
  );
};

export default Home;
