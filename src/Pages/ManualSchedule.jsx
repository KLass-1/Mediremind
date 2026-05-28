import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import medicineService from '../services/medicineService';
import authService from '../services/authService';

const ManualSchedule = () => {
  const navigate = useNavigate();
  const user = authService.getUser();
  const isCaretaker = user?.role === 'caretaker';
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [form, setForm] = useState({
    name: '',
    dosage: '',
    frequency: 'once',
    times: ['08:00'],
    startDate: '',
    endDate: '',
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (isCaretaker) {
      const stored = localStorage.getItem('caretakerSelectedPatient');
      if (stored) {
        setSelectedPatient(JSON.parse(stored));
      }
    }
  }, [isCaretaker]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const updateTime = (index, value) => {
    const times = [...form.times];
    times[index] = value;
    setForm({ ...form, times });
  };

  const addTime = () => {
    setForm({ ...form, times: [...form.times, '12:00'] });
  };

  const removeTime = (index) => {
    if (form.times.length > 1) {
      const times = form.times.filter((_, i) => i !== index);
      setForm({ ...form, times });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const payload = { ...form };
      if (isCaretaker && selectedPatient) {
        payload.patientId = selectedPatient._id;
      }
      await medicineService.addMedicine(payload);
      setSuccess('Medicine scheduled successfully!');
      setTimeout(() => navigate(isCaretaker ? '/caretaker-dashboard' : '/patient-dashboard'), 1500);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.errors?.[0]?.msg ||
          'Failed to schedule medicine'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setForm({
      name: '',
      dosage: '',
      frequency: 'once',
      times: ['08:00'],
      startDate: '',
      endDate: '',
      notes: '',
    });
    setError('');
    setSuccess('');
  };

  return (
    <div className="container py-8 animate-fade-in" style={{maxWidth: '600px'}}>
      <div className="mb-8">
        <h1 style={{fontSize:'24px', fontWeight:'700', color:'var(--gray-900)'}}>Manual Medicine Schedule</h1>
        <p style={{fontSize:'14px', color:'var(--gray-500)', marginTop:'4px'}}>
          Add a medicine to {isCaretaker ? "the patient's" : 'your'} schedule without uploading a prescription
        </p>
      </div>

      {isCaretaker && !selectedPatient && (
        <div style={{marginBottom:'24px', padding:'24px', borderRadius:'12px', backgroundColor:'white', border:'1px solid var(--amber-200)', textAlign:'center', boxShadow:'var(--shadow-sm)'}}>
          <svg style={{width:'48px', height:'48px', color:'var(--amber-500)', margin:'0 auto 16px auto'}} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
          <h3 style={{fontSize:'18px', fontWeight:'600', color:'var(--gray-900)', marginBottom:'8px'}}>No Patient Selected</h3>
          <p style={{fontSize:'14px', color:'var(--gray-600)', marginBottom:'20px'}}>You must select a patient from your dashboard before adding medicines.</p>
          <Link to="/caretaker-dashboard" className="btn-primary" style={{display:'inline-flex'}}>Return to Dashboard</Link>
        </div>
      )}

      {(!isCaretaker || selectedPatient) && (
        <>
          {isCaretaker && selectedPatient && (
            <div style={{marginBottom:'24px', padding:'16px', borderRadius:'8px', backgroundColor:'var(--primary-50)', border:'1px solid var(--primary-200)', display:'flex', alignItems:'center', gap:'12px'}}>
              <div style={{width:'40px', height:'40px', borderRadius:'999px', backgroundColor:'var(--primary-100)', display:'flex', alignItems:'center', justifyContent:'center', color:'var(--primary-700)', fontWeight:'600', flexShrink:0}}>
                {selectedPatient.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p style={{fontSize:'14px', color:'var(--primary-800)', margin:0}}>Adding medicine for</p>
                <p style={{fontSize:'16px', fontWeight:'600', color:'var(--primary-900)', margin:0}}>{selectedPatient.name}</p>
              </div>
            </div>
          )}

          {error && (
        <div style={{marginBottom:'24px', padding:'16px', borderRadius:'8px', backgroundColor:'var(--red-50)', border:'1px solid var(--red-200)', color:'var(--red-700)', fontSize:'14px', display:'flex', alignItems:'center', gap:'8px'}}>
          <svg style={{width:'16px', height:'16px', flexShrink:0}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {error}
        </div>
      )}

      {success && (
        <div style={{marginBottom:'24px', padding:'16px', borderRadius:'8px', backgroundColor:'var(--emerald-50)', border:'1px solid var(--emerald-200)', color:'var(--emerald-700)', fontSize:'14px', display:'flex', alignItems:'center', gap:'8px'}}>
          <svg style={{width:'16px', height:'16px', flexShrink:0}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          {success}
        </div>
      )}

      <div className="card">
        <form onSubmit={handleSubmit} style={{display:'flex', flexDirection:'column', gap:'20px'}}>
          {/* Medicine Name */}
          <div>
            <label htmlFor="name" className="label">Medicine Name *</label>
            <input id="name" name="name" type="text" required value={form.name} onChange={handleChange} className="input-field" placeholder="e.g., Amoxicillin, Metformin, Lisinopril" />
          </div>

          {/* Dosage */}
          <div>
            <label htmlFor="dosage" className="label">Dosage *</label>
            <input id="dosage" name="dosage" type="text" required value={form.dosage} onChange={handleChange} className="input-field" placeholder="e.g., 500mg, 1 tablet, 5ml" />
          </div>

          {/* Frequency */}
          <div>
            <label htmlFor="frequency" className="label">Frequency *</label>
            <select id="frequency" name="frequency" value={form.frequency} onChange={handleChange} className="input-field">
              <option value="once">Once daily</option>
              <option value="twice">Twice daily</option>
              <option value="thrice">Three times daily</option>
              <option value="custom">Custom</option>
            </select>
          </div>

          {/* Times */}
          <div>
            <label className="label">Time(s) per Day *</label>
            <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
              {form.times.map((time, index) => (
                <div key={index} style={{display:'flex', alignItems:'center', gap:'10px', backgroundColor: 'var(--gray-50)', padding: '10px', borderRadius: '12px'}}>
                  <div style={{flex:1}}>
                    <input type="time" value={time} onChange={(e) => updateTime(index, e.target.value)} className="input-field" required style={{ border: 'none', backgroundColor: 'transparent', padding: '4px' }} />
                  </div>
                  <span style={{fontSize:'13px', fontWeight: '600', color:'var(--primary-600)', width:'60px'}}>Dose {index + 1}</span>
                  {form.times.length > 1 && (
                    <button type="button" onClick={() => removeTime(index)} style={{padding:'8px', borderRadius:'8px', color:'var(--red-500)', backgroundColor: 'var(--red-50)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                      <svg style={{width:'18px', height:'18px'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  )}
                </div>
              ))}
              <button type="button" onClick={addTime} style={{fontSize:'14px', color:'var(--primary-600)', fontWeight:'500', display:'flex', alignItems:'center', gap:'4px'}}>
                <svg style={{width:'14px', height:'14px'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add another time
              </button>
            </div>
          </div>

          {/* Date Range */}
          <div style={{display:'grid', gridTemplateColumns: '1fr 1fr', gap:'16px'}}>
            <div style={{ gridColumn: 'span 2' }}>
              <style>{`
                @media (min-width: 640px) {
                  .date-range-grid { grid-template-columns: 1fr 1fr !important; }
                  .date-range-grid > div { grid-column: span 1 !important; }
                }
                .date-range-grid { display: grid; grid-template-columns: 1fr; gap: 16px; }
              `}</style>
            </div>
            <div className="date-range-grid" style={{ gridColumn: 'span 2', width: '100%' }}>
              <div>
                <label htmlFor="startDate" className="label">Start Date *</label>
                <input id="startDate" name="startDate" type="date" required value={form.startDate} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label htmlFor="endDate" className="label">End Date *</label>
                <input id="endDate" name="endDate" type="date" required value={form.endDate} onChange={handleChange} className="input-field" />
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label htmlFor="notes" className="label">Notes <span style={{color:'var(--gray-400)', fontWeight:'normal'}}>(optional)</span></label>
            <textarea id="notes" name="notes" value={form.notes} onChange={handleChange} className="input-field" rows={3} placeholder="e.g., Take after meals, avoid dairy products, etc." style={{ resize: 'none' }} />
          </div>

          <div style={{display:'flex', gap:'12px', marginTop:'8px', flexDirection: window.innerWidth < 480 ? 'column' : 'row'}}>
            <button type="submit" disabled={loading} className="btn-primary" style={{flex:2, opacity: loading ? 0.6 : 1}}>
              {loading ? 'Scheduling...' : 'Schedule Medicine'}
            </button>
            <button type="button" onClick={handleReset} className="btn-secondary" style={{flex:1}}>
              Reset
            </button>
          </div>
          </form>
        </div>
        </>
      )}
    </div>
  );
};

export default ManualSchedule;
