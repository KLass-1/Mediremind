import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import authService from '../services/authService';

const Register = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'patient',
    phone: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [otp, setOtp] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    try {
      const { confirmPassword, ...registerData } = form;
      const data = await authService.register(registerData);
      if (data.success) {
        setSuccessMessage(data.message);
        setStep(2);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Registration failed due to a network or server error.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = await authService.verifyEmail({ email: form.email, otp });
      if (data.success) {
        const redirectPath =
          data.user.role === 'caretaker'
            ? '/caretaker-dashboard'
            : '/patient-dashboard';
        navigate(redirectPath);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Verification failed due to a network or server error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container animate-fade-in">
      <div className="auth-card">
        <div className="text-center mb-8">
          <div className="logo-icon mb-4" style={{margin:'0 auto'}}>
             <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
             </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Create Account</h1>
          <p className="mt-4 text-sm text-gray-500">Join MediRemind and manage your medications</p>
        </div>

        <div>
          {error && (
            <div className="mb-4 text-error text-sm" style={{padding:'12px', borderRadius:'8px', backgroundColor:'var(--red-50)', display:'flex', gap:'8px'}}>
              <svg style={{width:'20px', height:'20px'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </div>
          )}

          {successMessage && step === 2 && (
            <div className="mb-4 text-sm" style={{padding:'12px', borderRadius:'8px', backgroundColor:'#ecfdf5', color:'#065f46', display:'flex', gap:'8px'}}>
              <svg style={{width:'20px', height:'20px'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              {successMessage}
            </div>
          )}

          {step === 1 ? (
          <form onSubmit={handleSubmit} style={{display:'flex', flexDirection:'column', gap:'16px'}}>
            {/* Role Selection */}
            <div>
              <label className="label">I am a</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                {['patient', 'caretaker'].map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setForm({ ...form, role })}
                    style={{
                      padding:'14px 10px', borderRadius:'14px', border:'2px solid',
                      borderColor: form.role === role ? 'var(--primary-500)' : 'var(--gray-200)',
                      backgroundColor: form.role === role ? 'var(--primary-50)' : 'transparent',
                      color: form.role === role ? 'var(--primary-700)' : 'var(--gray-500)',
                      transition:'all 0.2s', width:'100%', fontWeight:'700'
                    }}
                  >
                    <div style={{display:'flex', flexDirection:'column', alignItems:'center', gap:'8px'}}>
                      {role === 'patient' ? (
                        <svg style={{width:'28px', height:'28px'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      ) : (
                         <svg style={{width:'28px', height:'28px'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                         </svg>
                      )}
                      <span style={{ fontSize: '14px' }}>{role.charAt(0).toUpperCase() + role.slice(1)}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="name" className="label">Full Name</label>
              <input id="name" name="name" type="text" required value={form.name} onChange={handleChange} className="input-field" placeholder="Example" />
            </div>

            <div>
              <label htmlFor="email" className="label">Email Address</label>
              <input id="email" name="email" type="email" required value={form.email} onChange={handleChange} className="input-field" placeholder="you@example.com" />
            </div>

            <div>
              <label htmlFor="phone" className="label">Phone Number <span style={{color:'var(--gray-400)', fontWeight:'normal'}}>(optional)</span></label>
              <input id="phone" name="phone" type="tel" value={form.phone} onChange={handleChange} className="input-field" placeholder="+91 00000-00000" />
            </div>

            <div>
              <label htmlFor="password" className="label">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={form.password}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="At least 6 characters"
                  style={{ paddingRight: '44px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', color: 'var(--gray-400)', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4px'
                  }}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <svg style={{width:'20px', height:'20px'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                    </svg>
                  ) : (
                    <svg style={{width:'20px', height:'20px'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="label">Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={form.confirmPassword}
                  onChange={handleChange}
                  className="input-field"
                  placeholder="Re-enter your password"
                  style={{ paddingRight: '44px' }}
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full" style={{padding:'12px', marginTop:'8px'}}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
          ) : (
          <form onSubmit={handleVerifyOtp} style={{display:'flex', flexDirection:'column', gap:'16px'}}>
            <div>
              <label htmlFor="otp" className="label">Verification Code (OTP)</label>
              <input 
                id="otp" 
                name="otp" 
                type="text" 
                required 
                value={otp} 
                onChange={(e) => setOtp(e.target.value)} 
                className="input-field" 
                placeholder="Enter 6-digit code" 
                maxLength="6"
              />
              <p className="mt-2 text-xs text-gray-500">
                Please check your email. If testing, check the backend console for the Ethereal link.
              </p>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full" style={{padding:'12px', marginTop:'8px'}}>
              {loading ? 'Verifying...' : 'Verify Email'}
            </button>
          </form>
          )}

          <p className="mt-8 text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link to="/login" style={{color:'var(--primary-600)', fontWeight:'500'}}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
