import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import medicineService from '../services/medicineService';
import authService from '../services/authService';


const emptyMedicine = {
  name: '',
  dosage: '',
  frequency: 'once',
  times: ['08:00'],
  startDate: '',
  endDate: '',
  notes: '',
};

const UploadPrescription = () => {
  const navigate = useNavigate();
  const user = authService.getUser();
  const isCaretaker = user?.role === 'caretaker';
  const [selectedPatient, setSelectedPatient] = useState(null);
  
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [medicines, setMedicines] = useState([{ ...emptyMedicine }]);
  const [loading, setLoading] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isCaretaker) {
      const stored = localStorage.getItem('caretakerSelectedPatient');
      if (stored) {
        setSelectedPatient(JSON.parse(stored));
      }
    }
  }, [isCaretaker]);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      if (!['image/jpeg', 'image/jpg', 'image/png'].includes(selected.type)) {
        setError('Only JPG and PNG files are allowed');
        return;
      }
      if (selected.size > 5 * 1024 * 1024) {
        setError('File size must be under 5MB');
        return;
      }
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
      setError('');
    }
  };

  const simulateOCR = async () => {
    if (!file) {
      setError('Please upload an image first');
      return;
    }
    setIsScanning(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('prescriptionImage', file);
      
      const response = await medicineService.scanPrescription(formData);
      
      if (response.success && response.data && response.data.length > 0) {
        setMedicines(response.data);
      } else {
        setError(response.message || 'Could not detect distinct medicines. Please review the image or enter manually.');
      }
    } catch (err) {
      console.error('OCR Error:', err);
      setError('Failed to scan image. Please enter details manually.');
    } finally {
      setIsScanning(false);
    }
  };

  const updateMedicine = (index, field, value) => {
    const updated = [...medicines];
    updated[index] = { ...updated[index], [field]: value };
    setMedicines(updated);
  };

  const updateTime = (medIndex, timeIndex, value) => {
    const updated = [...medicines];
    updated[medIndex].times[timeIndex] = value;
    setMedicines(updated);
  };

  const addTime = (medIndex) => {
    const updated = [...medicines];
    updated[medIndex].times.push('12:00');
    setMedicines(updated);
  };

  const removeTime = (medIndex, timeIndex) => {
    const updated = [...medicines];
    if (updated[medIndex].times.length > 1) {
      updated[medIndex].times.splice(timeIndex, 1);
      setMedicines(updated);
    }
  };

  const addMedicine = () => {
    setMedicines([...medicines, { ...emptyMedicine, times: ['08:00'] }]);
  };

  const removeMedicine = (index) => {
    if (medicines.length > 1) {
      setMedicines(medicines.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a prescription image');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('prescriptionImage', file);
      formData.append('medicines', JSON.stringify(medicines));
      if (isCaretaker && selectedPatient) {
        formData.append('patientId', selectedPatient._id);
      }

      await medicineService.uploadPrescription(formData);
      navigate(isCaretaker ? '/caretaker-dashboard' : '/patient-dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-8 animate-fade-in" style={{maxWidth: '800px'}}>
      <div className="mb-8">
        <h1 style={{fontSize:'24px', fontWeight:'700', color:'var(--gray-900)'}}>Upload Prescription</h1>
        <p style={{fontSize:'14px', color:'var(--gray-500)', marginTop:'4px'}}>Upload your prescription image and enter the medication details for {isCaretaker ? "the patient" : 'yourself'}</p>
      </div>

      {isCaretaker && !selectedPatient && (
        <div style={{marginBottom:'24px', padding:'24px', borderRadius:'12px', backgroundColor:'white', border:'1px solid var(--amber-200)', textAlign:'center', boxShadow:'var(--shadow-sm)'}}>
          <svg style={{width:'48px', height:'48px', color:'var(--amber-500)', margin:'0 auto 16px auto'}} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
          <h3 style={{fontSize:'18px', fontWeight:'600', color:'var(--gray-900)', marginBottom:'8px'}}>No Patient Selected</h3>
          <p style={{fontSize:'14px', color:'var(--gray-600)', marginBottom:'20px'}}>You must select a patient from your dashboard before uploading prescriptions.</p>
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
                <p style={{fontSize:'14px', color:'var(--primary-800)', margin:0}}>Uploading prescription for</p>
                <p style={{fontSize:'16px', fontWeight:'600', color:'var(--primary-900)', margin:0}}>{selectedPatient.name}</p>
              </div>
            </div>
          )}

          {error && (
        <div style={{marginBottom:'24px', padding:'16px', borderRadius:'8px', backgroundColor:'var(--red-50)', border:'1px solid var(--red-200)', color:'var(--red-700)', fontSize:'14px'}}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* File Upload */}
        <div className="card mb-6">
          <h3 style={{fontSize:'18px', fontWeight:'600', color:'var(--gray-900)', marginBottom:'16px'}}>Prescription Image</h3>
          <div style={{
            border:'2px dashed var(--gray-200)', borderRadius:'12px', padding:'32px', textAlign:'center',
            transition:'border-color 0.2s', cursor:'pointer'
          }}
          onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--primary-300)'}
          onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--gray-200)'}
          >
            {preview ? (
              <div style={{display:'flex', flexDirection:'column', gap:'16px'}}>
                <img src={preview} alt="Prescription preview" style={{maxHeight:'256px', margin:'0 auto', borderRadius:'8px', boxShadow:'var(--shadow-sm)'}} />
                
                <div style={{display:'flex', gap:'12px', justifyContent:'center', flexDirection: window.innerWidth < 480 ? 'column' : 'row'}}>
                  <button
                    type="button"
                    onClick={simulateOCR}
                    disabled={isScanning}
                    className="btn-primary"
                    style={{display:'flex', alignItems:'center', gap:'8px', opacity: isScanning ? 0.7 : 1, flex: 1}}
                  >
                    {isScanning ? (
                       <svg style={{width:'18px', height:'18px', animation:'spin 1s linear infinite'}} viewBox="0 0 24 24" fill="none">
                         <circle style={{opacity:0.25}} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                         <path style={{opacity:0.75}} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                       </svg>
                    ) : (
                      <svg style={{width:'18px', height:'18px'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3a1 1 0 112 0v4h3.5l-4 4H10l-4-4h3.5V3a1 1 0 112 0v7zM5 16v2a2 2 0 002 2h10a2 2 0 002-2v-2" />
                      </svg>
                    )}
                    {isScanning ? 'Scanning...' : 'AI Scan'}
                  </button>

                  <button
                    type="button"
                    onClick={(e) => { e.preventDefault(); setFile(null); setPreview(null); }}
                    className="btn-secondary"
                    style={{color:'var(--red-600)', borderColor:'var(--red-200)', backgroundColor:'var(--red-50)', flex: 1}}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <label style={{cursor:'pointer', display:'block'}}>
                <svg style={{width:'48px', height:'48px', color:'var(--gray-300)', margin:'0 auto 12px auto'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p style={{fontSize:'14px', color:'var(--gray-500)', marginBottom:'4px'}}>Click to upload or drag and drop</p>
                <p style={{fontSize:'12px', color:'var(--gray-400)'}}>JPG or PNG, max 5MB</p>
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png"
                  onChange={handleFileChange}
                  style={{display:'none'}}
                />
              </label>
            )}
            
          </div>
        </div>

        {/* Medicine Entries */}
        <div style={{display:'flex', flexDirection:'column', gap:'16px', marginBottom:'24px'}}>
          {medicines.map((med, index) => (
            <div key={index} className="card">
              <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'16px'}}>
                <h3 style={{fontSize:'16px', fontWeight:'600', color:'var(--gray-900)'}}>Medicine {index + 1}</h3>
                {medicines.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeMedicine(index)}
                    style={{fontSize:'14px', color:'var(--red-500)'}}
                  >
                    Remove
                  </button>
                )}
              </div>

              <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(300px, 1fr))', gap:'16px'}}>
                <div>
                  <label className="label">Medicine Name</label>
                  <input type="text" required value={med.name} onChange={(e) => updateMedicine(index, 'name', e.target.value)} className="input-field" placeholder="e.g., Amoxicillin" />
                </div>
                <div>
                  <label className="label">Dosage</label>
                  <input type="text" required value={med.dosage} onChange={(e) => updateMedicine(index, 'dosage', e.target.value)} className="input-field" placeholder="e.g., 500mg" />
                </div>
                <div>
                  <label className="label">Frequency</label>
                  <select value={med.frequency} onChange={(e) => updateMedicine(index, 'frequency', e.target.value)} className="input-field">
                    <option value="once">Once daily</option>
                    <option value="twice">Twice daily</option>
                    <option value="thrice">Three times daily</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>
                <div>
                  <label className="label">Time(s)</label>
                  <div style={{display:'flex', flexDirection:'column', gap:'8px'}}>
                    {med.times.map((time, ti) => (
                      <div key={ti} style={{display:'flex', gap:'8px'}}>
                        <input type="time" value={time} onChange={(e) => updateTime(index, ti, e.target.value)} className="input-field" />
                        {med.times.length > 1 && (
                          <button type="button" onClick={() => removeTime(index, ti)} style={{padding:'8px', color:'var(--red-400)'}}>
                            <svg style={{width:'16px', height:'16px'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        )}
                      </div>
                    ))}
                    <button type="button" onClick={() => addTime(index)} style={{fontSize:'12px', color:'var(--primary-600)', fontWeight:'500', textAlign:'left'}}>
                      + Add another time
                    </button>
                  </div>
                </div>
                <div>
                  <label className="label">Start Date</label>
                  <input type="date" required value={med.startDate} onChange={(e) => updateMedicine(index, 'startDate', e.target.value)} className="input-field" />
                </div>
                <div>
                  <label className="label">End Date</label>
                  <input type="date" required value={med.endDate} onChange={(e) => updateMedicine(index, 'endDate', e.target.value)} className="input-field" />
                </div>
              </div>
              <div style={{marginTop:'16px'}}>
                <label className="label">Notes (optional)</label>
                <textarea value={med.notes} onChange={(e) => updateMedicine(index, 'notes', e.target.value)} className="input-field" rows={2} placeholder="Take after meals, etc." />
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div style={{display:'flex', gap:'12px', flexDirection: window.innerWidth < 640 ? 'column' : 'row'}}>
          <button type="button" onClick={addMedicine} className="btn-secondary" style={{display:'flex', alignItems:'center', justifyContent: 'center', flex: 1}}>
            <svg style={{width:'18px', height:'18px', marginRight:'6px'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            Add Another
          </button>
          <button type="submit" disabled={loading} className="btn-primary" style={{opacity: loading ? 0.6 : 1, flex: 1}}>
            {loading ? 'Uploading...' : 'Upload & Save'}
          </button>
        </div>
      </form>
      </>
      )}
    </div>
  );
};

export default UploadPrescription;
