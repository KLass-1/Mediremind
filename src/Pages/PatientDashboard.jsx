import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardCard from '../components/DashboardCard';
import ReminderTimeline from '../components/ReminderTimeline';
import StatusBadge from '../components/StatusBadge';
import scheduleService from '../services/scheduleService';
import medicineService from '../services/medicineService';
import authService from '../services/authService';
import { formatTime12h } from '../utils/formatTime';

const PatientDashboard = () => {
  const user = authService.getUser();
  const [todaySchedules, setTodaySchedules] = useState([]);
  const [upcomingSchedules, setUpcomingSchedules] = useState([]);
  const [missedSchedules, setMissedSchedules] = useState([]);
  const [stats, setStats] = useState({ total: 0, taken: 0, missed: 0, pending: 0, compliance: 100 });
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('today');

  const fetchData = async () => {
    try {
      const [todayRes, upcomingRes, missedRes, statsRes, medsRes] = await Promise.all([
        scheduleService.getTodaySchedules(),
        scheduleService.getUpcomingSchedules(),
        scheduleService.getMissedSchedules(),
        scheduleService.getComplianceStats(),
        medicineService.getMedicines(),
      ]);
      setTodaySchedules(todayRes.data || []);
      setUpcomingSchedules(upcomingRes.data || []);
      setMissedSchedules(missedRes.data || []);
      setStats(statsRes.data || stats);
      setMedicines(medsRes.data || []);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStatusUpdate = async (scheduleId, status) => {
    try {
      await scheduleService.updateStatus(scheduleId, status);
      fetchData();
    } catch (err) {
      console.error('Status update error:', err);
    }
  };

  const activeMedicines = medicines.filter((m) => m.isCurrentlyActive || m.isActive);
  const nextPending = todaySchedules.find((s) => s.status === 'pending');

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <svg style={{ width: '32px', height: '32px', color: 'var(--primary-500)', animation: 'spin 1s linear infinite' }} viewBox="0 0 24 24" fill="none">
            <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <span style={{ fontSize: '14px', color: 'var(--gray-500)' }}>Loading dashboard...</span>
          <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8 animate-fade-in">
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--gray-900)' }}>
            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {user?.name?.split(' ')[0]}
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--gray-500)', marginTop: '4px' }}>Here&apos;s your medication overview for today</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <Link to="/manual-schedule" className="btn-primary" style={{ display: 'flex', alignItems: 'center' }}>
            <svg style={{ width: '16px', height: '16px', marginRight: '6px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Medicine
          </Link>
          <Link to="/upload-prescription" className="btn-secondary">
            Upload Prescription
          </Link>
        </div>
      </div>

      {/* Overview Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px', marginBottom: '32px' }}>
        <DashboardCard
          title="Active Medicines"
          value={activeMedicines.length}
          subtitle="Currently tracked"
          color="primary"
          icon={<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>}
        />
        <DashboardCard
          title="Next Reminder"
          value={nextPending ? formatTime12h(nextPending.scheduledTime) : 'None'}
          subtitle={nextPending ? nextPending.medicineName : 'All done for now'}
          color="accent"
          icon={<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        />
        <DashboardCard
          title="Taken Today"
          value={todaySchedules.filter((s) => s.status === 'taken').length}
          subtitle={`of ${todaySchedules.length} doses`}
          color="green"
          icon={<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>}
        />
        <DashboardCard
          title="Missed"
          value={missedSchedules.length}
          subtitle="Total missed doses"
          color="red"
          icon={<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        />
      </div>

      <div className="dashboard-grid">
        {/* Compliance Card */}
        <div className="card" style={{ maxWidth: '380px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--gray-900)', marginBottom: '16px' }}>Compliance Status</h3>
          <StatusBadge compliance={stats.compliance} />
          <div style={{ marginTop: '24px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', textAlign: 'center' }}>
            <div>
              <p style={{ fontSize: '20px', fontWeight: '800', color: 'var(--emerald-600)' }}>{stats.taken}</p>
              <p style={{ fontSize: '12px', fontWeight: '600', color: 'var(--gray-500)' }}>Taken</p>
            </div>
            <div>
              <p style={{ fontSize: '20px', fontWeight: '800', color: 'var(--red-500)' }}>{stats.missed}</p>
              <p style={{ fontSize: '12px', fontWeight: '600', color: 'var(--gray-500)' }}>Missed</p>
            </div>
            <div>
              <p style={{ fontSize: '20px', fontWeight: '800', color: 'var(--amber-500)' }}>{stats.pending}</p>
              <p style={{ fontSize: '12px', fontWeight: '600', color: 'var(--gray-500)' }}>Pending</p>
            </div>
          </div>
        </div>

        {/* Schedule Tabs */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ 
            display: 'flex', gap: '4px', marginBottom: '16px', borderBottom: '1px solid var(--gray-100)', 
            overflowX: 'auto', WebkitOverflowScrolling: 'touch', paddingBottom: '0',
            scrollbarWidth: 'none', msOverflowStyle: 'none'
          }}>
            {[
              { key: 'today', label: `Today (${todaySchedules.length})` },
              { key: 'upcoming', label: `Upcoming (${upcomingSchedules.length})` },
              { key: 'missed', label: `Missed (${missedSchedules.length})` },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                style={{
                  padding: '12px 16px', fontSize: '14px', fontWeight: '600', transition: 'all 0.2s', borderBottom: '2px solid',
                  marginBottom: '-1px', color: activeTab === tab.key ? 'var(--primary-700)' : 'var(--gray-500)',
                  borderColor: activeTab === tab.key ? 'var(--primary-500)' : 'transparent',
                  whiteSpace: 'nowrap'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {activeTab === 'today' && (
              <ReminderTimeline schedules={todaySchedules} onStatusUpdate={handleStatusUpdate} title="" />
            )}
            {activeTab === 'upcoming' && (
              <ReminderTimeline schedules={upcomingSchedules} onStatusUpdate={handleStatusUpdate} title="" />
            )}
            {activeTab === 'missed' && (
              <ReminderTimeline schedules={missedSchedules} onStatusUpdate={handleStatusUpdate} title="" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
