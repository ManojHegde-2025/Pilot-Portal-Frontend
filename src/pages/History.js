import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { format } from 'date-fns';

import FlightLogDetails from "../components/FlightLogDetails";
import { useFlightLogsContext } from "../hooks/UseFlightLogsContext";
import { useAuthContext } from "../hooks/useAuthContext";
import { useToast } from "../context/ToastContext";
import { SearchIcon, CrashAlertIcon, HistoryIcon } from "../components/Icons";

const History = () => {
  const { flightLogs, dispatch } = useFlightLogsContext();
  const { user } = useAuthContext();
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchFlightLogs = useCallback(
    async (signal) => {
      if (!user) return;
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch('https://pilot-portal-backend.onrender.com/api/flight-logs', {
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
    [dispatch, user, showToast]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchFlightLogs(controller.signal);
    return () => controller.abort();
  }, [fetchFlightLogs]);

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
        <p>Search by Pilot, Co-Pilot, or Battery Number and edit recorded flight logs.</p>
      </div>

      {/* Search Input Bar */}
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
                No flight logs matched &ldquo;{searchQuery}&rdquo;. Try another pilot, co-pilot, or battery ID.
              </p>
              <button
                type="button"
                className="btn-pill-ghost"
                onClick={() => setSearchQuery('')}
              >
                Clear Search
              </button>
            </div>
          )}

          {!error && flightLogs && flightLogs.length === 0 && (
            <div className="empty-state-box">
              <span className="empty-state-icon">
                <HistoryIcon size={18} />
              </span>
              <h3 className="empty-state-title">No Flight Records Found</h3>
              <p className="empty-state-desc">
                Once you submit a Post-Flight Log, your sorties will appear here grouped by date.
              </p>
              <Link to="/form" className="btn-pill-primary">
                Log a Flight
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default History;
