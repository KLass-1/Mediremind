import { useState, useEffect } from 'react';
import authService from '../services/authService';
import medicineService from '../services/medicineService';

const Profile = () => {
  const [user, setUser] = useState(authService.getUser());
  const [medicines, setMedicines] = useState([]);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  
  // Medicine Edit State
  const [editingMedicineId, setEditingMedicineId] = useState(null);
  const [medEditForm, setMedEditForm] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [meRes, medsRes] = await Promise.all([
          authService.getMe(),
          medicineService.getMedicines(),
        ]);
        if (meRes.success) {
          setUser(meRes.user);
          setForm({ name: meRes.user.name, phone: meRes.user.phone || '' });
        }
        setMedicines(medsRes.data || []);
      } catch (err) {
        console.error('Profile fetch error:', err);
      }
    };
    fetchData();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await authService.updateProfile(form);
      if (res.success) {
        setUser(res.user);
        setEditing(false);
        setSuccess('Profile updated successfully');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMedicine = async (id) => {
    if (!confirm('Are you sure you want to delete this medicine?')) return;
    try {
      await medicineService.deleteMedicine(id);
      setMedicines(medicines.filter((m) => m._id !== id));
      setSuccess('Medicine deleted successfully');
    } catch (err) {
      console.error('Delete error:', err);
      setError('Failed to delete medicine');
    }
  };

  const startEditMedicine = (med) => {
    setEditingMedicineId(med._id);
    setMedEditForm({ ...med });
  };

  const cancelEditMedicine = () => {
    setEditingMedicineId(null);
    setMedEditForm(null);
  };

  const handleMedEditChange = (field, value) => {
    setMedEditForm({ ...medEditForm, [field]: value });
  };

  const handleMedTimeChange = (index, value) => {
    const updatedTimes = [...medEditForm.times];
    updatedTimes[index] = value;
    setMedEditForm({ ...medEditForm, times: updatedTimes });
  };

  const handleSaveMedicine = async (id) => {
    setLoading(true);
    try {
      await medicineService.updateMedicine(id, medEditForm);
      setMedicines(medicines.map((m) => (m._id === id ? medEditForm : m)));
      setSuccess('Medicine updated successfully');
      setEditingMedicineId(null);
      setMedEditForm(null);
    } catch (err) {
      setError('Failed to update medicine');
      console.error('Update med error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-8 animate-fade-in" style={{maxWidth: '800px'}}>
      <h1 style={{fontSize:'24px', fontWeight:'700', color:'var(--gray-900)', marginBottom:'32px'}}>My Profile</h1>

      {success && (
        <div style={{marginBottom:'24px', padding:'16px', borderRadius:'8px', backgroundColor:'var(--emerald-50)', border:'1px solid var(--emerald-200)', color:'var(--emerald-700)', fontSize:'14px'}}>
          {success}
        </div>
      )}
      {error && (
        <div style={{marginBottom:'24px', padding:'16px', borderRadius:'8px', backgroundColor:'var(--red-50)', border:'1px solid var(--red-200)', color:'var(--red-700)', fontSize:'14px'}}>
          {error}
        </div>
      )}

      <div className="dashboard-grid" style={{gridTemplateColumns:'1fr 2fr'}}>
        {/* Profile Card */}
        <div className="card text-center">
          <div style={{
            width:'80px', height:'80px', borderRadius:'999px', background:'linear-gradient(to bottom right, var(--primary-500), var(--accent-500))',
            display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px auto'
          }}>
            <span style={{fontSize:'30px', fontWeight:'700', color:'white'}}>
              {user?.name?.charAt(0)?.toUpperCase()}
            </span>
          </div>
          <h2 style={{fontSize:'18px', fontWeight:'600', color:'var(--gray-900)'}}>{user?.name}</h2>
          <p style={{fontSize:'14px', color:'var(--gray-500)'}}>{user?.email}</p>
          <span style={{
            display:'inline-block', marginTop:'8px', padding:'4px 12px', borderRadius:'999px', fontSize:'12px',
            fontWeight:'500', backgroundColor:'var(--primary-50)', color:'var(--primary-700)', textTransform:'capitalize'
          }}>
            {user?.role}
          </span>
          {user?.phone && (
            <p style={{marginTop:'8px', fontSize:'14px', color:'var(--gray-400)'}}>{user.phone}</p>
          )}
          <p style={{marginTop:'12px', fontSize:'12px', color:'var(--gray-300)'}}>
            Member since {user?.createdAt ? new Date(user?.createdAt).toLocaleDateString() : 'Today'}
          </p>
        </div>

        {/* Edit Profile */}
        <div className="card">
          <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'16px'}}>
            <h3 style={{fontSize:'18px', fontWeight:'600', color:'var(--gray-900)'}}>Account Details</h3>
            {!editing && (
              <button
                onClick={() => setEditing(true)}
                style={{fontSize:'14px', color:'var(--primary-600)', fontWeight:'500'}}
              >
                Edit
              </button>
            )}
          </div>

          {editing ? (
            <form onSubmit={handleUpdate} style={{display:'flex', flexDirection:'column', gap:'16px'}}>
              <div>
                <label className="label">Full Name</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" required />
              </div>
              <div>
                <label className="label">Phone</label>
                <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field" placeholder="+1 (555) 000-0000" />
              </div>
              <div style={{display:'flex', gap:'12px'}}>
                <button type="submit" disabled={loading} className="btn-primary" style={{opacity: loading ? 0.6 : 1}}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
                <button type="button" onClick={() => setEditing(false)} className="btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div style={{display:'flex', flexDirection:'column', gap:'16px'}}>
              <div style={{display:'flex', justifyContent:'space-between', paddingBottom:'12px', borderBottom:'1px solid var(--gray-50)'}}>
                <span style={{fontSize:'14px', color:'var(--gray-500)'}}>Name</span>
                <span style={{fontSize:'14px', fontWeight:'500', color:'var(--gray-900)'}}>{user?.name}</span>
              </div>
              <div style={{display:'flex', justifyContent:'space-between', paddingBottom:'12px', borderBottom:'1px solid var(--gray-50)'}}>
                <span style={{fontSize:'14px', color:'var(--gray-500)'}}>Email</span>
                <span style={{fontSize:'14px', fontWeight:'500', color:'var(--gray-900)'}}>{user?.email}</span>
              </div>
              <div style={{display:'flex', justifyContent:'space-between', paddingBottom:'12px', borderBottom:'1px solid var(--gray-50)'}}>
                <span style={{fontSize:'14px', color:'var(--gray-500)'}}>Phone</span>
                <span style={{fontSize:'14px', fontWeight:'500', color:'var(--gray-900)'}}>{user?.phone || 'Not set'}</span>
              </div>
              <div style={{display:'flex', justifyContent:'space-between', paddingBottom:'12px'}}>
                <span style={{fontSize:'14px', color:'var(--gray-500)'}}>Role</span>
                <span style={{fontSize:'14px', fontWeight:'500', color:'var(--gray-900)', textTransform:'capitalize'}}>{user?.role}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Medicines List */}
      <div className="card mt-8">
        <h3 style={{fontSize:'18px', fontWeight:'600', color:'var(--gray-900)', marginBottom:'16px'}}>My Medicines ({medicines.length})</h3>
        {medicines.length === 0 ? (
          <p style={{fontSize:'14px', color:'var(--gray-400)', textAlign:'center', padding:'24px 0'}}>No medicines added yet</p>
        ) : (
          <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
            {medicines.map((med) => (
              <div
                key={med._id}
                style={{display:'flex', flexDirection:'column', padding:'16px', borderRadius:'12px', border:'1px solid var(--gray-100)', backgroundColor:'white'}}
              >
                {editingMedicineId === med._id ? (
                  <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
                    <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px'}}>
                      <div>
                        <label className="label" style={{fontSize:'12px'}}>Name</label>
                        <input type="text" value={medEditForm.name} onChange={(e) => handleMedEditChange('name', e.target.value)} className="input-field" style={{padding:'8px', fontSize:'14px'}} />
                      </div>
                      <div>
                         <label className="label" style={{fontSize:'12px'}}>Dosage</label>
                         <input type="text" value={medEditForm.dosage} onChange={(e) => handleMedEditChange('dosage', e.target.value)} className="input-field" style={{padding:'8px', fontSize:'14px'}} />
                      </div>
                    </div>
                    
                    <div>
                      <label className="label" style={{fontSize:'12px'}}>Times</label>
                      <div style={{display:'flex', gap:'8px', flexWrap:'wrap'}}>
                        {medEditForm.times.map((time, idx) => (
                           <input key={idx} type="time" value={time} onChange={(e) => handleMedTimeChange(idx, e.target.value)} className="input-field" style={{padding:'8px', fontSize:'14px', maxWidth:'120px'}} />
                        ))}
                      </div>
                    </div>

                    <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px'}}>
                      <div>
                        <label className="label" style={{fontSize:'12px'}}>Start Date</label>
                        <input type="date" value={medEditForm.startDate} onChange={(e) => handleMedEditChange('startDate', e.target.value)} className="input-field" style={{padding:'8px', fontSize:'14px'}} />
                      </div>
                      <div>
                         <label className="label" style={{fontSize:'12px'}}>End Date</label>
                         <input type="date" value={medEditForm.endDate} onChange={(e) => handleMedEditChange('endDate', e.target.value)} className="input-field" style={{padding:'8px', fontSize:'14px'}} />
                      </div>
                    </div>

                    <div style={{display:'flex', gap:'8px', justifyContent:'flex-end', marginTop:'8px'}}>
                       <button onClick={() => cancelEditMedicine()} className="btn-secondary" style={{padding:'6px 12px', fontSize:'12px'}}>Cancel</button>
                       <button onClick={() => handleSaveMedicine(med._id)} className="btn-primary" style={{padding:'6px 12px', fontSize:'12px'}} disabled={loading}>Save</button>
                    </div>
                  </div>
                ) : (
                  <div style={{display:'flex', alignItems:'center', justifyContent:'space-between'}}>
                    <div style={{display:'flex', alignItems:'center', gap:'16px'}}>
                      <div style={{width:'12px', height:'12px', borderRadius:'999px', backgroundColor: med.isActive ? 'var(--emerald-400)' : 'var(--gray-300)'}} />
                      <div>
                        <p style={{fontSize:'14px', fontWeight:'500', color:'var(--gray-900)'}}>{med.name}</p>
                        <p style={{fontSize:'12px', color:'var(--gray-400)'}}>
                          {med.dosage} &middot; {med.times && med.times.length > 0 ? med.times.join(', ') : ''} &middot;{' '}
                          {med.startDate ? new Date(med.startDate).toLocaleDateString() : ''} - {med.endDate ? new Date(med.endDate).toLocaleDateString() : ''}
                        </p>
                      </div>
                    </div>
                    <div style={{display:'flex', gap:'4px'}}>
                      <button
                        onClick={() => startEditMedicine(med)}
                        style={{padding:'8px', borderRadius:'8px', color:'var(--gray-400)', transition:'color 0.2s', backgroundColor:'transparent'}}
                        onMouseOver={(e) => { e.currentTarget.style.color = 'var(--primary-600)'; e.currentTarget.style.backgroundColor = 'var(--primary-50)' }}
                        onMouseOut={(e) => { e.currentTarget.style.color = 'var(--gray-400)'; e.currentTarget.style.backgroundColor = 'transparent' }}
                        title="Edit medicine"
                      >
                        <svg style={{width:'16px', height:'16px'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteMedicine(med._id)}
                        style={{padding:'8px', borderRadius:'8px', color:'var(--gray-400)', transition:'color 0.2s', backgroundColor:'transparent'}}
                        onMouseOver={(e) => { e.currentTarget.style.color = 'var(--red-500)'; e.currentTarget.style.backgroundColor = 'var(--red-50)' }}
                        onMouseOut={(e) => { e.currentTarget.style.color = 'var(--gray-400)'; e.currentTarget.style.backgroundColor = 'transparent' }}
                        title="Delete medicine"
                      >
                        <svg style={{width:'16px', height:'16px'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
