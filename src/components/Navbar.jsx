import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Hotel, UserCircle, LogOut } from 'lucide-react';
import { useHotel } from '../context/HotelContext';

const Navbar = () => {
  const { currentUser, logoutManager } = useHotel();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logoutManager();
    navigate('/');
  };

  return (
    <nav className="navbar glass">
      <Link to="/" className="nav-brand">
        <Hotel size={28} className="text-primary-color" />
        LuxeStay
      </Link>
      <div className="nav-links">
        <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
          Home
        </Link>
        {currentUser === 'manager' ? (
          <>
            <Link to="/manager/dashboard" className={`nav-link ${location.pathname === '/manager/dashboard' ? 'active' : ''}`}>
              Dashboard
            </Link>
            <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '0.5rem 1rem' }}>
              <LogOut size={18} /> Logout
            </button>
          </>
        ) : (
          <Link to="/manager/login" className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>
            <UserCircle size={18} /> Manager Login
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
