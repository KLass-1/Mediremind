import { formatTime12h } from '../utils/formatTime';

const MedicineCard = ({ schedule, onStatusUpdate, readOnly = false }) => {
  const statusStyles = {
    pending: { bg: 'var(--amber-50)', text: 'var(--amber-700)', border: 'var(--amber-200)' },
    taken: { bg: 'var(--emerald-50)', text: 'var(--emerald-700)', border: 'var(--emerald-200)' },
    missed: { bg: 'var(--red-50)', text: 'var(--red-700)', border: 'var(--red-200)' },
  };

  const statusLabels = {
    pending: 'Pending',
    taken: 'Taken',
    missed: 'Missed',
  };

  return (
    <div className="medicine-card">
      <div style={{display: 'flex', alignItems: 'center', gap: '16px', flex: 1}}>
        {/* Time badge */}
        <div style={{
          flexShrink: 0, width: '56px', height: '56px', borderRadius: '12px',
          backgroundColor: 'var(--primary-50)', display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center'
        }}>
          <span style={{fontSize: '11px', fontWeight: '700', color: 'var(--primary-600)'}}>
            {formatTime12h(schedule.scheduledTime)}
          </span>
          <svg style={{width: '18px', height: '18px', color: 'var(--primary-500)', marginTop: '2px'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>

        {/* Medicine info */}
        <div className="medicine-info" style={{ minWidth: 0 }}>
          <h4 style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{schedule.medicine?.name || schedule.medicineName}</h4>
          <p style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{schedule.medicine?.dosage || schedule.dosage}</p>
        </div>
      </div>

      <div style={{display: 'flex', alignItems: 'center', gap: '10px', justifyContent: 'flex-end'}}>
        {/* Status badge */}
        <span style={{
          padding: '6px 12px', borderRadius: '999px', fontSize: '12px', fontWeight: '700',
          border: `1px solid ${statusStyles[schedule.status]?.border || 'var(--gray-200)'}`,
          backgroundColor: statusStyles[schedule.status]?.bg || 'white',
          color: statusStyles[schedule.status]?.text || 'black',
          whiteSpace: 'nowrap'
        }}>
          {statusLabels[schedule.status]}
        </span>

        {/* Action buttons - only show for pending and non-readOnly */}
        {schedule.status === 'pending' && !readOnly && (
          <div style={{display: 'flex', gap: '8px'}}>
            <button
              onClick={() => onStatusUpdate && onStatusUpdate(schedule._id, 'taken')}
              style={{
                width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'var(--emerald-500)',
                color: 'white', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 2px 4px rgba(16, 185, 129, 0.2)'
              }}
              title="Mark as Taken"
            >
              <svg style={{width:'20px', height:'20px'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </button>
            <button
              onClick={() => onStatusUpdate && onStatusUpdate(schedule._id, 'missed')}
              style={{
                width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'var(--red-500)',
                color: 'white', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 2px 4px rgba(239, 68, 68, 0.2)'
              }}
              title="Mark as Missed"
            >
              <svg style={{width:'20px', height:'20px'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {/* Action button to mark missed as taken */}
        {schedule.status === 'missed' && !readOnly && (
          <div style={{display: 'flex', gap: '8px'}}>
            <button
              onClick={() => onStatusUpdate && onStatusUpdate(schedule._id, 'taken')}
              style={{
                width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'var(--emerald-500)',
                color: 'white', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 2px 4px rgba(16, 185, 129, 0.2)'
              }}
              title="Mark as Taken (Late)"
            >
              <svg style={{width:'20px', height:'20px'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MedicineCard;
