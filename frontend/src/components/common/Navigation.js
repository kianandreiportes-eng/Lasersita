import React, { useContext } from 'react';
import { AuthContext } from '../auth/AuthContext';

const Navigation = () => {
  const { user, admin, logout } = useContext(AuthContext);

  return (
    <nav>
      <ul>
        <li><a href="/">Home</a></li>
        <li><a href="/rooms">Rooms</a></li>
        <li><a href="/waterspa">Water Spa</a></li>
        <li><a href="/restaurantmenu">Menu</a></li>

        {!user && !admin && (
          <>
            <li><a href="/login">Login</a></li>
            <li><a href="/signup">Sign Up</a></li>
          </>
        )}

        {user && (
          <>
            <li><a href="/bookinghistory">Booking History</a></li>
            <li><a href="/profile">Profile</a></li>
            <li><button onClick={logout}>Logout</button></li>
          </>
        )}

        {admin && (
          <>
            <li><a href="/adminpanel">Admin Panel</a></li>
            <li><button onClick={logout}>Logout</button></li>
          </>
        )}
      </ul>
    </nav>
  );
};

export default Navigation;
