import React, { useState } from 'react';
import { useFlightLogsContext } from '../hooks/UseFlightLogsContext';
import { useAuthContext } from '../hooks/useAuthContext';

const FlightLogForm = () => {
  const { dispatch } = useFlightLogsContext();
  const { user } = useAuthContext();

  // --- Configuration Lists ---
  const pilotList = [
    'Pradeep',
    'Shravan',
    'Vivek',
    'Ashik',
    'Joel',
    'Chinmay',
    'Shreyas',
    'Gagan',
    'Shainil',
    'Samruddha',
  ];
  const flightStatusList = [
    'Safe flight \u2705',
    'Flight with damage(reparable) \u274E',
    'Safe landing but Prop broke \u2714\uFE0F',
    'fuselage or wing with prop broke \uD83D\uDEAB',
    'avionics damage \u203C\uFE0F',
    'Crash \u274C',
  ];
  const batteryList = [
    'AC-B-01',
    'AC-B-02',
    'AC-B-03',
    'AC-B-04',
    'AC-B-05',
    'AC-B-06',
    'AC-B-07',
    'AC-B-08',
    'AC-B-09',
    'AC-B-10',
    'AC-B-11',
    'AC-B-12',
  ];
  const windDirectionList = [
    'North to South (N \u2192 S)',
    'South to North (S \u2192 N)',
    'East to West (E \u2192 W)',
    'West to East (W \u2192 E)',
    'North East to South West (NE \u2192 SW)',
    'South West to North East (SW \u2192 NE)',
    'North West to South East (NW \u2192 SE)',
    'South East to North West (SE \u2192 NW)',
  ];
  const windUnitList = ['m/s', 'km/h'];

  // --- State Management ---
  const [formType, setFormType] = useState('Brief');
  const [members, setMembers] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [aircraftCategory, setAircraftCategory] = useState('Fixed-Wing');
  const [pilot, setPilot] = useState('');
  const [flightNumber, setFlightNumber] = useState('');
  const [flightStatus, setFlightStatus] = useState('Safe flight \u2705');
  const [coPilot, setCoPilot] = useState('');
  const [min, setMin] = useState('');
  const [sec, setSec] = useState('');
  const [batteryNumber, setBatteryNumber] = useState('');
  const [takeOffVoltage, setTakeOffVoltage] = useState('');
  const [landingVoltage, setLandingVoltage] = useState('');

  // Wind States
  const [windValue, setWindValue] = useState('');
  const [windUnit, setWindUnit] = useState('m/s');
  const [isCalm, setIsCalm] = useState(false);
  const [windDirection, setWindDirection] = useState('');

  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [emptyFields, setEmptyFields] = useState([]);

  const fieldErrorStyle = (fieldName) =>
    emptyFields.includes(fieldName) ? { borderColor: 'var(--status-danger)' } : undefined;

  const handleCalmToggle = (e) => {
    const checked = e.target.checked;
    setIsCalm(checked);
    if (checked) {
      setWindValue(0);
      setWindDirection('None (Calm)');
    } else {
      setWindValue('');
      setWindDirection('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      setError('user must be logged in!');
      return;
    }

    if (formType === 'Brief') {
      setIsLoading(true);
      setError('');
      const briefData = { pilot, flightNumber, description, members };

      try {
        const response = await fetch('https://pilot-portal-backend.onrender.com/api/brief', {
          method: 'POST',
          body: JSON.stringify(briefData),
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.token}`,
          },
        });
        const json = await response.json();

        if (!response.ok) {
          setError(json.error);
          setEmptyFields(json.emptyFields || []);
          setIsLoading(false);
          return;
        }

        // Reset fields
        setFlightNumber('');
        setMembers('');
        setDescription('');
        setPilot('');
        setError(null);
        setEmptyFields([]);
        setIsLoading(false);

        const dateString = new Date().toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        });

        const briefWaMessage =
          `*${dateString} Brief*\n` +
          `*Pre flight description.*\n` +
          `*Pilot :* ${pilot}\n` +
          `*Check the wind direction*\n` +
          `*Check the controls of the plane*\n` +
          `*Flight ${flightNumber}:* ${description}\n` +
          `*Members:* ${members}`;

        const encodedMessage = encodeURIComponent(briefWaMessage);
        window.location.href = `https://api.whatsapp.com/send?text=${encodedMessage}`;
      } catch {
        setError('Could not connect to the server.');
        setIsLoading(false);
      }
      return;
    }

    setIsLoading(true);
    setError('');

    const flightlogs = {
      aircraftCategory,
      pilot,
      flightNumber,
      flightStatus,
      coPilot,
      min,
      sec,
      batteryNumber,
      takeOffVoltage,
      landingVoltage,
      wind: Number(windValue),
      windUnit,
      windDirection: isCalm ? 'None (Calm)' : windDirection,
      description,
    };

    try {
      const response = await fetch('https://pilot-portal-backend.onrender.com/api/flight-logs', {
        method: 'POST',
        body: JSON.stringify(flightlogs),
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
      });
      const json = await response.json();

      if (!response.ok) {
        setError(json.error);
        setEmptyFields(json.emptyFields || []);
        setIsLoading(false);
      } else {
        const waMessage =
          `*Flight Number:* ${flightNumber}\n` +
          `*Flight Status:* ${flightStatus}\n` +
          `*Pilot:* ${pilot}\n` +
          `*Co-Pilot:* ${coPilot || 'N/A'}\n` +
          `*Flight Duration:* ${min}m ${sec}s\n` +
          `*Battery Number:* ${batteryNumber}\n` +
          `*Takeoff Voltage:* ${takeOffVoltage}V\n` +
          `*Landing Voltage:* ${landingVoltage}V\n` +
          `*Wind:* ${isCalm ? '0 (Calm)' : `${windValue} ${windUnit}`}\n` +
          `*Wind Direction:* ${isCalm ? 'N/A' : windDirection}\n` +
          `*Description:* ${description || 'No additional notes'}`;

        const encodedMessage = encodeURIComponent(waMessage);
        window.location.href = `https://api.whatsapp.com/send?text=${encodedMessage}`;

        setError(null);
        setAircraftCategory('Fixed-Wing');
        setPilot('');
        setFlightNumber('');
        setFlightStatus('Safe flight \u2705');
        setCoPilot('');
        setMin('');
        setSec('');
        setBatteryNumber('');
        setTakeOffVoltage('');
        setLandingVoltage('');
        setWindValue('');
        setWindUnit('m/s');
        setIsCalm(false);
        setWindDirection('');
        setDescription('');
        setEmptyFields([]);
        setIsLoading(false);
        dispatch({ type: 'CREATE_FLIGHTLOG', payload: json });
      }
    } catch {
      setError('Could not connect to the server.');
      setIsLoading(false);
    }
  };

  return (
    <div className="form-container">
      <div className="dash-context-bar">
        <div>
          <h2 className="dash-context-title">Flight Record Entry</h2>
          <p className="dash-context-sub">
            Submit a Pre-Flight Brief or log Post-Flight telemetry and share via WhatsApp.
          </p>
        </div>

        <div className="segmented-tabs" role="tablist" aria-label="Form Mode">
          <button
            type="button"
            role="tab"
            aria-selected={formType === 'Brief'}
            className={`segmented-tab ${formType === 'Brief' ? 'active' : ''}`}
            onClick={() => {
              setFormType('Brief');
              setError('');
              setEmptyFields([]);
            }}
          >
            Pre-Flight Brief
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={formType === 'Post-Flight'}
            className={`segmented-tab ${formType === 'Post-Flight' ? 'active' : ''}`}
            onClick={() => {
              setFormType('Post-Flight');
              setError('');
              setEmptyFields([]);
            }}
          >
            Post-Flight Log
          </button>
        </div>
      </div>

      <form className="form-panel" onSubmit={handleSubmit}>
        {formType === 'Brief' && (
          <>
            <section className="form-section">
              <h3 className="form-section-title">Flight and Crew</h3>
              <div className="form-grid-2">
                <div className="form-group">
                  <label>Pilot Name</label>
                  <select
                    className="form-select"
                    value={pilot}
                    onChange={(e) => setPilot(e.target.value)}
                    style={fieldErrorStyle('pilot')}
                    required
                  >
                    <option value="" disabled>
                      Select a Pilot
                    </option>
                    {pilotList.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Flight Number</label>
                  <input
                    className="form-input"
                    type="number"
                    onChange={(e) => setFlightNumber(e.target.value)}
                    value={flightNumber}
                    style={fieldErrorStyle('flightNumber')}
                    placeholder="Ex: 42"
                    required
                  />
                </div>
              </div>
            </section>

            <section className="form-section">
              <h3 className="form-section-title">Briefing &amp; Additional Notes</h3>
              <div className="form-group">
                <label>Flight Description</label>
                <textarea
                  className="form-textarea"
                  rows={3}
                  onChange={(e) => setDescription(e.target.value)}
                  value={description}
                  style={fieldErrorStyle('description')}
                  placeholder="Pre-flight test plan and objectives..."
                />
              </div>

              <div className="form-group">
                <label>Members Present</label>
                <textarea
                  className="form-textarea"
                  rows={2}
                  onChange={(e) => setMembers(e.target.value)}
                  value={members}
                  style={fieldErrorStyle('members')}
                  placeholder="List crew and observers present..."
                />
              </div>
            </section>
          </>
        )}

        {formType === 'Post-Flight' && (
          <>
            <section className="form-section">
              <h3 className="form-section-title">Aircraft and Crew</h3>
              <div className="form-grid-3">
                <div className="form-group">
                  <label>Aircraft Category</label>
                  <select
                    className="form-select"
                    value={aircraftCategory}
                    onChange={(e) => setAircraftCategory(e.target.value)}
                  >
                    <option value="Fixed-Wing">Fixed-Wing (Plane)</option>
                    <option value="Multirotor">Multirotor (Drone)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Pilot Name</label>
                  <select
                    className="form-select"
                    value={pilot}
                    onChange={(e) => setPilot(e.target.value)}
                    style={fieldErrorStyle('pilot')}
                    required
                  >
                    <option value="" disabled>
                      Select a Pilot
                    </option>
                    {pilotList.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Co-Pilot Name</label>
                  <input
                    className="form-input"
                    type="text"
                    value={coPilot}
                    onChange={(e) => setCoPilot(e.target.value)}
                    style={fieldErrorStyle('coPilot')}
                    placeholder="Enter Co-Pilot name"
                  />
                </div>
              </div>
            </section>

            <section className="form-section">
              <h3 className="form-section-title">Flight Information</h3>
              <div className="form-grid-2">
                <div className="form-group">
                  <label>Flight Number</label>
                  <input
                    className="form-input"
                    type="number"
                    value={flightNumber}
                    onChange={(e) => setFlightNumber(e.target.value)}
                    style={fieldErrorStyle('flightNumber')}
                    placeholder="Ex: 42"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Flight Status</label>
                  <select
                    className="form-select"
                    value={flightStatus}
                    onChange={(e) => setFlightStatus(e.target.value)}
                  >
                    {flightStatusList.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            <section className="form-section">
              <h3 className="form-section-title">Timing and Battery</h3>
              <div className="form-grid-2">
                <div className="form-group">
                  <label>Flight Duration (Min &amp; Sec)</label>
                  <div className="form-row">
                    <input
                      className="form-input"
                      type="number"
                      value={min}
                      onChange={(e) => setMin(e.target.value)}
                      style={fieldErrorStyle('min')}
                      placeholder="Min"
                      required
                    />
                    <input
                      className="form-input"
                      type="number"
                      value={sec}
                      onChange={(e) => setSec(e.target.value)}
                      style={fieldErrorStyle('sec')}
                      placeholder="Sec"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Battery Number</label>
                  <select
                    className="form-select"
                    value={batteryNumber}
                    onChange={(e) => setBatteryNumber(e.target.value)}
                    style={fieldErrorStyle('batteryNumber')}
                    required
                  >
                    <option value="" disabled>
                      Select Battery
                    </option>
                    {batteryList.map((id) => (
                      <option key={id} value={id}>
                        {id}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label>TakeOff Voltage</label>
                  <input
                    className="form-input"
                    type="number"
                    step="0.01"
                    value={takeOffVoltage}
                    onChange={(e) => setTakeOffVoltage(e.target.value)}
                    style={fieldErrorStyle('takeOffVoltage')}
                    placeholder="e.g. 12.6"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Landing Voltage</label>
                  <input
                    className="form-input"
                    type="number"
                    step="0.01"
                    value={landingVoltage}
                    onChange={(e) => setLandingVoltage(e.target.value)}
                    style={fieldErrorStyle('landingVoltage')}
                    placeholder="e.g. 11.1"
                    required
                  />
                </div>
              </div>
            </section>

            <section className="form-section">
              <h3 className="form-section-title">Wind Telemetry</h3>
              <div className="form-grid-2">
                <div className="form-group">
                  <label>Wind Speed</label>
                  <div className="wind-speed-input-group">
                    <input
                      className="form-input"
                      type="number"
                      value={windValue}
                      onChange={(e) => setWindValue(e.target.value)}
                      disabled={isCalm}
                      style={fieldErrorStyle('wind')}
                      placeholder="Value"
                    />
                    <select
                      className="form-select"
                      value={windUnit}
                      onChange={(e) => setWindUnit(e.target.value)}
                      disabled={isCalm}
                    >
                      {windUnitList.map((unit) => (
                        <option key={unit} value={unit}>
                          {unit}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Wind Direction</label>
                  <select
                    className="form-select"
                    value={windDirection}
                    onChange={(e) => setWindDirection(e.target.value)}
                    disabled={isCalm}
                    style={fieldErrorStyle('windDirection')}
                    required={!isCalm}
                  >
                    <option value="" disabled>
                      Select Direction
                    </option>
                    {isCalm ? (
                      <option value="None (Calm)">None (Calm)</option>
                    ) : (
                      windDirectionList.map((dir) => (
                        <option key={dir} value={dir}>
                          {dir}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              <label className="calm-toggle">
                <input type="checkbox" checked={isCalm} onChange={handleCalmToggle} />
                <span>No Wind (Calm)</span>
              </label>
            </section>

            <section className="form-section">
              <h3 className="form-section-title">Additional Notes</h3>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  className="form-textarea"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Flight observations, trim notes, or maintenance remarks..."
                />
              </div>
            </section>
          </>
        )}

        {error && <div className="error">{error}</div>}

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn-primary" type="submit" disabled={isLoading} style={{ padding: '10px 20px' }}>
            {isLoading
              ? 'Uploading...'
              : formType === 'Brief'
              ? 'Send Pre-Flight Brief'
              : 'Add Post-Flight Log'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default FlightLogForm;
