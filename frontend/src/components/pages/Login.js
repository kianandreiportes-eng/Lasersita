import React, { useState } from 'react';
import { FaRegEye, FaRegEyeSlash } from 'react-icons/fa6';
import { RiAdminLine } from 'react-icons/ri';
//import './Login.css';

const LoginAdmin = ({ onLoginSuccess, onSwitchToUser }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const togglePasswordVisibility = () => setShowPassword((prev) => !prev);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch('http://localhost:3001/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (response.ok) {
        alert('Admin login successful');
        onLoginSuccess();
      } else {
        setError(data.error || 'Invalid credentials');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Server error. Please try again later.');
    }
  };

  return (
    <div className="login-container">
      <div className="login-image" />

      <div className="login-form-container">
        <form className="login-form" onSubmit={handleLogin} noValidate>
          <h2>
            <RiAdminLine style={{ verticalAlign: 'middle', marginRight: '8px' }} />
            Admin Access
          </h2>

          <div className="input-group">
            <input
              type="text"
              placeholder="Admin Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
            />
          </div>

          <div className="input-group password-group">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
            <button
              type="button"
              className="toggle-password-btn"
              onClick={togglePasswordVisibility}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <FaRegEyeSlash className="eye-icon" />
              ) : (
                <FaRegEye className="eye-icon" />
              )}
            </button>
          </div>

          {error && <p className="error-message">{error}</p>}

          <button type="submit" className="login-submit-btn">Login</button>

          <p className="login-note">Authorized resort administrators only.</p>

          <p className="toggle-role-text">
            Login as{' '}
            <span className="clickable" onClick={onSwitchToUser}>
              User
            </span>
          </p>
        </form>
      </div>
    </div>
  );
};

export default LoginAdmin;
