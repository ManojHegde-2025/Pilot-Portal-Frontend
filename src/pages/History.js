import React, { useEffect, useState, useCallback, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { format } from 'date-fns';

import FlightLogDetails from "../components/FlightLogDetails";
import HistoryFilterDrawer from "../components/HistoryFilterDrawer";
import { useFlightLogsContext } from "../hooks/UseFlightLogsContext";
import { useAuthContext } from "../hooks/useAuthContext";
import { useToast } from "../context/ToastContext";
import { API_BASE_URL } from "../utils/api";
import {
  EMPTY_FILTERS,
  parseFiltersFromSearchParams,
  buildSearchParamsFromFilters,
  buildApiQueryString,
  countActiveFilters,
} from "../utils/flightFilters";
import { SearchIcon, CrashAlertIcon, HistoryIcon, FilterIcon, CloseIcon } from "../components/Icons";

const History = () => {
  const { flightLogs, dispatch } = useFlightLogsContext();
  const { user } = useAuthContext();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState('');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Sync applied filters directly from URL query params (supports refresh, bookmarks, back/forward)
  const appliedFilters = useMemo(
    () => parseFiltersFromSearchParams(searchParams),
    [searchParams]
  );

  const activeFilterCount = useMemo(
    () => countActiveFilters(appliedFilters),
    [appliedFilters]
  );

  const fetchFlightLogs = useCallback(
    async (signal) => {
      if (!user) return;
      setIsLoading(true);
      setError(null);

      const queryString = buildApiQueryString(appliedFilters);
      const url = `${API_BASE_URL}/api/flight-logs${queryString ? `?${queryString}` : ''}`;

      try {
        const response = await fetch(url, {
          headers: {
            'Authorization': `Bearer ${user.token}`
          },
          signal
        });
        const json = await response.json();

        if (response.ok) {
          dispatch({ type: 'SET_FLIGHTLOGS', payload: json });
        } else {
          const msg = json.error || "Failed to fetch flight logs";
          setError(msg);
          showToast({ type: 'error', title: 'History Load Failed', message: msg });
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          const msg = "Could not connect to the flight history service.";
          setError(msg);
          showToast({ type: 'error', title: 'Network Error', message: msg });
        }
      } finally {
        setIsLoading(false);
      }
    },
    [dispatch, user, showToast, appliedFilters]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchFlightLogs(controller.signal);
    return () => controller.abort();
  }, [fetchFlightLogs]);

  const handleApplyFilters = (nextFilters) => {
    setSearchParams(buildSearchParamsFromFilters(nextFilters));
  };

  const handleResetFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const handleClearSingleFilter = (key) => {
    const next = { ...appliedFilters, [key]: '' };
    setSearchParams(buildSearchParamsFromFilters(next));
  };

  const activeChips = [
    appliedFilters.status && {
      key: 'status',
      label: `Outcome: ${appliedFilters.status}`,
      isStatus: true,
    },
    appliedFilters.fromDate && {
      key: 'fromDate',
      label: `From: ${appliedFilters.fromDate}`,
    },
    appliedFilters.toDate && {
      key: 'toDate',
      label: `To: ${appliedFilters.toDate}`,
    },
    appliedFilters.takeoffMin && {
      key: 'takeoffMin',
      label: `Take-off Min: ${appliedFilters.takeoffMin}V`,
    },
    appliedFilters.takeoffMax && {
      key: 'takeoffMax',
      label: `Take-off Max: ${appliedFilters.takeoffMax}V`,
    },
    appliedFilters.landingMin && {
      key: 'landingMin',
      label: `Landing Min: ${appliedFilters.landingMin}V`,
    },
    appliedFilters.landingMax && {
      key: 'landingMax',
      label: `Landing Max: ${appliedFilters.landingMax}V`,
    },
  ].filter(Boolean);

  const filteredLogs = flightLogs
    ? flightLogs.filter((log) => {
        const searchLower = searchQuery.toLowerCase();
        return (
          log.pilot.toLowerCase().includes(searchLower) ||
          log.coPilot.toLowerCase().includes(searchLower) ||
          log.batteryNumber.toLowerCase().includes(searchLower)
        );
      })
    : [];

  const groupedLogs = filteredLogs.reduce((acc, log) => {
    const dateStr = format(new Date(log.createdAt), 'dd/MM/yyyy');
    if (!acc[dateStr]) {
      acc[dateStr] = [];
    }
    acc[dateStr].push(log);
    return acc;
  }, {});

  return (
    <div className="history-page page-animate">
      <div className="page-intro">
        <span className="eyebrow-caption">
          <span className="eyebrow-dot" aria-hidden="true" />
          Flight Archive
        </span>
        <h2>
          Flight <span className="heading-accent">History</span>
        </h2>
        <p>Search by Pilot, Co-Pilot, or Battery Number and filter by outcome, date, or voltage.</p>
      </div>

      {/* Search Bar + Filters Button */}
      <div className="history-toolbar-row">
        <div className="search-container">
          <span className="search-icon">
            <SearchIcon size={16} />
          </span>
          <input
            type="text"
            className="search-input"
            placeholder="Search by Pilot, Co-Pilot, or Battery Number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <button
          type="button"
          className={`btn-pill-ghost filter-trigger-btn ${activeFilterCount > 0 ? 'has-active' : ''}`}
          onClick={() => setIsDrawerOpen(true)}
          aria-expanded={isDrawerOpen}
          aria-label={`Open filters${activeFilterCount > 0 ? `, ${activeFilterCount} active` : ''}`}
        >
          <FilterIcon size={15} />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="filter-count-badge">{activeFilterCount}</span>
          )}
        </button>
      </div>

      {/* Active Filter Chips Bar */}
      {activeChips.length > 0 && (
        <div className="active-filters-bar" aria-label="Active filters">
          {activeChips.map((chip) => (
            <span
              key={chip.key}
              className={`active-filter-chip ${chip.isStatus ? 'is-outcome' : ''}`}
            >
              <span>{chip.label}</span>
              <button
                type="button"
                className="chip-remove-btn"
                onClick={() => handleClearSingleFilter(chip.key)}
                aria-label={`Remove ${chip.label}`}
              >
                <CloseIcon size={12} />
              </button>
            </span>
          ))}

          <button
            type="button"
            className="clear-all-filters-btn"
            onClick={handleResetFilters}
          >
            Reset All
          </button>
        </div>
      )}

      {error && (
        <div className="alert-banner" role="alert">
          <div className="alert-banner-msg">
            <CrashAlertIcon size={17} />
            <span>{error}</span>
          </div>
          <button type="button" className="btn-pill-ghost" onClick={() => fetchFlightLogs()}>
            Retry
          </button>
        </div>
      )}

      {isLoading ? (
        <div>
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="skeleton-card"
              style={{ height: 156, marginBottom: 14 }}
              aria-hidden="true"
            />
          ))}
        </div>
      ) : (
        <div className="flight-logs">
          {Object.keys(groupedLogs).map((date) => (
            <div key={date} className="date-group">
              <div className="date-group-header">
                <h3>{date}</h3>
              </div>

              {groupedLogs[date].map((flightlog) => (
                <FlightLogDetails key={flightlog._id} flightlogs={flightlog} />
              ))}
            </div>
          ))}

          {Object.keys(groupedLogs).length === 0 && flightLogs && flightLogs.length > 0 && (
            <div className="empty-state-box">
              <span className="empty-state-icon">
                <SearchIcon size={18} />
              </span>
              <h3 className="empty-state-title">No Matching Flight Logs</h3>
              <p className="empty-state-desc">
                No flight logs matched &ldquo;{searchQuery}&rdquo; within the current filters.
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                <button
                  type="button"
                  className="btn-pill-ghost"
                  onClick={() => setSearchQuery('')}
                >
                  Clear Search
                </button>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    className="btn-pill-ghost"
                    onClick={handleResetFilters}
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            </div>
          )}

          {!error && flightLogs && flightLogs.length === 0 && (
            <div className="empty-state-box">
              <span className="empty-state-icon">
                <HistoryIcon size={18} />
              </span>
              <h3 className="empty-state-title">
                {activeFilterCount > 0 ? 'No Records Match Selected Filters' : 'No Flight Records Found'}
              </h3>
              <p className="empty-state-desc">
                {activeFilterCount > 0
                  ? 'Try adjusting or clearing your outcome, date, or voltage range filters.'
                  : 'Once you submit a Post-Flight Log, your sorties will appear here grouped by date.'}
              </p>
              {activeFilterCount > 0 ? (
                <button
                  type="button"
                  className="btn-pill-primary"
                  onClick={handleResetFilters}
                >
                  Reset Filters
                </button>
              ) : (
                <Link to="/form" className="btn-pill-primary">
                  Log a Flight
                </Link>
              )}
            </div>
          )}
        </div>
      )}

      <HistoryFilterDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        appliedFilters={appliedFilters}
        onApply={handleApplyFilters}
        onReset={() => handleApplyFilters(EMPTY_FILTERS)}
      />
    </div>
  );
};

export default History;
