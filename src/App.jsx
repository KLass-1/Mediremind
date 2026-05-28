import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import NotificationManager from './components/NotificationManager';

// Pages
import Home from './Pages/Home';
import Login from './Pages/Login';
import Register from './Pages/Register';
import PatientDashboard from './Pages/PatientDashboard';
import CaretakerDashboard from './Pages/CaretakerDashboard';
import UploadPrescription from './Pages/UploadPrescription';
import ManualSchedule from './Pages/ManualSchedule';
import Profile from './Pages/Profile';

function App() {
  return (
    <div className="app-wrapper">
      <NotificationManager />
      <Navbar />
      <main className="main-content">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Patient Routes */}
          <Route path="/patient-dashboard" element={<PatientDashboard />} />

          {/* Caretaker Routes */}
          <Route path="/caretaker-dashboard" element={<CaretakerDashboard />} />

          {/* Shared Routes */}
          <Route path="/upload-prescription" element={<UploadPrescription />} />
          <Route path="/manual-schedule" element={<ManualSchedule />} />
          <Route path="/profile" element={<Profile />} />

          {/* 404 Fallback */}
          <Route
            path="*"
            element={
              <div className="auth-container" style={{flexDirection: 'column'}}>
                <h1 className="hero-title text-gray-900" style={{marginBottom: 0}}>404</h1>
                <p className="text-gray-500 mt-4 text-center">Page not found</p>
                <a href="/" className="btn-primary mt-8">
                  Go Home
                </a>
              </div>
            }
          />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
