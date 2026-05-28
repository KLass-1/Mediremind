import MedicineCard from './MedicineCard';

const ReminderTimeline = ({ schedules, onStatusUpdate, readOnly = false, title = 'Schedule' }) => {
  if (!schedules || schedules.length === 0) {
    return (
      <div style={{textAlign: 'center', padding: '32px 0'}}>
        <svg style={{width: '48px', height: '48px', color: 'var(--gray-300)', margin: '0 auto 12px auto'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        <p style={{fontSize: '14px', color: 'var(--gray-400)'}}>No medications scheduled</p>
      </div>
    );
  }

  return (
    <div>
      <h3 style={{fontSize: '18px', fontWeight: '600', color: 'var(--gray-900)', marginBottom: '16px'}}>{title}</h3>
      <div style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
        {schedules.map((schedule) => (
          <MedicineCard
            key={schedule._id}
            schedule={schedule}
            onStatusUpdate={onStatusUpdate}
            readOnly={readOnly}
          />
        ))}
      </div>
    </div>
  );
};

export default ReminderTimeline;
