import { useEffect, useState } from 'react';
import api, { getError } from '../api.js';

export default function Attendants() {
  const [attendants, setAttendants] = useState([]);
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadAttendants = async () => {
    try {
      const res = await api.get('/attendants/');
      setAttendants(res.data);
    } catch (err) {
      setError(getError(err));
    }
  };

  useEffect(() => {
    loadAttendants();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/attendants/', form);
      setSuccess(`Attendant ${form.username} created. Share the login details with them.`);
      setForm({ username: '', password: '' });
      loadAttendants();
    } catch (err) {
      setError(getError(err));
    }
  };

  return (
    <div className='row g-4'>
      <div className='col-md-5'>
        <div className='card'>
          <div className='card-body'>
            <h5>Add an attendant</h5>
            {error && <div className='alert alert-danger'>{error}</div>}
            {success && <div className='alert alert-success'>{success}</div>}
            <form onSubmit={handleSubmit}>
              <div className='mb-3'>
                <label className='form-label'>Username</label>
                <input className='form-control' name='username' value={form.username} onChange={handleChange} required />
              </div>
              <div className='mb-3'>
                <label className='form-label'>Password</label>
                <input className='form-control' type='password' name='password' value={form.password} onChange={handleChange} minLength={6} required />
              </div>
              <button className='btn btn-success'>Create attendant</button>
            </form>
          </div>
        </div>
      </div>
      <div className='col-md-7'>
        <h5>Your attendants</h5>
        <ul className='list-group'>
          {attendants.map((a) => (
            <li key={a.id} className='list-group-item'>{a.username}</li>
          ))}
          {attendants.length === 0 && <li className='list-group-item text-muted'>No attendants yet.</li>}
        </ul>
      </div>
    </div>
  );
}