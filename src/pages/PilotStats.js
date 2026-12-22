import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { format } from 'date-fns';
import { useAuthContext } from '../hooks/useAuthContext';
import { useToast } from '../context/ToastContext';
import { API_BASE_URL } from '../utils/api';
import { CrashAlertIcon } from '../components/Icons';

const LEADERBOARD_CATEGORIES = [
  { key: 'hours', label: 'Flying Hours' },
  { key: 'flights', label: 'Total Flights' },
  { key: 'avgDuration', label: 'Avg Duration' },
  { key: 'longestFlight', label: 'Longest Flight' },
];

function formatHoursAndMinutes(totalSeconds) {
  const safe = Number.isFinite(totalSeconds) && totalSeconds > 0 ? Math.round(totalSeconds) : 0;
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  if (hours === 0 && minutes === 0 && safe > 0) {
    return `0h 01m`;
  }
  return `${hours}h ${String(minutes).padStart(2, '0')}m`;
}

function formatDurationMinSec(totalSeconds) {
  const safe = Number.isFinite(totalSeconds) && totalSeconds > 0 ? Math.round(totalSeconds) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return `${hrs}h ${String(remMins).padStart(2, '0')}m`;
  }
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

function formatPrimaryMetric(entry, sortBy) {
  switch (sortBy) {
    case 'flights':
      return `${entry.totalFlights} ${entry.totalFlights === 1 ? 'flight' : 'flights'}`;
    case 'avgDuration':
      return formatDurationMinSec(entry.avgDurationSeconds);
    case 'longestFlight':
      return formatDurationMinSec(entry.longestFlightSeconds);
    case 'hours':
    default:
      return formatHoursAndMinutes(entry.totalSeconds);
  }
}

function formatLastFlightDate(isoDate) {
  if (!isoDate) return '—';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return '—';
  return format(parsed, 'dd MMM yyyy');
}

const PilotStats = () => {
  const { user } = useAuthContext();
  const { showToast } = useToast();

  const [period, setPeriod] = useState('all');
  const [academicYear, setAcademicYear] = useState('');
  const [sortBy, setSortBy] = useState('hours');

  const [overview, setOverview] = useState(null);
  const [isOverviewLoading, setIsOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState(null);

  const [selectedPilot, setSelectedPilot] = useState('');
  const [pilotDetail, setPilotDetail] = useState(null);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState(null);

  const detailSectionRef = useRef(null);

  const fetchOverview = useCallback(
    async (signal) => {
      if (!user?.token) return;
      setIsOverviewLoading(true);
      setOverviewError(null);

      const params = new URLSearchParams({ period, sortBy });
      if (period === 'academic' && academicYear) {
        params.set('academicYear', academicYear);
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/pilot-stats/overview?${params.toString()}`,
          {
            headers: { Authorization: `Bearer ${user.token}` },
            signal,
          }
        );
        const json = await response.json();

        if (!response.ok) {
          throw new Error(json.error || 'Failed to load pilot statistics.');
        }

        setOverview(json);
        if (period === 'academic' && !academicYear && json.academicYear) {
          setAcademicYear(json.academicYear);
        }
        setSelectedPilot((prev) => {
          if (prev) return prev;
          return json.pilots && json.pilots.length > 0 ? json.pilots[0] : '';
        });
      } catch (err) {
        if (err.name !== 'AbortError') {
          const msg = err.message || 'Could not connect to the statistics service.';
          setOverviewError(msg);
          showToast({ type: 'error', title: 'Statistics Sync Failed', message: msg });
        }
      } finally {
        setIsOverviewLoading(false);
      }
    },
    [user?.token, period, academicYear, sortBy, showToast]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchOverview(controller.signal);
    return () => controller.abort();
  }, [fetchOverview]);

  const fetchPilotDetail = useCallback(
    async (signal) => {
      if (!user?.token || !selectedPilot) {
        setPilotDetail(null);
        return;
      }

      setIsDetailLoading(true);
      setDetailError(null);

      const params = new URLSearchParams({ period });
      if (period === 'academic') {
        const targetYear = academicYear || overview?.academicYear || '';
        if (targetYear) {
          params.set('academicYear', targetYear);
        }
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/pilot-stats/pilot/${encodeURIComponent(selectedPilot)}?${params.toString()}`,
          {
            headers: { Authorization: `Bearer ${user.token}` },
            signal,
          }
        );
        const json = await response.json();

        if (!response.ok) {
          throw new Error(json.error || 'Failed to load individual pilot statistics.');
        }

        setPilotDetail(json);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setDetailError(err.message || 'Could not load pilot details.');
        }
      } finally {
        setIsDetailLoading(false);
      }
    },
    [user?.token, selectedPilot, period, academicYear, overview?.academicYear]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchPilotDetail(controller.signal);
    return () => controller.abort();
  }, [fetchPilotDetail]);

  const handlePeriodChange = (nextPeriod) => {
    if (nextPeriod === period) return;
    setPeriod(nextPeriod);
    if (nextPeriod === 'academic' && !academicYear && overview?.currentAcademicYear) {
      setAcademicYear(overview.currentAcademicYear);
    }
  };

  const handleSelectPilotFromLeaderboard = (pilotName) => {
    setSelectedPilot(pilotName);
    if (detailSectionRef.current) {
      detailSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const availableYears = useMemo(() => {
    if (overview?.availableAcademicYears?.length) {
      return overview.availableAcademicYears;
    }
    return academicYear ? [academicYear] : [];
  }, [overview?.availableAcademicYears, academicYear]);

  const pilotOptions = useMemo(() => {
    const list = overview?.pilots ? [...overview.pilots] : [];
    if (selectedPilot && !list.includes(selectedPilot)) {
      list.unshift(selectedPilot);
    }
    return list;
  }, [overview?.pilots, selectedPilot]);

  const summary = overview?.summary || {
    totalFlights: 0,
    totalSeconds: 0,
    totalPilots: 0,
    mostActivePilot: null,
  };
  const leaderboard = overview?.leaderboard || [];
  const monthlyActivity = useMemo(
    () => pilotDetail?.monthlyActivity || [],
    [pilotDetail?.monthlyActivity]
  );
  const maxMonthlySeconds = useMemo(
    () => monthlyActivity.reduce((max, item) => Math.max(max, item.totalSeconds || 0), 0),
    [monthlyActivity]
  );
  const maxMonthlyFlights = useMemo(
    () => monthlyActivity.reduce((max, item) => Math.max(max, item.flights || 0), 0),
    [monthlyActivity]
  );

  const activeAcademicLabel =
    period === 'academic'
      ? `Academic Year ${academicYear || overview?.academicYear || ''}`
      : 'All-Time Club Records';

  return (
    <div className="pilot-stats-page page-animate">
      <div className="pilot-stats-top">
        <div className="page-intro">
          <span className="eyebrow-caption">
            <span className="eyebrow-dot" aria-hidden="true" />
            Telemetry &amp; Rankings
          </span>
          <h2>
            Pilot <span className="heading-accent">Statistics</span>
          </h2>
          <p>
            {activeAcademicLabel} · Based on logged post-flight pilot records (June–May academic cycle, IST).
          </p>
        </div>

        <div className="pilot-period-controls" role="group" aria-label="Ranking Period">
          <div className="period-toggle">
            <button
              type="button"
              className={`period-toggle-btn ${period === 'all' ? 'active' : ''}`}
              onClick={() => handlePeriodChange('all')}
              aria-pressed={period === 'all'}
            >
              All Time
            </button>
            <button
              type="button"
              className={`period-toggle-btn ${period === 'academic' ? 'active' : ''}`}
              onClick={() => handlePeriodChange('academic')}
              aria-pressed={period === 'academic'}
            >
              Academic Year
            </button>
          </div>

          {period === 'academic' && (
            <select
              className="form-select academic-year-select"
              value={academicYear || overview?.academicYear || ''}
              onChange={(e) => setAcademicYear(e.target.value)}
              aria-label="Select Academic Year"
            >
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  {yr} (Jun–May)
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {overviewError && (
        <div className="alert-banner" role="alert">
          <div className="alert-banner-msg">
            <CrashAlertIcon size={17} />
            <span>{overviewError}</span>
          </div>
          <button type="button" className="btn-pill-ghost" onClick={() => fetchOverview()}>
            Retry
          </button>
        </div>
      )}

      {/* A. Club Overview Summary Cards */}
      <section className="pilot-overview-grid" aria-label="Club Flight Overview">
        {isOverviewLoading && !overview ? (
          Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="skeleton-card" style={{ minHeight: 118 }} />
          ))
        ) : (
          <>
            <article className="pilot-summary-card">
              <span className="pilot-summary-label">Total Flights</span>
              <p className="pilot-summary-value">{summary.totalFlights}</p>
              <span className="pilot-summary-meta">Completed eligible sorties</span>
            </article>

            <article className="pilot-summary-card">
              <span className="pilot-summary-label">Total Flying Hours</span>
              <p className="pilot-summary-value">{formatHoursAndMinutes(summary.totalSeconds)}</p>
              <span className="pilot-summary-meta">Logged pilot-in-command time</span>
            </article>

            <article className="pilot-summary-card">
              <span className="pilot-summary-label">Total Pilots</span>
              <p className="pilot-summary-value">{summary.totalPilots}</p>
              <span className="pilot-summary-meta">Active pilots in period</span>
            </article>

            <article className="pilot-summary-card pilot-summary-card-highlight">
              <span className="pilot-summary-label">Most Active Pilot</span>
              <p className="pilot-summary-value pilot-summary-name">
                {summary.mostActivePilot ? summary.mostActivePilot.pilot : '—'}
              </p>
              <span className="pilot-summary-meta">
                {summary.mostActivePilot
                  ? `${summary.mostActivePilot.totalFlights} flights · ${formatHoursAndMinutes(
                      summary.mostActivePilot.totalSeconds
                    )}`
                  : 'No flights recorded'}
              </span>
            </article>
          </>
        )}
      </section>

      {/* B. Leaderboard */}
      <section className="pilot-section-card" aria-label="Pilot Leaderboard">
        <div className="pilot-section-head">
          <div>
            <h2 className="pilot-section-title">Pilot Leaderboard</h2>
            <p className="pilot-section-subtitle">
              Select a ranking metric or click any pilot to inspect monthly activity.
            </p>
          </div>

          <div className="leaderboard-tabs" role="tablist" aria-label="Leaderboard Categories">
            {LEADERBOARD_CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                type="button"
                role="tab"
                aria-selected={sortBy === cat.key}
                className={`leaderboard-tab-btn ${sortBy === cat.key ? 'active' : ''}`}
                onClick={() => setSortBy(cat.key)}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {isOverviewLoading && !overview ? (
          <div className="skeleton-card" style={{ minHeight: 240 }} />
        ) : leaderboard.length === 0 ? (
          <div className="pilot-empty-state">
            <p>No eligible flight records found for {activeAcademicLabel}.</p>
            <span>Submit a post-flight log or switch to All Time to view historical rankings.</span>
          </div>
        ) : (
          <div className="leaderboard-table-wrap">
            <table className="leaderboard-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Pilot</th>
                  <th>Primary Metric</th>
                  <th>Flights</th>
                  <th>Flying Time</th>
                  <th>Avg Flight</th>
                  <th>Longest</th>
                  <th>Last Activity</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((entry) => {
                  const isTopThree = entry.rank <= 3;
                  const isSelected = selectedPilot === entry.pilot;
                  return (
                    <tr
                      key={entry.pilot}
                      className={`leaderboard-row ${isSelected ? 'selected' : ''}`}
                      onClick={() => handleSelectPilotFromLeaderboard(entry.pilot)}
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelectPilotFromLeaderboard(entry.pilot);
                        }
                      }}
                    >
                      <td>
                        <span
                          className={`rank-badge ${
                            isTopThree ? `rank-badge-${entry.rank}` : 'rank-badge-default'
                          }`}
                        >
                          #{entry.rank}
                        </span>
                      </td>
                      <td className="leaderboard-pilot-cell">
                        <span className="leaderboard-pilot-name">{entry.pilot}</span>
                      </td>
                      <td className="leaderboard-primary-metric">
                        {formatPrimaryMetric(entry, sortBy)}
                      </td>
                      <td className="mono-cell">{entry.totalFlights}</td>
                      <td className="mono-cell">{formatHoursAndMinutes(entry.totalSeconds)}</td>
                      <td className="mono-cell">{formatDurationMinSec(entry.avgDurationSeconds)}</td>
                      <td className="mono-cell">{formatDurationMinSec(entry.longestFlightSeconds)}</td>
                      <td className="muted-cell">{formatLastFlightDate(entry.lastFlightAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* C. Individual Pilot Statistics */}
      <section
        ref={detailSectionRef}
        className="pilot-section-card"
        aria-label="Individual Pilot Statistics"
      >
        <div className="pilot-section-head">
          <div>
            <h2 className="pilot-section-title">Individual Pilot Profile</h2>
            <p className="pilot-section-subtitle">
              {selectedPilot
                ? `Detailed breakdown for ${selectedPilot} (${activeAcademicLabel})`
                : 'Select a pilot to view flight breakdown and monthly activity.'}
            </p>
          </div>

          <div className="pilot-selector-wrap">
            <label htmlFor="pilot-detail-select" className="pilot-selector-label">
              Pilot:
            </label>
            <select
              id="pilot-detail-select"
              className="form-select pilot-detail-select"
              value={selectedPilot}
              onChange={(e) => setSelectedPilot(e.target.value)}
              disabled={pilotOptions.length === 0}
            >
              {pilotOptions.length === 0 ? (
                <option value="">No pilots available</option>
              ) : (
                pilotOptions.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        {detailError && (
          <div className="alert-banner" role="alert">
            <div className="alert-banner-msg">
              <CrashAlertIcon size={17} />
              <span>{detailError}</span>
            </div>
            <button type="button" className="btn-pill-ghost" onClick={() => fetchPilotDetail()}>
              Retry
            </button>
          </div>
        )}

        {isDetailLoading && !pilotDetail ? (
          <div className="skeleton-card" style={{ minHeight: 220 }} />
        ) : !selectedPilot || !pilotDetail ? (
          <div className="pilot-empty-state">
            <p>No pilot selected.</p>
            <span>Once flight logs are recorded, select a pilot above to inspect their activity.</span>
          </div>
        ) : (
          <div className="pilot-detail-body">
            <div className="pilot-detail-kpis">
              <div className="pilot-kpi-box">
                <span className="pilot-kpi-label">Total Flights</span>
                <strong className="pilot-kpi-value">{pilotDetail.stats.totalFlights}</strong>
              </div>
              <div className="pilot-kpi-box">
                <span className="pilot-kpi-label">Flying Hours</span>
                <strong className="pilot-kpi-value">
                  {formatHoursAndMinutes(pilotDetail.stats.totalSeconds)}
                </strong>
              </div>
              <div className="pilot-kpi-box">
                <span className="pilot-kpi-label">Avg Duration</span>
                <strong className="pilot-kpi-value">
                  {formatDurationMinSec(pilotDetail.stats.avgDurationSeconds)}
                </strong>
              </div>
              <div className="pilot-kpi-box">
                <span className="pilot-kpi-label">Longest Flight</span>
                <strong className="pilot-kpi-value">
                  {formatDurationMinSec(pilotDetail.stats.longestFlightSeconds)}
                </strong>
              </div>
            </div>

            <div className="pilot-detail-split">
              {/* Monthly Activity Bar Chart */}
              <div className="pilot-chart-panel">
                <div className="pilot-panel-head">
                  <h3>Monthly Flight Activity</h3>
                  <span>
                    {period === 'academic' ? 'June – May (IST)' : 'Chronological (IST)'}
                  </span>
                </div>

                {monthlyActivity.length === 0 ? (
                  <div className="pilot-empty-state compact">
                    <p>No monthly flights recorded for this period.</p>
                  </div>
                ) : (
                  <div className="monthly-chart-scroll">
                    <div
                      className="monthly-chart-bars"
                      role="img"
                      aria-label={`Monthly flight activity for ${selectedPilot}`}
                    >
                      {monthlyActivity.map((item) => {
                        const heightPct =
                          maxMonthlySeconds > 0
                            ? Math.max(item.totalSeconds > 0 ? 10 : 0, Math.round((item.totalSeconds / maxMonthlySeconds) * 100))
                            : maxMonthlyFlights > 0
                              ? Math.max(item.flights > 0 ? 10 : 0, Math.round((item.flights / maxMonthlyFlights) * 100))
                              : 0;
                        return (
                          <div
                            key={item.key}
                            className="monthly-bar-col"
                            title={`${item.label}: ${item.flights} flights (${formatHoursAndMinutes(
                              item.totalSeconds
                            )})`}
                          >
                            <span className="monthly-bar-count">
                              {item.flights > 0 ? item.flights : ''}
                            </span>
                            <div className="monthly-bar-track">
                              <div
                                className={`monthly-bar-fill ${item.flights > 0 ? 'has-data' : ''}`}
                                style={{ height: `${heightPct}%` }}
                              />
                            </div>
                            <span className="monthly-bar-label">{item.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Aircraft Category Breakdown */}
              <div className="pilot-breakdown-panel">
                <div className="pilot-panel-head">
                  <h3>Aircraft Category Breakdown</h3>
                  <span>Sorties &amp; Air Time</span>
                </div>

                {pilotDetail.aircraftBreakdown.length === 0 ? (
                  <div className="pilot-empty-state compact">
                    <p>No aircraft category data for this period.</p>
                  </div>
                ) : (
                  <div className="aircraft-breakdown-list">
                    {pilotDetail.aircraftBreakdown.map((item) => {
                      const pct =
                        pilotDetail.stats.totalFlights > 0
                          ? Math.round((item.flights / pilotDetail.stats.totalFlights) * 100)
                          : 0;
                      return (
                        <div key={item.category} className="aircraft-breakdown-item">
                          <div className="aircraft-breakdown-row">
                            <span className="aircraft-category-name">{item.category}</span>
                            <span className="aircraft-category-meta">
                              {item.flights} flights ({pct}%) · {formatHoursAndMinutes(item.totalSeconds)}
                            </span>
                          </div>
                          <div className="aircraft-progress-track">
                            <div
                              className="aircraft-progress-fill"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default PilotStats;
