import React, { useState } from 'react';
import { useFlightLogsContext } from '../hooks/UseFlightLogsContext';
import { format, formatDistanceToNow } from 'date-fns';
import { useAuthContext } from '../hooks/useAuthContext';
import { useToast } from '../context/ToastContext';
import { API_BASE_URL } from '../utils/api';
import { EditIcon } from './Icons';
import StatusBadge from './StatusBadge';
import Modal from './Modal';

const FlightLogDetails = ({ flightlogs }) => {
  const { dispatch } = useFlightLogsContext();
  const { user } = useAuthContext();
  const { showToast } = useToast();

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
        `${API_BASE_URL}/api/flight-logs/${flightlogs._id}`,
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
        showToast({
          type: 'success',
          title: 'Flight Log Updated',
          message: `Sortie #${flightlogs.flightNumber} changes saved.`,
        });
      } else {
        const msg = json.error || 'Failed to save changes.';
        setEditError(msg);
        showToast({ type: 'error', title: 'Update Failed', message: msg });
      }
    } catch {
      const msg = 'Could not connect to server.';
      setEditError(msg);
      showToast({ type: 'error', title: 'Network Error', message: msg });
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
      <article className="flight-log-details">
        <div className="log-card-header">
          <div className="log-card-identity">
            <h4>Pilot : {flightlogs.pilot}</h4>
            <span className="flight-num-chip">Flight #{flightlogs.flightNumber}</span>
          </div>

          <div className="log-card-actions">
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
            <span className="telemetry-label">Co-Pilot</span>
            <span className="telemetry-value">{flightlogs.coPilot}</span>
          </div>
          <div className="telemetry-cell">
            <span className="telemetry-label">Time</span>
            <span className="telemetry-value">
              {flightlogs.min}min {flightlogs.sec}sec
            </span>
          </div>
          <div className="telemetry-cell">
            <span className="telemetry-label">Battery Number</span>
            <span className="telemetry-value">{flightlogs.batteryNumber}</span>
          </div>
          <div className="telemetry-cell">
            <span className="telemetry-label">Takeoff Voltage</span>
            <span className="telemetry-value">{flightlogs.takeOffVoltage}</span>
          </div>
          <div className="telemetry-cell">
            <span className="telemetry-label">Landing Voltage</span>
            <span className="telemetry-value">{flightlogs.landingVoltage}</span>
          </div>
          <div className="telemetry-cell">
            <span className="telemetry-label">Wind</span>
            <span className="telemetry-value">{flightlogs.wind}</span>
          </div>
          <div className="telemetry-cell">
            <span className="telemetry-label">Wind Direction</span>
            <span className="telemetry-value">{flightlogs.windDirection}</span>
          </div>
        </div>

        <p className="log-notes">
          <strong>Description: </strong>
          {flightlogs.description}
        </p>

        <div className="log-timestamps">
          <span>
            <strong>Created: </strong>
            {format(new Date(flightlogs.createdAt), 'dd/MM/yyyy hh:mm aa ')} (
            {formatDistanceToNow(new Date(flightlogs.createdAt), { addSuffix: true })})
          </span>

          {flightlogs.createdAt !== flightlogs.updatedAt && (
            <span>
              <strong>Modified: </strong>
              {format(new Date(flightlogs.updatedAt), 'dd/MM/yyyy hh:mm aa ')} (
              {formatDistanceToNow(new Date(flightlogs.updatedAt), { addSuffix: true })})
            </span>
          )}
        </div>
      </article>

      <Modal
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        title="Edit Flight Log"
      >
        <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-grid-2">
            <div className="form-group">
              <label>Pilot Name:</label>
              <input type="text" name="pilot" value={editForm.pilot} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Co-Pilot Name:</label>
              <input type="text" name="coPilot" value={editForm.coPilot} onChange={handleChange} />
            </div>
          </div>

          <div className="time-row">
            <div className="time-column">
              <div className="form-group">
                <label>min:</label>
                <input type="number" name="min" value={editForm.min} onChange={handleChange} />
              </div>
            </div>
            <div className="time-column">
              <div className="form-group">
                <label>sec:</label>
                <input type="number" name="sec" value={editForm.sec} onChange={handleChange} />
              </div>
            </div>
          </div>

          <div className="form-grid-3">
            <div className="form-group">
              <label>Battery Number:</label>
              <input
                type="text"
                name="batteryNumber"
                value={editForm.batteryNumber}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>TakeOff Voltage:</label>
              <input
                type="number"
                step="0.01"
                name="takeOffVoltage"
                value={editForm.takeOffVoltage}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Landing Voltage:</label>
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
              <label>Wind:</label>
              <input type="number" name="wind" value={editForm.wind} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Wind Direction:</label>
              <input
                type="text"
                name="windDirection"
                value={editForm.windDirection}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Description:</label>
            <textarea
              rows={3}
              name="description"
              value={editForm.description}
              onChange={handleChange}
            />
          </div>

          {editError && <div className="error" role="alert">{editError}</div>}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 4 }}>
            <button
              type="button"
              className="btn-pill-ghost"
              onClick={() => setIsEditing(false)}
            >
              Cancel
            </button>
            <button className="btn-pill-primary" type="submit" disabled={isSaving}>
              {isSaving && <span className="btn-spinner" aria-hidden="true" />}
              <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
};

export default FlightLogDetails;
