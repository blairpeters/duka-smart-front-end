import { useEffect, useState } from 'react';
import api, { getError } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const emptyForm = {
  name: '',
  category: '',
  buying_price: '',
  selling_price: '',
  quantity: 0,
  low_stock_level: 5,
};

export default function Products() {
  const { user } = useAuth();
  const isOwner = user.role === 'owner';

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(null); // null means the form is hidden
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const loadProducts = async (term = '') => {
    try {
      const res = await api.get('/products/', { params: { search: term } });
      setProducts(res.data);
    } catch (err) {
      setError(getError(err));
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    loadProducts(e.target.value);
  };

  const openAdd = () => {
    setForm(emptyForm);
    setEditingId(null);
    setError('');
  };

  const openEdit = (p) => {
    setForm({
      name: p.name,
      category: p.category,
      buying_price: p.buying_price,
      selling_price: p.selling_price,
      quantity: p.quantity,
      low_stock_level: p.low_stock_level,
    });
    setEditingId(p.id);
    setError('');
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api.put(`/products/${editingId}/`, form);
      } else {
        await api.post('/products/', form);
      }
      setForm(null);
      loadProducts(search);
    } catch (err) {
      setError(getError(err));
    }
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete ${p.name}?`)) return;
    try {
      await api.delete(`/products/${p.id}/`);
      loadProducts(search);
    } catch (err) {
      setError(getError(err));
    }
  };

  return (
    <>
      <div className='d-flex justify-content-between align-items-center mb-3'>
        <h3 className='mb-0'>Products</h3>
        {isOwner && <button className='btn btn-success' onClick={openAdd}>+ Add product</button>}
      </div>

      {error && <div className='alert alert-danger'>{error}</div>}

      {form && (
        <div className='card mb-4'>
          <div className='card-body'>
            <h5>{editingId ? 'Edit product' : 'New product'}</h5>
            <form onSubmit={handleSubmit} className='row g-3'>
              <div className='col-md-6'>
                <label className='form-label'>Name</label>
                <input className='form-control' name='name' value={form.name} onChange={handleChange} required />
              </div>
              <div className='col-md-6'>
                <label className='form-label'>Category</label>
                <input className='form-control' name='category' value={form.category} onChange={handleChange} />
              </div>
              <div className='col-md-3'>
                <label className='form-label'>Buying price (KES)</label>
                <input className='form-control' type='number' step='0.01' min='0' name='buying_price' value={form.buying_price} onChange={handleChange} required />
              </div>
              <div className='col-md-3'>
                <label className='form-label'>Selling price (KES)</label>
                <input className='form-control' type='number' step='0.01' min='0' name='selling_price' value={form.selling_price} onChange={handleChange} required />
              </div>
              <div className='col-md-3'>
                <label className='form-label'>Quantity in stock</label>
                <input className='form-control' type='number' min='0' name='quantity' value={form.quantity} onChange={handleChange} required />
              </div>
              <div className='col-md-3'>
                <label className='form-label'>Low stock level</label>
                <input className='form-control' type='number' min='0' name='low_stock_level' value={form.low_stock_level} onChange={handleChange} required />
              </div>
              <div className='col-12'>
                <button className='btn btn-success me-2'>Save</button>
                <button type='button' className='btn btn-outline-secondary' onClick={() => setForm(null)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <input className='form-control mb-3' placeholder='Search products...' value={search} onChange={handleSearch} />

      <div className='table-responsive'>
        <table className='table table-hover align-middle'>
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              {isOwner && <th>Buying</th>}
              <th>Selling</th>
              <th>Stock</th>
              {isOwner && <th></th>}
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className={p.is_low_stock ? 'table-warning' : ''}>
                <td>{p.name}</td>
                <td>{p.category}</td>
                {isOwner && <td>{p.buying_price}</td>}
                <td>{p.selling_price}</td>
                <td>
                  {p.quantity} {p.is_low_stock && <span className='badge text-bg-warning ms-1'>Low</span>}
                </td>
                {isOwner && (
                  <td className='text-end'>
                    <button className='btn btn-sm btn-outline-primary me-2' onClick={() => openEdit(p)}>Edit</button>
                    <button className='btn btn-sm btn-outline-danger' onClick={() => handleDelete(p)}>Delete</button>
                  </td>
                )}
              </tr>
            ))}
            {products.length === 0 && (
              <tr><td colSpan={6} className='text-muted'>No products yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}