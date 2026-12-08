import { useEffect, useState } from 'react';
import api, { getError } from '../api.js';

const statusColor = { paid: 'success', pending: 'warning', failed: 'danger' };

export default function Sales() {
  const [sales, setSales] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/sales/')
      .then((res) => setSales(res.data))
      .catch((err) => setError(getError(err)));
  }, []);

  return (
    <>
      <h3 className='mb-3'>Sales history</h3>
      {error && <div className='alert alert-danger'>{error}</div>}
      <div className='table-responsive'>
        <table className='table table-hover align-middle'>
          <thead>
            <tr>
              <th>#</th>
              <th>Date</th>
              <th>Sold by</th>
              <th>Items</th>
              <th>Payment</th>
              <th>Status</th>
              <th className='text-end'>Total (KES)</th>
            </tr>
          </thead>
          <tbody>
            {sales.map((s) => (
              <tr key={s.id}>
                <td>{s.id}</td>
                <td>{new Date(s.created_at).toLocaleString()}</td>
                <td>{s.attendant_name}</td>
                <td>{s.items.map((i) => `${i.product_name} x${i.quantity}`).join(', ')}</td>
                <td>{s.payment_method}{s.mpesa_receipt ? ` (${s.mpesa_receipt})` : ''}</td>
                <td><span className={`badge text-bg-${statusColor[s.status]}`}>{s.status}</span></td>
                <td className='text-end'>{s.total_amount}</td>
              </tr>
            ))}
            {sales.length === 0 && (
              <tr><td colSpan={7} className='text-muted'>No sales yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}