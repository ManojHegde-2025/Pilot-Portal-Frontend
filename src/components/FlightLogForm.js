import React, { useState, useRef } from 'react';
import { useFlightLogsContext } from '../hooks/UseFlightLogsContext';
import { useAuthContext } from '../hooks/useAuthContext';
import { useToast } from '../context/ToastContext';
import { API_BASE_URL } from '../utils/api';

const FlightLogForm = () => {
  const { dispatch } = useFlightLogsContext();
  const { user } = useAuthContext();
  const { showToast } = useToast();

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
  const isSubmittingRef = useRef(false);

  const openWhatsAppTab = () => {
    const tab = window.open('', '_blank');
    if (tab) {
      tab.opener = null;
    }
    return tab;
  };

  const closeWhatsAppTab = (tab) => {
    if (tab && !tab.closed) {
      tab.close();
    }
  };

  const redirectWhatsAppTab = (tab, message, successToast) => {
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodedMessage}`;

    if (tab && !tab.closed) {
      tab.location.href = whatsappUrl;
      showToast(successToast);
    } else {
      showToast({
        type: 'info',
        title: successToast.title,
        message: 'Saved, but the browser blocked opening WhatsApp. Please allow popups for this site.',
      });
    }
  };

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

    if (isLoading || isSubmittingRef.current) {
      return;
    }

    if (!user) {
      const msg = 'user must be logged in!';
      setError(msg);
      showToast({ type: 'error', title: 'Authentication Required', message: msg });
      return;
    }

    isSubmittingRef.current = true;
    setIsLoading(true);
    setError('');
    const whatsappWindow = openWhatsAppTab();

    if (formType === 'Brief') {
      const briefData = { pilot, flightNumber, description, members };

      try {
        const response = await fetch(`${API_BASE_URL}/api/brief`, {
          method: 'POST',
          body: JSON.stringify(briefData),
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.token}`,
          },
        });
        const json = await response.json();

        if (!response.ok) {
          closeWhatsAppTab(whatsappWindow);
          const msg = json.error || 'Could not submit Pre-Flight Brief.';
          setError(msg);
          setEmptyFields(json.emptyFields || []);
          setIsLoading(false);
          isSubmittingRef.current = false;
          showToast({ type: 'error', title: 'Brief Submission Failed', message: msg });
          return;
        }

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

        setFlightNumber('');
        setMembers('');
        setDescription('');
        setPilot('');
        setError(null);
        setEmptyFields([]);
        setIsLoading(false);
        isSubmittingRef.current = false;

        redirectWhatsAppTab(whatsappWindow, briefWaMessage, {
          type: 'success',
          title: 'Pre-Flight Brief Saved',
          message: 'Opening WhatsApp to share brief...',
        });
      } catch {
        closeWhatsAppTab(whatsappWindow);
        const msg = 'Could not connect to the server.';
        setError(msg);
        setIsLoading(false);
        isSubmittingRef.current = false;
        showToast({ type: 'error', title: 'Network Error', message: msg });
      }
      return;
    }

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
      const response = await fetch(`${API_BASE_URL}/api/flight-logs`, {
        method: 'POST',
        body: JSON.stringify(flightlogs),
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
      });
      const json = await response.json();

      if (!response.ok) {
        closeWhatsAppTab(whatsappWindow);
        const msg = json.error || 'Could not submit Flight Log.';
        setError(msg);
        setEmptyFields(json.emptyFields || []);
        setIsLoading(false);
        isSubmittingRef.current = false;
        showToast({ type: 'error', title: 'Flight Log Failed', message: msg });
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

        const loggedFlightNumber = flightNumber;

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
        isSubmittingRef.current = false;
        dispatch({ type: 'CREATE_FLIGHTLOG', payload: json });

        redirectWhatsAppTab(whatsappWindow, waMessage, {
          type: 'success',
          title: 'Flight Log Saved',
          message: `Sortie #${loggedFlightNumber} logged. Opening WhatsApp...`,
        });
      }
    } catch {
      closeWhatsAppTab(whatsappWindow);
      const msg = 'Could not connect to the server.';
      setError(msg);
      setIsLoading(false);
      isSubmittingRef.current = false;
      showToast({ type: 'error', title: 'Network Error', message: msg });
    }
  };

  return (
    <div className="form-wrapper page-animate">
      <div className="page-intro">
        <span className="eyebrow-caption">
          <span className="eyebrow-dot" aria-hidden="true" />
          Flight Operations
        </span>
        <h2>
          Add a New <span className="heading-accent">Record</span>
        </h2>
        <p>Submit a Pre-Flight Brief or Post-Flight Log to sync records and share on WhatsApp.</p>
      </div>

      <form className="create" onSubmit={handleSubmit}>
        <h3>Add a New Record :</h3>

        <div className="form-group">
          <label>Select Form Type :</label>
          <select
            value={formType}
            onChange={(e) => {
              setFormType(e.target.value);
              setError('');
              setEmptyFields([]);
            }}
            className="form-select"
          >
            <option value="Brief">Pre-Flight Brief</option>
            <option value="Post-Flight">Post-Flight Log (Includes Battery &amp; Wind)</option>
          </select>
        </div>

        {/* Pre-Flight Brief */}
        {formType === 'Brief' && (
          <>
            <div className="form-group">
              <label>Pilot Name :</label>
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
              <label>Flight Number :</label>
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

            <div className="form-group">
              <label>Flight Description :</label>
              <textarea
                className="form-textarea"
                rows={3}
                onChange={(e) => setDescription(e.target.value)}
                value={description}
                style={fieldErrorStyle('description')}
                placeholder="Description..."
              />
            </div>

            <div className="form-group">
              <label>Members Present :</label>
              <textarea
                className="form-textarea"
                rows={2}
                onChange={(e) => setMembers(e.target.value)}
                value={members}
                style={fieldErrorStyle('members')}
                placeholder="Members..."
              />
            </div>
          </>
        )}

        {/* Post-Flight Log */}
        {formType === 'Post-Flight' && (
          <>
            <div className="form-group">
              <label>Aircraft Category :</label>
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
              <label>Flight Number :</label>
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
              <label>Flight Status :</label>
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

            <div className="form-group">
              <label>Pilot Name :</label>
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
              <label>Co-Pilot Name :</label>
              <input
                className="form-input"
                type="text"
                value={coPilot}
                onChange={(e) => setCoPilot(e.target.value)}
                style={fieldErrorStyle('coPilot')}
                placeholder="Enter Co-Pilot name"
              />
            </div>

            <div className="form-group">
              <label>Time (Min &amp; Sec) :</label>
              <div style={{ display: 'flex', gap: '10px' }}>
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
              <label>Battery Number :</label>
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

            <div className="form-row">
              <div className="form-group">
                <label>TakeOff Voltage :</label>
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
                <label>Landing Voltage :</label>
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

            <div className="wind-container">
              <div className="form-group">
                <label>Wind Speed :</label>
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

              <label className="calm-toggle">
                <input type="checkbox" checked={isCalm} onChange={handleCalmToggle} />
                No Wind (Calm)
              </label>

              <div className="form-group">
                <label>Wind Direction :</label>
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

            <div className="form-group">
              <label>Description :</label>
              <textarea
                className="form-textarea"
                rows="3"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="description..."
              />
            </div>
          </>
        )}

        <button
          className="btn-pill-primary"
          type="submit"
          disabled={isLoading}
          style={{ width: '100%', padding: '11px 20px' }}
        >
          {isLoading && <span className="btn-spinner" aria-hidden="true" />}
          <span>
            {isLoading
              ? 'Uploading...'
              : formType === 'Brief'
              ? 'Send Pre-Flight Brief'
              : 'Add Post-Flight Log'}
          </span>
        </button>
        {error && <div className="error" role="alert">{error}</div>}
      </form>
    </div>
  );
};

export default FlightLogForm;
