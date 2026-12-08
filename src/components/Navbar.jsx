import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isOwner = user.role === 'owner';

  const linkClass = ({ isActive }) => 'nav-link' + (isActive ? ' active fw-bold' : '');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className='navbar navbar-dark bg-success'>
      <div className='container d-flex flex-wrap align-items-center gap-3'>
        <span className='navbar-brand mb-0'>Duka Smart</span>
        <ul className='navbar-nav flex-row flex-wrap gap-3 me-auto'>
          {isOwner && (
            <li className='nav-item'><NavLink className={linkClass} to='/dashboard'>Dashboard</NavLink></li>
          )}
          <li className='nav-item'><NavLink className={linkClass} to='/pos'>Point of Sale</NavLink></li>
          <li className='nav-item'><NavLink className={linkClass} to='/products'>Products</NavLink></li>
          <li className='nav-item'><NavLink className={linkClass} to='/sales'>Sales</NavLink></li>
          {isOwner && (
            <li className='nav-item'><NavLink className={linkClass} to='/attendants'>Attendants</NavLink></li>
          )}
        </ul>
        <span className='text-white small'>{user.shop_name} ({user.username})</span>
        <button className='btn btn-sm btn-light' onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
}