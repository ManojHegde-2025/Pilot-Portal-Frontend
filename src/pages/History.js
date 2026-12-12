import React, { useEffect, useState } from "react";
import { format } from 'date-fns';

import FlightLogDetails from "../components/FlightLogDetails";
import { useFlightLogsContext } from "../hooks/UseFlightLogsContext";
import { useAuthContext } from "../hooks/useAuthContext";
import { SearchIcon } from "../components/Icons";

const History = () => {
  const { flightLogs, dispatch } = useFlightLogsContext();
  const { user } = useAuthContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const fetchFlightLogs = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch('https://pilot-portal-backend.onrender.com/api/flight-logs', {
          headers: {
            'Authorization': `Bearer ${user.token}`
          },
          signal: controller.signal
        });
        const json = await response.json();

        if (response.ok) {
          dispatch({ type: 'SET_FLIGHTLOGS', payload: json });
        } else {
          setError(json.error || "Failed to fetch flight logs");
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError("Could not connect to the flight history service.");
        }
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      fetchFlightLogs();
    }
    return () => controller.abort();
  }, [dispatch, user]);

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
    <div className="history-page">
      <div className="page-intro">
        <span className="eyebrow-caption">Flight Archive</span>
        <h2>Flight History</h2>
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
          <span>{error}</span>
        </div>
      )}

      {isLoading ? (
        <div>
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="skeleton-card"
              style={{ height: 150, marginBottom: 14 }}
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
              No flight logs found matching &ldquo;{searchQuery}&rdquo;
            </div>
          )}

          {flightLogs && flightLogs.length === 0 && (
            <div className="empty-state-box">
              No flight logs recorded yet.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default History;
