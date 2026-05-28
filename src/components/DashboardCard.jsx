const DashboardCard = ({ title, value, subtitle, icon, color = 'primary' }) => {
  const colorMap = {
    primary: 'linear-gradient(to bottom right, var(--primary-500), var(--primary-600))',
    accent: 'linear-gradient(to bottom right, var(--accent-500), var(--accent-600))',
    green: 'linear-gradient(to bottom right, var(--emerald-500), var(--emerald-600))',
    red: 'linear-gradient(to bottom right, var(--red-500), var(--red-600))',
    amber: 'linear-gradient(to bottom right, var(--amber-500), var(--amber-600))',
  };

  return (
    <div className="card" style={{position: 'relative', overflow: 'hidden'}}>
      <div style={{display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between'}}>
        <div>
          <p style={{fontSize: '14px', fontWeight: '500', color: 'var(--gray-500)'}}>{title}</p>
          <p style={{marginTop: '4px', fontSize: '30px', fontWeight: '700', color: 'var(--gray-900)'}}>{value}</p>
          {subtitle && (
            <p style={{marginTop: '4px', fontSize: '12px', color: 'var(--gray-400)'}}>{subtitle}</p>
          )}
        </div>
        <div style={{
          width: '48px', height: '48px', borderRadius: '12px',
          background: colorMap[color], display: 'flex', alignItems: 'center',
          justifyContent: 'center', boxShadow: 'var(--shadow-md)'
        }}>
          {/* Ensure the icon is white and fits */}
          <div style={{width: '24px', height: '24px', color: 'white'}}>{icon}</div>
        </div>
      </div>
    </div>
  );
};

export default DashboardCard;
