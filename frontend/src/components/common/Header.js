import React from 'react';
import './Header.css';

const Header = ({ setPage }) => {
  return (
    <header className="header">
      <div className="header-logo">
        <img src="/images/logo1.jpg" alt="Logo" className="logo-image" />
        <span>Lasersita Casita</span>
      </div>
      <nav className="navbar">
        <div className="nav-item" onClick={() => setPage('home')}>Home</div>
        <div className="nav-item" onClick={() => setPage('services')}>Rooms</div>
        <div className="nav-item" onClick={() => setPage('waterspa')}>Water Spa</div>
        <div className="nav-item" onClick={() => setPage('restaurant')}>Restaurant</div>
        <div className="nav-item" onClick={() => setPage('about')}>About Us</div>
        <div className="nav-item" onClick={() => setPage('loginAdmin')}>Login</div>
      </nav>
    </header>
  );
};

export default Header;
