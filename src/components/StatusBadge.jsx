const StatusBadge = ({ compliance }) => {
  let colorObj, label;

  if (compliance >= 90) {
    colorObj = { bg: 'var(--emerald-100)', text: 'var(--emerald-800)', stroke: '#10b981' };
    label = 'Excellent';
  } else if (compliance >= 70) {
    colorObj = { bg: 'var(--primary-100)', text: 'var(--primary-800)', stroke: '#3b82f6' };
    label = 'Good';
  } else if (compliance >= 50) {
    colorObj = { bg: 'var(--amber-100)', text: 'var(--amber-800)', stroke: '#f59e0b' };
    label = 'Needs Improvement';
  } else {
    colorObj = { bg: 'var(--red-100)', text: 'var(--red-800)', stroke: '#ef4444' };
    label = 'Critical';
  }

  return (
    <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
      {/* Circular progress */}
      <div style={{position: 'relative', width: '64px', height: '64px'}}>
        <svg style={{width: '64px', height: '64px', transform: 'rotate(-90deg)'}} viewBox="0 0 64 64">
          <circle
            cx="32"
            cy="32"
            r="28"
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="4"
          />
          <circle
            cx="32"
            cy="32"
            r="28"
            fill="none"
            stroke={colorObj.stroke}
            strokeWidth="4"
            strokeDasharray={`${(compliance / 100) * 175.93} 175.93`}
            strokeLinecap="round"
          />
        </svg>
        <span style={{
          position: 'absolute', inset: 0, display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: '14px', fontWeight: '700', color: 'var(--gray-900)'
        }}>
          {compliance}%
        </span>
      </div>
      <div>
        <span style={{
          padding: '4px 10px', borderRadius: '999px', fontSize: '12px',
          fontWeight: '600', backgroundColor: colorObj.bg, color: colorObj.text
        }}>
          {label}
        </span>
        <p style={{fontSize: '12px', color: 'var(--gray-400)', marginTop: '4px'}}>30-day compliance</p>
      </div>
    </div>
  );
};

export default StatusBadge;
