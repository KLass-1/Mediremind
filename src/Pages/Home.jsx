import { Link } from 'react-router-dom';

const features = [
  {
    title: 'Smart Reminders',
    desc: 'Never miss a dose with intelligent scheduling and real-time status tracking for every medication.',
  },
  {
    title: 'Prescription Upload',
    desc: 'Upload your prescription images and easily enter medication details for seamless tracking.',
  },
  {
    title: 'Caretaker Support',
    desc: 'Enable family members and caretakers to monitor medication adherence from their own dashboard.',
  },
  
];

const steps = [
  { step: '01', title: 'Create Account', desc: 'Sign up as a patient or caretaker in seconds.' },
  { step: '02', title: 'Add Medications', desc: 'Upload prescriptions or manually schedule your medicines.' },
  { step: '03', title: 'Get Reminders', desc: 'View your daily schedule and mark doses as taken or missed.' },
  
];

const Home = () => {
  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container" style={{position:'relative', zIndex:'10'}}>
          <div className="hero-content">
            <h1 className="hero-title">
              Never Miss a<br />
              <span>Medication</span> Again
            </h1>
            <p className="hero-subtitle">
              MediRemind is your intelligent medication companion — helping patients stay on track and giving caretakers peace of mind with real-time monitoring and smart reminders.
            </p>
            <div style={{display:'flex', gap:'16px', flexDirection: window.innerWidth < 640 ? 'column' : 'row'}}>
              <Link to="/register" className="btn-primary" style={{backgroundColor:'white', color:'var(--primary-700)', padding:'16px 32px', fontSize:'16px', borderRadius: '14px'}}>
                Get Started Free
              </Link>
              <Link to="/login" className="btn-secondary" style={{borderColor:'rgba(255,255,255,0.4)', color:'white', backgroundColor:'rgba(255,255,255,0.1)', padding:'16px 32px', fontSize:'16px', borderRadius: '14px', backdropFilter: 'blur(8px)'}}>
                Sign In
              </Link>
            </div>
          </div>


        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">Features</span>
            <h2 className="section-title">
              Everything You Need for Medication Management
            </h2>
            <p className="section-desc">
            </p>
          </div>

          <div className="feature-grid">
            {features.map((f, i) => (
              <div key={i} className="feature-card">
                <div className="feature-icon">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="bg-gray-50-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge" style={{color:'var(--accent-600)'}}>How It Works</span>
            <h2 className="section-title">
              Simple Steps to Better Health
            </h2>
          </div>

          <div className="feature-grid">
            {steps.map((s, i) => (
              <div key={i} className="card" style={{position:'relative', overflow: 'hidden'}}>
                <div className="step-number" style={{ opacity: 0.1, position: 'absolute', right: '-10px', top: '-10px', fontSize: '80px', margin: 0 }}>{s.step}</div>
                <h3 className="step-title" style={{ position: 'relative', zIndex: 1 }}>{s.title}</h3>
                <p className="step-desc" style={{ position: 'relative', zIndex: 1 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>


    </div>
  );
};

export default Home;