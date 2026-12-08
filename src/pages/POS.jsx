import { useEffect, useState } from 'react';
import api, { getError } from '../api.js';

export default function POS() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [method, setMethod] = useState('cash');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState(null);
  const [pendingSale, setPendingSale] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadProducts = async () => {
    try {
      const res = await api.get('/products/');
      setProducts(res.data);
    } catch (err) {
      setMessage({ type: 'danger', text: getError(err) });
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // While an M-Pesa sale is pending, ask the server every 3 seconds if it was paid
  useEffect(() => {
    if (!pendingSale || pendingSale.status !== 'pending') return;
    const timer = setInterval(async () => {
      try {
        const res = await api.get(`/sales/${pendingSale.id}/`);
        setPendingSale(res.data);
      } catch {
        // ignore a failed check and try again on the next tick
      }
    }, 3000);
    return () => clearInterval(timer);
  }, [pendingSale]);

  // React to the sale finishing
  useEffect(() => {
    if (!pendingSale) return;
    if (pendingSale.status === 'paid') {
      setMessage({ type: 'success', text: `M-Pesa payment received. Receipt: ${pendingSale.mpesa_receipt}` });
      setCart([]);
      setPendingSale(null);
      loadProducts();
    } else if (pendingSale.status === 'failed') {
      setMessage({ type: 'danger', text: 'Payment failed or was cancelled. No stock was removed.' });
      setPendingSale(null);
    }
  }, [pendingSale]);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.quantity) return prev;
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const changeQty = (id, qty) => {
    setCart((prev) =>
      prev.map((i) =>
        i.product.id === id
          ? { ...i, quantity: Math.max(1, Math.min(qty, i.product.quantity)) }
          : i
      )
    );
  };

  const removeItem = (id) => setCart((prev) => prev.filter((i) => i.product.id !== id));

  const total = cart.reduce((sum, i) => sum + i.quantity * Number(i.product.selling_price), 0);

  const checkout = async () => {
    setBusy(true);
    setMessage(null);
    try {
      const res = await api.post('/sales/', {
        items: cart.map((i) => ({ product: i.product.id, quantity: i.quantity })),
        payment_method: method,
        customer_phone: phone,
      });
      if (method === 'cash') {
        setMessage({ type: 'success', text: `Sale #${res.data.id} completed. Total: KES ${res.data.total_amount}` });
        setCart([]);
        loadProducts();
      } else {
        setPendingSale(res.data);
      }
    } catch (err) {
      setMessage({ type: 'danger', text: getError(err) });
    } finally {
      setBusy(false);
    }
  };

  const simulatePayment = async () => {
    try {
      const res = await api.post(`/sales/${pendingSale.id}/simulate-payment/`);
      setPendingSale(res.data);
    } catch (err) {
      setMessage({ type: 'danger', text: getError(err) });
    }
  };

  const filtered = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));
  const isSimulated = pendingSale && pendingSale.checkout_request_id.startsWith('SIMULATED');

  return (
    <div className='row g-4'>
      <div className='col-lg-7'>
        <h4>Point of Sale</h4>
        <input className='form-control mb-3' placeholder='Search product...' value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className='list-group'>
          {filtered.map((p) => (
            <div key={p.id} className='list-group-item d-flex justify-content-between align-items-center'>
              <div>
                <div className='fw-semibold'>{p.name}</div>
                <small className='text-muted'>KES {p.selling_price} | In stock: {p.quantity}</small>
              </div>
              <button className='btn btn-sm btn-success' disabled={p.quantity === 0 || !!pendingSale} onClick={() => addToCart(p)}>
                Add
              </button>
            </div>
          ))}
          {filtered.length === 0 && <div className='list-group-item text-muted'>No products found.</div>}
        </div>
      </div>

      <div className='col-lg-5'>
        <div className='card'>
          <div className='card-body'>
            <h5>Cart</h5>

            {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}
            {cart.length === 0 && <p className='text-muted'>Cart is empty.</p>}

            {cart.map((item) => (
              <div key={item.product.id} className='d-flex align-items-center justify-content-between mb-2'>
                <div className='me-2'>
                  <div>{item.product.name}</div>
                  <small className='text-muted'>KES {item.product.selling_price} each</small>
                </div>
                <div className='d-flex align-items-center'>
                  <input
                    type='number'
                    className='form-control form-control-sm me-2'
                    style={{ width: 70 }}
                    min='1'
                    max={item.product.quantity}
                    value={item.quantity}
                    disabled={!!pendingSale}
                    onChange={(e) => changeQty(item.product.id, Number(e.target.value))}
                  />
                  <button className='btn btn-sm btn-outline-danger' disabled={!!pendingSale} onClick={() => removeItem(item.product.id)}>X</button>
                </div>
              </div>
            ))}

            <hr />
            <div className='d-flex justify-content-between fs-5 fw-bold mb-3'>
              <span>Total</span>
              <span>KES {total.toLocaleString()}</span>
            </div>

            <label className='form-label'>Payment method</label>
            <select className='form-select mb-3' value={method} disabled={!!pendingSale} onChange={(e) => setMethod(e.target.value)}>
              <option value='cash'>Cash</option>
              <option value='mpesa'>M-Pesa</option>
            </select>

            {method === 'mpesa' && (
              <input className='form-control mb-3' placeholder='Customer phone e.g. 0712345678' value={phone} disabled={!!pendingSale} onChange={(e) => setPhone(e.target.value)} />
            )}

            <button className='btn btn-success w-100' disabled={cart.length === 0 || busy || !!pendingSale} onClick={checkout}>
              {busy ? 'Processing...' : method === 'cash' ? 'Complete cash sale' : 'Send M-Pesa request'}
            </button>

            {pendingSale && (
              <div className='alert alert-warning mt-3 mb-0'>
                <div className='spinner-border spinner-border-sm me-2'></div>
                Waiting for the customer to enter their M-Pesa PIN...
                {isSimulated && (
                  <div className='mt-2'>
                    <small>Simulation mode is on.</small>
                    <button className='btn btn-sm btn-dark ms-2' onClick={simulatePayment}>Simulate customer paid</button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}