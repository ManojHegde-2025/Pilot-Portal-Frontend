import React, { useState } from 'react';
import { useFlightLogsContext } from '../hooks/UseFlightLogsContext';
import { useAuthContext } from '../hooks/useAuthContext';


const FlightLogForm = () => {
    const { dispatch } = useFlightLogsContext();
    const { user } = useAuthContext();
    
    // --- Configuration Lists ---
    const pilotList = ["Pradeep", "Shravan", "Vivek", "Ashik", "Joel", "Chinmay", "Shreyas", "Gagan", "Shainil", "Samruddha"];
    const flightStatusList = [
        'Safe flight \u2705',                            // ✅
        'Flight with damage(reparable) \u274E',          // ❎
        'Safe landing but Prop broke \u2714\uFE0F',      // ✔️
        'fuselage or wing with prop broke \uD83D\uDEAB', // 🚫
        'avionics damage \u203C\uFE0F',                  // ‼️
        'Crash \u274C'                                   // ❌
];

    const batteryList = ["AC-B-01","AC-B-02","AC-B-03","AC-B-04","AC-B-05","AC-B-06","AC-B-07","AC-B-08","AC-B-09","AC-B-10","AC-B-11","AC-B-12", ];
    const windDirectionList = [
        "North to South (N → S)", "South to North (S → N)", 
        "East to West (E → W)", "West to East (W → E)",
        "North East to South West (NE → SW)", "South West to North East (SW → NE)",
        "North West to South East (NW → SE)", "South East to North West (SE → NW)"
    ];
    const windUnitList = ["m/s", "km/h"];

    // --- State Management ---
    // const [flightNumber, setFlightNumber] = useState('');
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

    // --- Logic for "No Wind" Checkbox ---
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

    const handleSubmit = async(e) =>{
        e.preventDefault();

        if(!user){
            setError('user must be logged in!')
            return
        }
        if (formType === 'Brief') {
        const briefData = { pilot, flightNumber, description, members };

        const response = await fetch('https://pilot-portal-backend.onrender.com/api/brief', {
        // const response = await fetch('/api/brief', {
            method: 'POST',
            body: JSON.stringify(briefData),
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${user.token}`
            }
        });
        const json = await response.json();

        if (!response.ok) {
            setError(json.error);
        }
        if (response.ok) {
                // Reset fields
                setFlightNumber('');
                setMembers('');
                setDescription('');
                setPilot('');
                setError(null);

                // --- WHATSAPP GENERATOR FOR BRIEF ---
                const dateString = new Date().toLocaleDateString('en-GB', { 
                    day: 'numeric', month: 'long', year: 'numeric' 
                });
                
                const briefWaMessage = `*${dateString} Brief*\n` +
                    `*Pre flight description.*\n`+
                    `*Pilot :* ${pilot}\n`+
                    `*Check the wind direction*\n`+
                    `*Check the controls of the plane*\n`+
                    `*Flight ${flightNumber}:* ${description}\n`+
                    `*Members:* ${members}`;

                const encodedMessage = encodeURIComponent(briefWaMessage);
                window.location.href = `https://api.whatsapp.com/send?text=${encodedMessage}`;
            }
            return; // Stop the function here so it doesn't run the Post-Flight code
        }

        setIsLoading(true); // 1. Start loading at the beginning
        setError('');       // Clear any old errors
        
        // PAYLOAD: Note that 'wind' is now sent as a Number for your new schema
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
            wind: Number(windValue), // Sent as a Number
            windUnit,               // Sent separately so you don't lose the unit
            windDirection: isCalm ? "None (Calm)" : windDirection, 
            description
        };
    try{
        const response = await fetch('https://pilot-portal-backend.onrender.com/api/flight-logs', {
        // const response = await fetch('/api/flight-logs', {
            method: 'POST',
            body: JSON.stringify(flightlogs),
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${user.token}`
            }
        });
        const json = await response.json();

        if (!response.ok) {
            setError(json.error);
            setEmptyFields(json.emptyFields || []);
            setIsLoading(false); // 2. Stop loading if there's an error
        }
        else {
        // --- WHATSAPP MESSAGE FORMAT ---
            const waMessage = //`\u2708\uFE0F *New Flight Log Report*\n\n` +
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

            // Use the full API URL for better emoji support
            const encodedMessage = encodeURIComponent(waMessage);
            // window.open(`https://api.whatsapp.com/send?text=${encodedMessage}`, '_blank'); // pop up gets blocked
            window.location.href = `https://api.whatsapp.com/send?text=${encodedMessage}`;

            // --- RESET FORM ---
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
            setIsLoading(false); // 3. Stop loading on success
            dispatch({type: 'CREATE_FLIGHTLOG', payload: json});
        }
    }catch (err) {
        setError("Could not connect to the server.");
        setIsLoading(false); // 4. Stop loading if the network fails
    }
    }

  return (
    <form className='create' onSubmit={handleSubmit}>
        {/* <h3>Add a New Flight Log</h3> */}

        <h3>Add a New Record :</h3>

        {/* THE TOGGLE DROPDOWN */}
        <label>Select Form Type :</label>
        <select 
            value={formType}
            onChange={(e) => setFormType(e.target.value)}
            className='form-select'
        >
            <option value="Brief">Pre-Flight Brief</option>
            <option value="Post-Flight">Post-Flight Log (Includes Battery & Wind)</option>
        </select>

        {/* brief form */}
        {formType === 'Brief' && (
        <>
            <label>Pilot Name :</label>
            <select className="form-select" value={pilot} onChange={(e) => setPilot(e.target.value)} required>
                <option value="" disabled>Select a Pilot</option>
                {pilotList.map((name) => (<option key={name} value={name}>{name}</option>))}
            </select>

            <label>Flight Number :</label>
            <input className="form-input" type="number" onChange={(e) => setFlightNumber(e.target.value)} value={flightNumber} placeholder="Ex: 42" required/>

            <label>Flight Description :</label>
            <textarea className="form-textarea" onChange={(e) => setDescription(e.target.value)} value={description} placeholder='Description...' />

            <label>Members Present :</label>
            <textarea className="form-textarea" onChange={(e) => setMembers(e.target.value)} value={members} placeholder='Members...'/>
        </>
    )}

        {/* Post flight log */}
        {formType === 'Post-Flight' && (
        <>
        
        <div className="form-group">
            <label>Aircraft Category :</label>
            <select className="form-select" value={aircraftCategory} onChange={(e) => setAircraftCategory(e.target.value)}>
                <option value="Fixed-Wing">Fixed-Wing (Plane)</option>
                <option value="Multirotor">Multirotor (Drone)</option>
            </select>
        </div>

        <div className="form-group">
            <label>Flight Number :</label>
            <input className="form-input" type="number" value={flightNumber} onChange={(e) => setFlightNumber(e.target.value)} placeholder="Ex: 42" required />
        </div>

        <div className="form-group">
            <label>Flight Status :</label>
            <select className="form-select" value={flightStatus} onChange={(e) => setFlightStatus(e.target.value)}>
                {flightStatusList.map((status) => (<option key={status} value={status}>{status}</option>))}
            </select>
        </div>

        <div className="form-group">
            <label>Pilot Name :</label>
            <select className="form-select" value={pilot} onChange={(e) => setPilot(e.target.value)} required>
                <option value="" disabled>Select a Pilot</option>
                {pilotList.map((name) => (<option key={name} value={name}>{name}</option>))}
            </select>
        </div>

        <div className="form-group">
            <label>Co-Pilot Name :</label>
            <input className="form-input" type="text" value={coPilot} onChange={(e) => setCoPilot(e.target.value)} placeholder="Enter Co-Pilot name" />
        </div>
        
        <div className="form-group">
            <label>Time (Min & Sec) :</label>
            <div style={{ display: 'flex', gap: '10px' }}>
                <input className="form-input" type="number" value={min} onChange={(e) => setMin(e.target.value)} placeholder='Min' required />
                <input className="form-input" type="number" value={sec} onChange={(e) => setSec(e.target.value)} placeholder='Sec' required />
            </div>
        </div>

        <div className="form-group">
            <label>Battery Number :</label>
            <select className="form-select" value={batteryNumber} onChange={(e) => setBatteryNumber(e.target.value)} required>
                <option value="" disabled>Select Battery</option>
                {batteryList.map((id) => (<option key={id} value={id}>{id}</option>))}
            </select>
        </div>

        {/* Replace your current Voltage and Wind sections with this updated JSX */}

        {/* Voltage Row: Stacks on mobile via CSS */}
        <div className="form-row">
            <div className="form-group">
                <label>TakeOff Voltage :</label>
                <input className="form-input" type="number" step="0.01" value={takeOffVoltage} onChange={(e) => setTakeOffVoltage(e.target.value)} placeholder='e.g. 12.6' required />
            </div>
            <div className="form-group">
                <label>Landing Voltage :</label>
                <input className="form-input" type="number" step="0.01" value={landingVoltage} onChange={(e) => setLandingVoltage(e.target.value)} placeholder='e.g. 11.1' required />
            </div>
        </div>

        {/* Wind Container: Redesigned for Vertical Stacking */}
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
                        placeholder="Value" 
                    />
                    <select 
                        className="form-select" 
                        value={windUnit} 
                        onChange={(e) => setWindUnit(e.target.value)} 
                        disabled={isCalm}
                    >
                        {windUnitList.map(unit => <option key={unit} value={unit}>{unit}</option>)}
                    </select>
                </div>
            </div>

            {/* Calm Toggle: Positioned between Speed and Direction */}
            <label className="calm-toggle">
                <input type="checkbox" checked={isCalm} onChange={handleCalmToggle} /> 
                No Wind (Calm)
            </label>

            <div className="form-group" style={{ marginBottom: '0px' }}>
                <label>Wind Direction :</label>
                <select 
                    className="form-select" 
                    value={windDirection} 
                    onChange={(e) => setWindDirection(e.target.value)} 
                    disabled={isCalm} 
                    required={!isCalm}
                >
                    <option value="" disabled>Select Direction</option>
                    {isCalm ? (
                        <option value="None (Calm)">None (Calm)</option>
                    ) : (
                        windDirectionList.map((dir) => (<option key={dir} value={dir}>{dir}</option>))
                    )}
                </select>
            </div>
        </div>

        <div className="form-group">
            <label>Description :</label>
            <textarea className="form-textarea" rows="3" value={description} onChange={(e) => setDescription(e.target.value)} placeholder='description...' />
        </div>
 
        </>
    )}

        
        <button className="btn" type="submit" disabled={isLoading}>
            {isLoading ? 'Uploading...' : (formType === 'Brief' ? 'Send Pre-Flight Brief' : 'Add Post-Flight Log')}
        </button>
        {error && <div className='error'>{error}</div>}
    </form>
);
}

export default FlightLogForm;
