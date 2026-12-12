import React, { useState } from 'react';
import { useFlightLogsContext } from '../hooks/UseFlightLogsContext';
import { format, formatDistanceToNow } from 'date-fns';
import { useAuthContext } from '../hooks/useAuthContext';
import { EditIcon } from './Icons';
import StatusBadge from './StatusBadge';
import Modal from './Modal';

const FlightLogDetails = ({ flightlogs }) => {
  const { dispatch } = useFlightLogsContext();
  const { user } = useAuthContext();

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editError, setEditError] = useState(null);

  const [editForm, setEditForm] = useState({
    pilot: flightlogs.pilot,
    flightNumber: flightlogs.flightNumber,
    flightStatus: flightlogs.flightStatus,
    coPilot: flightlogs.coPilot,
    min: flightlogs.min,
    sec: flightlogs.sec,
    batteryNumber: flightlogs.batteryNumber,
    takeOffVoltage: flightlogs.takeOffVoltage,
    landingVoltage: flightlogs.landingVoltage,
    wind: flightlogs.wind,
    windDirection: flightlogs.windDirection,
    description: flightlogs.description,
  });

  const openEditor = () => {
    setEditForm({
      pilot: flightlogs.pilot,
      flightNumber: flightlogs.flightNumber,
      flightStatus: flightlogs.flightStatus,
      coPilot: flightlogs.coPilot,
      min: flightlogs.min,
      sec: flightlogs.sec,
      batteryNumber: flightlogs.batteryNumber,
      takeOffVoltage: flightlogs.takeOffVoltage,
      landingVoltage: flightlogs.landingVoltage,
      wind: flightlogs.wind,
      windDirection: flightlogs.windDirection,
      description: flightlogs.description,
    });
    setEditError(null);
    setIsEditing(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!user) return;
    setIsSaving(true);
    setEditError(null);

    try {
      const response = await fetch(
        'https://pilot-portal-backend.onrender.com/api/flight-logs/' + flightlogs._id,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.token}`,
          },
          body: JSON.stringify(editForm),
        }
      );

      const json = await response.json();

      if (response.ok) {
        dispatch({ type: 'UPDATE_FLIGHTLOG', payload: json });
        setIsEditing(false);
      } else {
        setEditError(json.error || 'Failed to save changes.');
      }
    } catch {
      setEditError('Could not connect to server.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleChange = (e) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <>
      <article className="log-record-card">
        <div className="log-record-head">
          <div className="log-record-identity">
            <span className="log-flight-num">#{flightlogs.flightNumber}</span>
            <h4 className="log-pilot-title">{flightlogs.pilot}</h4>
            <span className="status-badge tone-info">
              {flightlogs.aircraftCategory || 'Fixed-Wing'}
            </span>
          </div>

          <div className="log-record-actions">
            <StatusBadge status={flightlogs.flightStatus} />
            <button
              type="button"
              className="icon-btn"
              onClick={openEditor}
              aria-label="Edit flight log"
              title="Edit flight log"
            >
              <EditIcon size={15} />
            </button>
          </div>
        </div>

        <div className="log-telemetry-grid">
          <div className="telemetry-cell">
            <span className="telemetry-cell-label">Co-Pilot</span>
            <span className="telemetry-cell-val">{flightlogs.coPilot}</span>
          </div>
          <div className="telemetry-cell">
            <span className="telemetry-cell-label">Duration</span>
            <span className="telemetry-cell-val">
              {flightlogs.min}m {flightlogs.sec}s
            </span>
          </div>
          <div className="telemetry-cell">
            <span className="telemetry-cell-label">Battery</span>
            <span className="telemetry-cell-val">{flightlogs.batteryNumber}</span>
          </div>
          <div className="telemetry-cell">
            <span className="telemetry-cell-label">Voltage (TO / LND)</span>
            <span className="telemetry-cell-val">
              {flightlogs.takeOffVoltage}V / {flightlogs.landingVoltage}V
            </span>
          </div>
          <div className="telemetry-cell">
            <span className="telemetry-cell-label">Wind Speed</span>
            <span className="telemetry-cell-val">
              {flightlogs.wind} {flightlogs.windUnit || 'm/s'}
            </span>
          </div>
          <div className="telemetry-cell">
            <span className="telemetry-cell-label">Wind Direction</span>
            <span className="telemetry-cell-val">{flightlogs.windDirection}</span>
          </div>
        </div>

        <p className="log-description-row">
          <strong style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Notes: </strong>
          {flightlogs.description}
        </p>

        <div className="log-timestamps">
          <span>
            Created: {format(new Date(flightlogs.createdAt), 'dd/MM/yyyy hh:mm aa')} (
            {formatDistanceToNow(new Date(flightlogs.createdAt), { addSuffix: true })})
          </span>
          {flightlogs.createdAt !== flightlogs.updatedAt && (
            <span>
              Modified: {format(new Date(flightlogs.updatedAt), 'dd/MM/yyyy hh:mm aa')} (
              {formatDistanceToNow(new Date(flightlogs.updatedAt), { addSuffix: true })})
            </span>
          )}
        </div>
      </article>

      <Modal
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        title={`Edit Sortie #${flightlogs.flightNumber}`}
      >
        <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="form-grid-2">
            <div className="form-group">
              <label>Pilot Name</label>
              <input type="text" name="pilot" value={editForm.pilot} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Co-Pilot Name</label>
              <input type="text" name="coPilot" value={editForm.coPilot} onChange={handleChange} />
            </div>
          </div>

          <div className="form-grid-3">
            <div className="form-group">
              <label>Minutes</label>
              <input type="number" name="min" value={editForm.min} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Seconds</label>
              <input type="number" name="sec" value={editForm.sec} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Battery Number</label>
              <input
                type="text"
                name="batteryNumber"
                value={editForm.batteryNumber}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label>TakeOff Voltage</label>
              <input
                type="number"
                step="0.01"
                name="takeOffVoltage"
                value={editForm.takeOffVoltage}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Landing Voltage</label>
              <input
                type="number"
                step="0.01"
                name="landingVoltage"
                value={editForm.landingVoltage}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label>Wind</label>
              <input type="number" name="wind" value={editForm.wind} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Wind Direction</label>
              <input
                type="text"
                name="windDirection"
                value={editForm.windDirection}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              rows={3}
              name="description"
              value={editForm.description}
              onChange={handleChange}
            />
          </div>

          {editError && <div className="error">{editError}</div>}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 4 }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setIsEditing(false)}
            >
              Cancel
            </button>
            <button className="btn-primary" type="submit" disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
};

export default FlightLogDetails;
