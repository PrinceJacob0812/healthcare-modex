import React, { useState } from 'react';
import './App.css';

function App() {
  const [view, setView] = useState('login'); 
  const [user, setUser] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [myAppointments, setMyAppointments] = useState([]);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  // --- HELPERS ---
  const fetchDoctors = async () => {
    try {
      // UPDATED: Points to Render Backend
      const response = await fetch('https://healthcare-modex.onrender.com/doctors');
      const data = await response.json();
      if (response.ok) setDoctors(data);
    } catch (err) { console.error('Error fetching doctors'); }
  };

  const fetchMyAppointments = async (userId) => {
    try {
      // UPDATED: Points to Render Backend
      const response = await fetch(`https://healthcare-modex.onrender.com/my-appointments/${userId}`);
      const data = await response.json();
      if (response.ok) setMyAppointments(data);
    } catch (err) { console.error('Error fetching appointments'); }
  };

  // --- ACTIONS ---
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      // UPDATED: Points to Render Backend
      const response = await fetch('https://healthcare-modex.onrender.com/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      if (response.ok) {
        setUser(data.user);
        setView('dashboard');
        fetchDoctors(); 
        fetchMyAppointments(data.user.id);
      } else { alert('Login Failed: ' + data.message); }
    } catch (err) { alert('Network Error'); }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      // UPDATED: Points to Render Backend
      const response = await fetch('https://healthcare-modex.onrender.com/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role: 'patient' })
      });
      if (response.ok) {
        alert('Registration Successful! Please Login.');
        setView('login');
      } else { alert('Registration Failed'); }
    } catch (err) { alert('Network Error'); }
  };

  const bookAppointment = async (doctorId) => {
    try {
      // UPDATED: Points to Render Backend
      const response = await fetch('https://healthcare-modex.onrender.com/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient_id: user.id,
          doctor_id: doctorId,
          date: '2025-12-25 10:00:00'
        })
      });
      if (response.ok) {
        alert('✅ Appointment Booked Successfully!');
        fetchMyAppointments(user.id);
      }
    } catch (err) { alert('Network Error'); }
  };

  return (
    <div className="container">
      <header className="header">
        <h1>🏥 Healthcare Modex</h1>
        <p className="subtitle">Book your doctor appointments online</p>
      </header>

      {/* LOGIN VIEW */}
      {view === 'login' && (
        <div className="auth-card">
          <h2>Welcome Back</h2>
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <input type="email" placeholder="Email Address" required onChange={e => setEmail(e.target.value)} />
            </div>
            <div className="form-group">
              <input type="password" placeholder="Password" required onChange={e => setPassword(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary">Login</button>
          </form>
          <p>
            New User? <button className="link-btn" onClick={() => setView('register')}>Create Account</button>
          </p>
        </div>
      )}

      {/* REGISTER VIEW */}
      {view === 'register' && (
        <div className="auth-card">
          <h2>Create Account</h2>
          <form onSubmit={handleRegister}>
            <div className="form-group">
              <input type="text" placeholder="Full Name" required onChange={e => setName(e.target.value)} />
            </div>
            <div className="form-group">
              <input type="email" placeholder="Email Address" required onChange={e => setEmail(e.target.value)} />
            </div>
            <div className="form-group">
              <input type="password" placeholder="Password" required onChange={e => setPassword(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary">Sign Up</button>
          </form>
          <p>
            <button className="link-btn" onClick={() => setView('login')}>Back to Login</button>
          </p>
        </div>
      )}

      {/* DASHBOARD VIEW */}
      {view === 'dashboard' && user && (
        <div className="dashboard">
          <h2>Hello, {user.name} 👋</h2>
          
          <h3>Available Doctors</h3>
          <div className="doctor-grid">
            {doctors.length === 0 ? <p>No doctors available.</p> : doctors.map(doc => (
              <div key={doc.doctor_id} className="doctor-card">
                <div className="doctor-info">
                  <h3>Dr. {doc.name}</h3>
                  <p>{doc.specialization}</p>
                </div>
                <button className="btn btn-success" onClick={() => bookAppointment(doc.doctor_id)}>
                  Book Now
                </button>
              </div>
            ))}
          </div>

          <div className="history-section">
            <h3>My Appointments</h3>
            {myAppointments.length === 0 ? <p>No bookings yet.</p> : (
              <ul className="history-list">
                {myAppointments.map(appt => (
                  <li key={appt.id} className="history-item">
                    <div>
                      <strong>Dr. {appt.doctor_name}</strong>
                      <span style={{color:'#777'}}> — {appt.specialization}</span><br/>
                      <small>{new Date(appt.appointment_date).toLocaleDateString()}</small>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <button className="btn btn-danger" onClick={() => setView('login')}>Logout</button>
        </div>
      )}
    </div>
  );
}

export default App;