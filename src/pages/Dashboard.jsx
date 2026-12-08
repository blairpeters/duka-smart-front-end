import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api, { getError } from '../api.js';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/dashboard/')
      .then((res) => setData(res.data))
      .catch((err) => setError(getError(err)));
  }, []);

  if (error) return <div className='alert alert-danger'>{error}</div>;
  if (!data) return <p>Loading dashboard...</p>;

  return (
    <>
      <h3 className='mb-4'>Dashboard</h3>

      <div className='row g-3 mb-4'>
        <div className='col-md-4'>
          <div className='card text-bg-success'>
            <div className='card-body'>
              <div>Sales today</div>
              <div className='fs-3 fw-bold'>KES {data.today_sales.toLocaleString()}</div>
            </div>
          </div>
        </div>
        <div className='col-md-4'>
          <div className='card text-bg-primary'>
            <div className='card-body'>
              <div>Profit today</div>
              <div className='fs-3 fw-bold'>KES {data.today_profit.toLocaleString()}</div>
            </div>
          </div>
        </div>
        <div className='col-md-4'>
          <div className={`card text-bg-${data.low_stock_count > 0 ? 'warning' : 'secondary'}`}>
            <div className='card-body'>
              <div>Low stock items</div>
              <div className='fs-3 fw-bold'>{data.low_stock_count}</div>
            </div>
          </div>
        </div>
      </div>

      <div className='card mb-4'>
        <div className='card-body'>
          <h5>Sales, last 7 days</h5>
          <ResponsiveContainer width='100%' height={260}>
            <BarChart data={data.chart}>
              <CartesianGrid strokeDasharray='3 3' />
              <XAxis dataKey='day' />
              <YAxis />
              <Tooltip />
              <Bar dataKey='total' fill='#198754' />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className='row g-3'>
        <div className='col-lg-6'>
          <div className='card h-100'>
            <div className='card-body'>
              <h5>Running low</h5>
              {data.low_stock_products.length === 0 && <p className='text-muted'>All products are well stocked.</p>}
              <ul className='list-group list-group-flush'>
                {data.low_stock_products.map((p) => (
                  <li key={p.id} className='list-group-item d-flex justify-content-between'>
                    <span>{p.name}</span>
                    <span className='badge text-bg-warning'>{p.quantity} left</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className='col-lg-6'>
          <div className='card h-100'>
            <div className='card-body'>
              <h5>Latest sales</h5>
              {data.recent_sales.length === 0 && <p className='text-muted'>No sales yet.</p>}
              <ul className='list-group list-group-flush'>
                {data.recent_sales.map((s) => (
                  <li key={s.id} className='list-group-item d-flex justify-content-between'>
                    <span>#{s.id} ({s.payment_method}, {s.status})</span>
                    <span>KES {s.total_amount}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}