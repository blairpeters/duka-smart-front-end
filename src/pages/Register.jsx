import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import api, { getError } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '', shop_name: '', phone: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to='/' replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post('/auth/register/', form);
      await login(form.username, form.password);
      navigate('/');
    } catch (err) {
      setError(getError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className='row justify-content-center'>
      <div className='col-md-6'>
        <div className='card shadow-sm'>
          <div className='card-body p-4'>
            <h3 className='mb-3'>Register your shop</h3>
            {error && <div className='alert alert-danger'>{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className='mb-3'>
                <label className='form-label'>Shop name</label>
                <input className='form-control' name='shop_name' value={form.shop_name} onChange={handleChange} required />
              </div>
              <div className='mb-3'>
                <label className='form-label'>Shop phone</label>
                <input className='form-control' name='phone' value={form.phone} onChange={handleChange} placeholder='0712345678' />
              </div>
              <div className='mb-3'>
                <label className='form-label'>Username</label>
                <input className='form-control' name='username' value={form.username} onChange={handleChange} required />
              </div>
              <div className='mb-3'>
                <label className='form-label'>Password (at least 6 characters)</label>
                <input className='form-control' type='password' name='password' value={form.password} onChange={handleChange} minLength={6} required />
              </div>
              <button className='btn btn-success w-100' disabled={busy}>
                {busy ? 'Creating...' : 'Create account'}
              </button>
            </form>
            <p className='mt-3 mb-0'>
              Already registered? <Link to='/login'>Login</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}