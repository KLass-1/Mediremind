import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardCard from '../components/DashboardCard';
import ReminderTimeline from '../components/ReminderTimeline';
import StatusBadge from '../components/StatusBadge';
import scheduleService from '../services/scheduleService';
import authService from '../services/authService';

const CaretakerDashboard = () => {
  const user = authService.getUser();
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientSchedules, setPatientSchedules] = useState([]);
  const [patientStats, setPatientStats] = useState(null);
  const [assignEmail, setAssignEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [assignLoading, setAssignLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const res = await scheduleService.getCaretakerPatients();
      setPatients(res.data || []);
    } catch (err) {
      console.error('Fetch patients error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPatient = async (patient) => {
    setSelectedPatient(patient);
    // Save to localStorage for other pages to use
    localStorage.setItem('caretakerSelectedPatient', JSON.stringify({
      _id: patient._id,
      name: patient.name,
      email: patient.email
    }));

    try {
      const [schedRes, statsRes] = await Promise.all([
        scheduleService.getPatientSchedules(patient._id),
        scheduleService.getPatientStats(patient._id),
      ]);
      setPatientSchedules(schedRes.data || []);
      setPatientStats(statsRes.data || null);
    } catch (err) {
      console.error('Fetch patient data error:', err);
    }
  };

  const handleStatusUpdate = async (scheduleId, status) => {
    try {
      await scheduleService.updateStatus(scheduleId, status);
      // Refresh patient data
      if (selectedPatient) {
        handleSelectPatient(selectedPatient);
      }
    } catch (err) {
      console.error('Status update error:', err);
    }
  };

  const handleAssignPatient = async (e) => {
    e.preventDefault();
    setAssignLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await scheduleService.assignPatient(assignEmail);
      setSuccess(res.message || 'Assigned patient successfully');
      setAssignEmail('');
      fetchPatients();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to assign patient');
    } finally {
      setAssignLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center'}}>
        <div style={{display:'flex', flexDirection:'column', alignItems:'center', gap:'12px'}}>
           <svg style={{width:'32px', height:'32px', color:'var(--primary-500)', animation:'spin 1s linear infinite'}} viewBox="0 0 24 24" fill="none">
             <circle style={{opacity:0.25}} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
             <path style={{opacity:0.75}} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
           </svg>
           <span style={{fontSize:'14px', color:'var(--gray-500)'}}>Loading dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8 animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 style={{fontSize:'24px', fontWeight:'700', color:'var(--gray-900)'}}>Caretaker Dashboard</h1>
        <p style={{fontSize:'14px', color:'var(--gray-500)', marginTop:'4px'}}>Welcome, {user?.name}. Monitor your patients&apos; medication adherence.</p>
      </div>

      {/* Overview Cards */}
      <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(240px, 1fr))', gap:'16px', marginBottom:'32px'}}>
        <DashboardCard
          title="Assigned Patients"
          value={patients.length}
          color="primary"
          icon={<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /></svg>}
        />
        <DashboardCard
          title="Selected Patient"
          value={selectedPatient?.name || 'None'}
          subtitle={selectedPatient?.email || 'Select a patient to view'}
          color="accent"
          icon={<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>}
        />
        <DashboardCard
          title="Patient Compliance"
          value={patientStats ? `${patientStats.compliance}%` : 'N/A'}
          subtitle={patientStats ? `${patientStats.taken} taken / ${patientStats.total} total` : 'Select a patient'}
          color={patientStats && patientStats.compliance >= 70 ? 'green' : 'red'}
          icon={<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2m0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
        />
      </div>

      <div className="dashboard-grid">
        {/* Patient List + Assign */}
        <div style={{display:'flex', flexDirection:'column', gap:'24px', maxWidth: '380px'}}>
          {/* Assign Patient Form */}
          <div className="card">
            <h3 style={{fontSize:'18px', fontWeight:'700', color:'var(--gray-900)', marginBottom:'16px'}}>Assign New Patient</h3>
            <form onSubmit={handleAssignPatient} style={{display:'flex', flexDirection:'column', gap:'12px'}}>
              <input
                type="email"
                value={assignEmail}
                onChange={(e) => { setAssignEmail(e.target.value); setError(''); setSuccess(''); }}
                placeholder="Patient's email address"
                required
                className="input-field"
              />
              <button
                type="submit"
                disabled={assignLoading}
                className="btn-primary"
              >
                {assignLoading ? 'Assigning...' : 'Assign Patient'}
              </button>
            </form>
            {error && <p className="mt-2 text-sm text-error">{error}</p>}
            {success && <p className="mt-2 text-sm text-success">{success}</p>}
          </div>

          {/* Patient List */}
          <div className="card">
            <h3 style={{fontSize:'18px', fontWeight:'700', color:'var(--gray-900)', marginBottom:'16px'}}>Your Patients</h3>
            {patients.length === 0 ? (
              <p style={{fontSize:'14px', color:'var(--gray-400)', textAlign:'center', padding:'16px 0'}}>No patients assigned yet</p>
            ) : (
              <div style={{display:'flex', flexDirection:'column', gap:'10px', overflowX: 'auto', padding: '2px'}}>
                {patients.map((patient) => (
                  <button
                    key={patient._id}
                    onClick={() => handleSelectPatient(patient)}
                    style={{
                      width:'100%', display:'flex', alignItems:'center', gap:'12px', padding:'12px', borderRadius:'14px',
                      border:'2px solid', textAlign:'left', transition:'all 0.2s',
                      borderColor: selectedPatient?._id === patient._id ? 'var(--primary-500)' : 'var(--gray-100)',
                      backgroundColor: selectedPatient?._id === patient._id ? 'var(--primary-50)' : 'white',
                      minWidth: '200px'
                    }}
                  >
                    <div style={{
                      width:'42px', height:'42px', borderRadius:'12px', backgroundColor: selectedPatient?._id === patient._id ? 'var(--primary-600)' : 'var(--primary-100)',
                      display:'flex', alignItems:'center', justifyContent:'center', color: selectedPatient?._id === patient._id ? 'white' : 'var(--primary-700)', fontWeight:'700'
                    }}>
                      {patient.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{fontSize:'14px', fontWeight:'700', color:'var(--gray-900)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{patient.name}</p>
                      <p style={{fontSize:'12px', color:'var(--gray-500)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{patient.email}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Patient Details */}
        <div>
          {selectedPatient ? (
            <div style={{display:'flex', flexDirection:'column', gap:'24px'}}>
              {/* Quick Actions */}
              <div className="card" style={{display:'flex', gap:'12px', alignItems:'center', flexWrap: 'wrap'}}>
                <h3 style={{fontSize:'16px', fontWeight:'700', color:'var(--gray-900)', marginRight:'auto', width: '100%', marginBottom: '12px'}}>
                  Manage {selectedPatient.name}&apos;s Meds
                </h3>
                <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
                  <Link to="/manual-schedule" className="btn-primary" style={{padding:'10px 16px', fontSize:'14px', flex: 1}}>
                    <svg style={{width:'18px', height:'18px', display:'inline-block', marginRight:'6px'}} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                    Add Med
                  </Link>
                  <Link to="/upload-prescription" className="btn-secondary" style={{padding:'10px 16px', fontSize:'14px', flex: 1}}>
                    <svg style={{width:'18px', height:'18px', display:'inline-block', marginRight:'6px'}} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                    Upload
                  </Link>
                </div>
              </div>

              {/* Compliance */}
              {patientStats && (
                <div className="card">
                  <h3 style={{fontSize:'18px', fontWeight:'600', color:'var(--gray-900)', marginBottom:'16px'}}>
                    {selectedPatient.name}&apos;s Compliance
                  </h3>
                  <StatusBadge compliance={patientStats.compliance} />
                  <div style={{marginTop:'16px', display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:'16px', textAlign:'center'}}>
                    <div><p style={{fontSize:'18px', fontWeight:'700', color:'var(--gray-900)'}}>{patientStats.total}</p><p style={{fontSize:'12px', color:'var(--gray-400)'}}>Total</p></div>
                    <div><p style={{fontSize:'18px', fontWeight:'700', color:'var(--emerald-600)'}}>{patientStats.taken}</p><p style={{fontSize:'12px', color:'var(--gray-400)'}}>Taken</p></div>
                    <div><p style={{fontSize:'18px', fontWeight:'700', color:'var(--red-500)'}}>{patientStats.missed}</p><p style={{fontSize:'12px', color:'var(--gray-400)'}}>Missed</p></div>
                    <div><p style={{fontSize:'18px', fontWeight:'700', color:'var(--amber-500)'}}>{patientStats.pending}</p><p style={{fontSize:'12px', color:'var(--gray-400)'}}>Pending</p></div>
                  </div>
                </div>
              )}

              {/* Schedules */}
              <div className="card">
                <ReminderTimeline schedules={patientSchedules} onStatusUpdate={handleStatusUpdate} title={`${selectedPatient.name}'s Upcoming Schedule`} />
              </div>
            </div>
          ) : (
            <div className="card" style={{display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'64px'}}>
              <svg style={{width:'64px', height:'64px', color:'var(--gray-200)', marginBottom:'16px'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <p style={{color:'var(--gray-400)', fontSize:'14px'}}>Select a patient from the list to view their medication details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CaretakerDashboard;
