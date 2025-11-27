import React, { useState } from 'react';
import { 
  MdOutlineAdminPanelSettings, 
  MdOutlineRoomService, 
  MdMenuBook, 
  MdOutlineBedroomParent 
} from 'react-icons/md';
import { TbBrandBooking } from 'react-icons/tb';
import { IoWaterSharp } from 'react-icons/io5';
import { FaRegUser } from 'react-icons/fa';
import { FaMoneyBillWave } from 'react-icons/fa6'; // Icon for Payments

import './AdminPanel.css';
import RoomsAdmin from './RoomsAdmin';
import RestaurantAdmin from './RestaurantAdmin';
import BookingsAdmin from './BookingsAdmin';
import WaterSpaAdmin from './WaterSpaAdmin';
import SpaBookings from './SpaBookings';
import UsersAdmin from './UsersAdmin';
import RoomServiceAdmin from './RoomServiceAdmin';
import SettingsAdmin from './SettingsAdmin';
import AdminPayments from './AdminPayments'; // ✅ Added Payments Component

const AdminPanel = ({ onLogout }) => {
  const [activeSection, setActiveSection] = useState('rooms');

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      onLogout();
    }
  };

  const getButtonStyle = (section) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    color: activeSection === section ? '#000' : '#333',
    backgroundColor: activeSection === section ? '#ddd' : 'transparent',
  });

  const getIconColor = (section) => (activeSection === section ? '#000' : '#333');

  return (
    <div className="admin-panel">
      <header className="admin-header">
        <div 
          className="logo-title-container" 
          onClick={() => setActiveSection('settings')} 
          style={{ cursor: 'pointer' }}
        >
          <img src="/images/logo1.jpg" alt="Logo" className="logo-image" />
          <div className="logo-texts">
            <span className="logo-name">Lasersita Casita</span>
            <h1 className="admin-title">
              <MdOutlineAdminPanelSettings
                style={{ verticalAlign: 'middle', marginRight: '8px' }}
                size={28}
              />
              Admin Panel
            </h1>
          </div>
        </div>

        <button className="logout-button" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <div className="admin-body">
        <nav className="admin-nav">
          <button
            className={`nav-button ${activeSection === 'rooms' ? 'active' : ''}`}
            onClick={() => setActiveSection('rooms')}
            style={getButtonStyle('rooms')}
          >
            <MdOutlineBedroomParent size={20} color={getIconColor('rooms')} />
            Rooms
          </button>

          <button
            className={`nav-button ${activeSection === 'restaurant' ? 'active' : ''}`}
            onClick={() => setActiveSection('restaurant')}
            style={getButtonStyle('restaurant')}
          >
            <MdMenuBook size={20} color={getIconColor('restaurant')} />
            Restaurant Menu
          </button>

          <button
            className={`nav-button ${activeSection === 'bookings' ? 'active' : ''}`}
            onClick={() => setActiveSection('bookings')}
            style={getButtonStyle('bookings')}
          >
            <TbBrandBooking size={20} color={getIconColor('bookings')} />
            Bookings
          </button>

          <button
            className={`nav-button ${activeSection === 'waterspa' ? 'active' : ''}`}
            onClick={() => setActiveSection('waterspa')}
            style={getButtonStyle('waterspa')}
          >
            <IoWaterSharp size={20} color={getIconColor('waterspa')} />
            WaterSpa
          </button>

          <button
            className={`nav-button ${activeSection === 'spabookings' ? 'active' : ''}`}
            onClick={() => setActiveSection('spabookings')}
            style={getButtonStyle('spabookings')}
          >
            <TbBrandBooking size={20} color={getIconColor('spabookings')} />
            Spa Bookings
          </button>

          <button
            className={`nav-button ${activeSection === 'users' ? 'active' : ''}`}
            onClick={() => setActiveSection('users')}
            style={getButtonStyle('users')}
          >
            <FaRegUser size={20} color={getIconColor('users')} />
            Users
          </button>

          <button
            className={`nav-button ${activeSection === 'roomservice' ? 'active' : ''}`}
            onClick={() => setActiveSection('roomservice')}
            style={getButtonStyle('roomservice')}
          >
            <MdOutlineRoomService size={20} color={getIconColor('roomservice')} />
            Room Service Orders
          </button>

          <button
            className={`nav-button ${activeSection === 'payments' ? 'active' : ''}`}
            onClick={() => setActiveSection('payments')}
            style={getButtonStyle('payments')}
          >
            <FaMoneyBillWave size={20} color={getIconColor('payments')} />
            Payments
          </button>
        </nav>

        <section className="admin-content">
          {activeSection === 'rooms' && <RoomsAdmin />}
          {activeSection === 'restaurant' && <RestaurantAdmin />}
          {activeSection === 'bookings' && <BookingsAdmin />}
          {activeSection === 'waterspa' && <WaterSpaAdmin />}
          {activeSection === 'spabookings' && <SpaBookings />}
          {activeSection === 'users' && <UsersAdmin />}
          {activeSection === 'roomservice' && <RoomServiceAdmin />}
          {activeSection === 'payments' && <AdminPayments />}
          {activeSection === 'settings' && <SettingsAdmin />}
        </section>
      </div>
    </div>
  );
};

export default AdminPanel;
