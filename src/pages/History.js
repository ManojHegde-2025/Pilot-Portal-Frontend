import React, { useEffect, useState } from "react";
import { format } from 'date-fns'; // We need this to format the date strings

// import components
import FlightLogDetails from "../components/FlightLogDetails";
import { useFlightLogsContext } from "../hooks/UseFlightLogsContext";
import { useAuthContext } from "../hooks/useAuthContext";

const History = () => {
  const { flightLogs, dispatch } = useFlightLogsContext();
  const { user } = useAuthContext();
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchFlightLogs = async () => {
      const response = await fetch('https://pilot-portal-backend.onrender.com/api/flight-logs', {
        headers: {
          'Authorization': `Bearer ${user.token}`
        }
      });
      const json = await response.json();

      if (response.ok) {
        dispatch({ type: 'SET_FLIGHTLOGS', payload: json });
      } else {
        console.error("Failed to fetch data:", json);
      }
    };
    
    if (user) {
      fetchFlightLogs();
    }
  }, [dispatch, user]);

  // 1. Filter the logs first (your existing smart search)
  const filteredLogs = flightLogs ? flightLogs.filter((log) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      log.pilot.toLowerCase().includes(searchLower) ||
      log.coPilot.toLowerCase().includes(searchLower) ||
      log.batteryNumber.toLowerCase().includes(searchLower)
    );
  }) : [];

  // 2. Group the filtered logs by their formatted date string
  const groupedLogs = filteredLogs.reduce((acc, log) => {
    // Extract just the date part (e.g., "19/03/2026")
    const dateStr = format(new Date(log.createdAt), 'dd/MM/yyyy');
    
    // If we haven't seen this date yet, create an empty array for it
    if (!acc[dateStr]) {
      acc[dateStr] = [];
    }
    
    // Push the current log into its matching date array
    acc[dateStr].push(log);
    
    return acc;
  }, {});

  return (
    <div className="home">
      
      {/* Search Input Bar */}
      <div className="search-container" style={{ marginBottom: '30px' }}>
        <input 
          type="text" 
          placeholder="Search by Pilot, Co-Pilot, or Battery Number..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ 
            width: '100%', 
            padding: '12px', 
            borderRadius: '8px', 
            border: '1.5px solid var(--primary)', 
            backgroundColor: '#fff',
            color: '#333',
            fontSize: '1rem',
            boxSizing: 'border-box'
          }}
        />
      </div>

      <div className="flight-logs">
        {/* 3. Map over the Object keys (the dates) instead of a flat array */}
        {Object.keys(groupedLogs).map((date) => (
          <div key={date} className="date-group" style={{ marginBottom: '40px' }}>
            
            {/* The Date Header */}
            <h3 >
              {date}
            </h3>
            
            {/* Map the individual logs for this specific date */}
            {groupedLogs[date].map((flightlog) => (
              <FlightLogDetails key={flightlog._id} flightlogs={flightlog} />
            ))}
            
          </div>
        ))}

        {/* Empty Search State */}
        {Object.keys(groupedLogs).length === 0 && flightLogs && flightLogs.length > 0 && (
          <p style={{ textAlign: 'center', color: '#aaa', marginTop: '20px' }}>
            No flight logs found matching "{searchQuery}"
          </p>
        )}
      </div>
    </div>
  )
}

export default History
