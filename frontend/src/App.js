import React, { useState, useEffect } from 'react';
import './App.css';
import Header from './components/common/Header';
import Footer from './components/common/Footer';

import Home from './components/pages/Home';
import Services from './components/pages/Rooms';
import WaterSpa from './components/pages/WaterSpa';
import RestaurantMenu from './components/pages/RestaurantMenu';
import AboutUs from './components/pages/AboutUs';
import UserLogin from './components/pages/UserLogin';
import Login from './components/pages/Login';
import Booking from './components/pages/Booking';
import Payment from './components/pages/Payment';
import PaymentSuccess from './components/pages/PaymentSuccess';

import AdminPanel from './components/admin/AdminPanel';
import UserDashboard from './components/user/UserDashboard';

function App() {
  const [page, setPage] = useState('home');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [userLoggedIn, setUserLoggedIn] = useState(false);
  const [bookingData, setBookingData] = useState(null);

  // On app mount, check if user data exists in localStorage and restore login & page
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      console.log('User found in localStorage, auto-login');
      setUserLoggedIn(true);
    }
  }, []);

  // When userLoggedIn changes, navigate to userDashboard page
  useEffect(() => {
    if (userLoggedIn) {
      setPage('userDashboard');
    }
  }, [userLoggedIn]);

  // Listen to custom "setPage" events from UserDashboard
  useEffect(() => {
    const handlePageChange = (e) => {
      if (e.detail) setPage(e.detail);
    };
    window.addEventListener("setPage", handlePageChange);
    return () => window.removeEventListener("setPage", handlePageChange);
  }, []);

  const handleLogout = () => {
    console.log('Logging out user and admin');
    setUserLoggedIn(false);
    setIsAdminLoggedIn(false);
    setPage('home');
    setBookingData(null);
    localStorage.removeItem('user');
  };

  if (isAdminLoggedIn) {
    return <AdminPanel onLogout={handleLogout} />;
  }

  const renderPage = () => {
    console.log('Rendering page:', page);
    if (page === 'booking' && !userLoggedIn) {
      return (
        <UserLogin
          onLoginSuccess={() => {
            console.log('User login success from booking redirect');
            setUserLoggedIn(true);
          }}
          onSwitchToAdmin={() => setPage('loginAdmin')}
        />
      );
    }

    switch (page) {
      case 'services':
        return <Services />;
      case 'waterspa':
        return <WaterSpa />;
      case 'restaurant':
        return <RestaurantMenu />;
      case 'about':
        return <AboutUs />;
      case 'booking':
        return (
          <Booking
            selectedRoom={bookingData?.selectedRoom || null}
            onBack={() => setPage('services')}
            onProceedToPayment={(data) => {
              setBookingData(data);
              setPage('payment');
            }}
          />
        );
      case 'payment':
        if (!bookingData) {
          setPage('home');
          return null;
        }
        return (
          <Payment
            bookingData={bookingData}
            onBack={() => setPage('booking')}
            onSuccess={() => setPage('paymentSuccess')}
          />
        );
      case 'paymentSuccess':
        return <PaymentSuccess onBackHome={() => setPage('home')} />;
      case 'loginUser':
        return (
          <UserLogin
            onLoginSuccess={() => {
              console.log('User login success');
              setUserLoggedIn(true);
            }}
            onSwitchToAdmin={() => setPage('loginAdmin')}
          />
        );
      case 'loginAdmin':
        return (
          <Login
            onLoginSuccess={() => {
              console.log('Admin login success');
              setIsAdminLoggedIn(true);
            }}
            onSwitchToUser={() => setPage('loginUser')}
          />
        );
      case 'userDashboard':
        return <UserDashboard onLogout={handleLogout} />;
      default:
        return <Home />;
    }
  };

  return (
    <>
      {page !== 'userDashboard' && (
        <Header
          setPage={setPage}
          userLoggedIn={userLoggedIn}
          isAdminLoggedIn={isAdminLoggedIn}
          onLogout={handleLogout}
        />
      )}

      <main style={{ minHeight: '80vh' }}>{renderPage()}</main>

      {page !== 'userDashboard' && <Footer />}
    </>
  );
}

export default App;
