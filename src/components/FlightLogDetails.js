import React, { useState } from 'react'
import { useFlightLogsContext } from '../hooks/UseFlightLogsContext'
import { format, formatDistanceToNow } from 'date-fns';
import { useAuthContext } from '../hooks/useAuthContext';

const FlightLogDetails = ({ flightlogs }) => {
    const { dispatch } = useFlightLogsContext();
    const { user } = useAuthContext();

    // 1. State to toggle between reading and editing
    const [isEditing, setIsEditing] = useState(false);

    // 2. State to hold the data while the user types in the edit form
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
        // windUnit:flightlogs.windUnit,
        windDirection: flightlogs.windDirection,
        description: flightlogs.description
    });

    // 3. Handle saving the edited data to the database
    const handleUpdate = async () => {
        if (!user) return;

        const response = await fetch('https://pilot-portal-backend.onrender.com/api/flight-logs/' + flightlogs._id, {
            method: 'PATCH', // PATCH is used for updating existing data
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${user.token}`
            },
            body: JSON.stringify(editForm)
        });

        const json = await response.json();

        if (response.ok) {
            dispatch({ type: 'UPDATE_FLIGHTLOG', payload: json });
            setIsEditing(false); // Close the form and go back to text view
        }
    };

    // 4. Update state when user types in the edit form
    const handleChange = (e) => {
        setEditForm({
            ...editForm,
            [e.target.name]: e.target.value
        });
    };

    // --- RENDER EDIT FORM VIEW ---
    if (isEditing) {
        return (
            // Changed the wrapper to use your 'create' form styling
            <form className='create' onSubmit={(e) => { e.preventDefault(); handleUpdate(); }}>
                <h3>Edit Flight Log</h3>
                
                <label>Pilot Name:
                    <input type="text" name="pilot" value={editForm.pilot} onChange={handleChange} />
                </label>

                <label>Co-Pilot Name:
                    <input type="text" name="coPilot" value={editForm.coPilot} onChange={handleChange} />
                </label>
                
                <p>Time:</p>
                <div className='time-row'>
                    <div className='time-column'>
                        <label>min:
                        <input type="number" name="min" value={editForm.min} onChange={handleChange} />
                        </label>
                    </div>
                    <div className='time-column'>
                        <label>sec:
                        <input type="number" name="sec" value={editForm.sec} onChange={handleChange} />
                        </label>
                    </div>
                </div>

                <label>Battery Number:
                    <input type="text" name="batteryNumber" value={editForm.batteryNumber} onChange={handleChange} />
                </label>

                <label>TakeOff Voltage:
                    <input type="number" name="takeOffVoltage" value={editForm.takeOffVoltage} onChange={handleChange} />
                </label>

                <label>Landing Voltage:
                    <input type="number" name="landingVoltage" value={editForm.landingVoltage} onChange={handleChange} />
                </label>

                <label>Wind:
                    <input type="number" name="wind" value={editForm.wind} onChange={handleChange} />
                </label>

                <label>Wind Direction:
                    <input type="text" name="windDirection" value={editForm.windDirection} onChange={handleChange} />
                </label>

                <label>Description:
                    <textarea name="description" value={editForm.description} onChange={handleChange} />
                </label>

                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                    <button className="btn" type="submit">Save Changes</button>
                    <button type="button" className="btn" onClick={() => setIsEditing(false)} style={{ backgroundColor: 'transparent', border: '1px solid var(--primary)', color: 'var(--primary)' }}>Cancel</button>
                </div>
            </form>
        );
    }

    // --- RENDER STANDARD TEXT VIEW ---
    return (
        <div className='flight-log-details'>
            <h4>Pilot : {flightlogs.pilot}</h4>
            <p><strong>Flight Number: </strong>{flightlogs.flightNumber}</p>
            <p><strong>Flight Status: </strong>{flightlogs.flightStatus}</p>
            <p><strong>Co-Pilot: </strong>{flightlogs.coPilot}</p>
            <p><strong>Time: </strong>{flightlogs.min}min {flightlogs.sec}sec</p>
            <p><strong>Battery Number: </strong>{flightlogs.batteryNumber}</p>
            <p><strong>Takeoff Voltage: </strong>{flightlogs.takeOffVoltage}</p>
            <p><strong>Landing Voltage: </strong>{flightlogs.landingVoltage}</p>
            <p><strong>Wind: </strong>{flightlogs.wind}</p>
            <p><strong>Wind Direction: </strong>{flightlogs.windDirection}</p>
            <p><strong>Description: </strong>{flightlogs.description}</p>

            <div style={{ marginTop: '15px', fontSize: '0.9em', color: '#aaa' }}>
                <p>
                    <strong>Created: </strong> 
                    {format(new Date(flightlogs.createdAt), 'dd/MM/yyyy hh:mm aa ')} 
                    ({formatDistanceToNow(new Date(flightlogs.createdAt), { addSuffix: true })})
                </p>
                
                {/* Only display "Modified" if the updated time is different from the created time */}
                {flightlogs.createdAt !== flightlogs.updatedAt && (
                    <p>
                        <strong>Modified: </strong> 
                        {format(new Date(flightlogs.updatedAt), 'dd/MM/yyyy hh:mm aa ')}
                        ({formatDistanceToNow(new Date(flightlogs.updatedAt), { addSuffix: true })})
                    </p>
                )}
            </div>
            
            {/* Replaced 'delete' icon with 'edit' icon */}
            <span className="material-symbols-outlined" onClick={() => setIsEditing(true)}>edit</span>        
        </div>
    )
}

export default FlightLogDetails