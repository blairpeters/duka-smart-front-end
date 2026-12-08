import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { useAuth } from './context/AuthContext.jsx';
import Attendants from './pages/Attendants.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Login from './pages/Login.jsx';
import POS from './pages/POS.jsx';
import Products from './pages/Products.jsx';
import Register from './pages/Register.jsx';
import Sales from './pages/Sales.jsx';

function Home() {
  const { user } = useAuth();
  return <Navigate to={user.role === 'owner' ? '/dashboard' : '/pos'} replace />;
}

export default function App() {
  const { user } = useAuth();

  return (
    <>
      {user && <Navbar />}
      <div className='container py-4'>
        <Routes>
          <Route path='/login' element={<Login />} />
          <Route path='/register' element={<Register />} />
          <Route path='/' element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path='/dashboard' element={<ProtectedRoute ownerOnly><Dashboard /></ProtectedRoute>} />
          <Route path='/pos' element={<ProtectedRoute><POS /></ProtectedRoute>} />
          <Route path='/products' element={<ProtectedRoute><Products /></ProtectedRoute>} />
          <Route path='/sales' element={<ProtectedRoute><Sales /></ProtectedRoute>} />
          <Route path='/attendants' element={<ProtectedRoute ownerOnly><Attendants /></ProtectedRoute>} />
          <Route path='*' element={<Navigate to='/' replace />} />
        </Routes>
      </div>
    </>
  );
}