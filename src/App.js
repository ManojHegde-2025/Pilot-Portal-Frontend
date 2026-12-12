import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Home from './pages/Home';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Account from './pages/Account';
import Form from './components/FlightLogForm';
import History from './pages/History';
import ToastContainer from './components/ToastContainer';
import { useAuthContext } from './hooks/useAuthContext';

function App() {
  const { user } = useAuthContext();

  return (
    <div className="app-layout">
      <BrowserRouter>
        <Navbar />
        <main className="pages">
          <Routes>
            {/* If logged in, go to Form. Otherwise, go to Login */}
            <Route path="/" element={user ? <Form /> : <Navigate to="/login" replace />} />
            <Route path="/home" element={user ? <Home /> : <Navigate to="/login" replace />} />
            <Route path="/form" element={user ? <Form /> : <Navigate to="/login" replace />} />
            <Route path="/history" element={user ? <History /> : <Navigate to="/login" replace />} />
            <Route path="/account" element={user ? <Account /> : <Navigate to="/login" replace />} />

            {/* Auth routes */}
            <Route path="/login" element={!user ? <Login /> : <Navigate to="/" replace />} />
            <Route path="/signup" element={!user ? <Signup /> : <Navigate to="/" replace />} />
          </Routes>
        </main>
        <ToastContainer />
      </BrowserRouter>
    </div>
  );
}

export default App;
