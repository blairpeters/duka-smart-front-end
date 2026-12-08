import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { getError } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to='/' replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(form.username, form.password);
      navigate('/');
    } catch (err) {
      if (err.response && err.response.status === 401) {
        setError('Wrong username or password.');
      } else {
        setError(getError(err));
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className='row justify-content-center'>
      <div className='col-md-5'>
        <div className='card shadow-sm'>
          <div className='card-body p-4'>
            <h3 className='mb-1'>Duka Smart</h3>
            <p className='text-muted'>Log in to your shop</p>
            {error && <div className='alert alert-danger'>{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className='mb-3'>
                <label className='form-label'>Username</label>
                <input className='form-control' name='username' value={form.username} onChange={handleChange} required />
              </div>
              <div className='mb-3'>
                <label className='form-label'>Password</label>
                <input className='form-control' type='password' name='password' value={form.password} onChange={handleChange} required />
              </div>
              <button className='btn btn-success w-100' disabled={busy}>
                {busy ? 'Logging in...' : 'Login'}
              </button>
            </form>
            <p className='mt-3 mb-0'>
              New shop? <Link to='/register'>Create an account</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}