import React, { useState } from 'react';
import axios from 'axios';
import { FaRegUser } from 'react-icons/fa';
import { FaRegEye, FaRegEyeSlash } from 'react-icons/fa6';
import './Login.css';

const UserLogin = ({ onLoginSuccess, onSwitchToAdmin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState('');
  const [consent, setConsent] = useState(false);

  // Modal states
  const [showTerms, setShowTerms] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);

  const togglePasswordVisibility = () => setShowPassword(prev => !prev);
  const resetForm = () => {
    setUsername('');
    setPassword('');
    setConfirmPassword('');
    setError('');
    setConsent(false);
  };

  // Password regex policy
  const passwordPolicy = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/;

  // Live password rule check
  const passwordRules = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[!@#$%^&*]/.test(password),
  };

  // --- Signup ---
  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');

    if (!consent) return setError('You must agree to the Terms & Privacy Policy.');
    if (password !== confirmPassword) return setError('Passwords do not match.');
    if (!passwordPolicy.test(password))
      return setError(
        'Password must be at least 8 characters and include uppercase, lowercase, number, and special character.'
      );

    try {
      const res = await axios.post('http://localhost:3001/api/user/signup', {
        username,
        password,
        consent,
      });

      if (res.data.success) {
        alert('Registration successful! You can now login.');
        setIsSignup(false);
        resetForm();
      } else {
        setError(res.data.message || 'Signup failed.');
      }
    } catch (err) {
      console.error('Signup error:', err);
      setError('Server error. Please try again later.');
    }
  };

  // --- Login ---
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const res = await axios.post('http://localhost:3001/api/user/login', {
        username,
        password,
      });

      if (res.data.success) {
        localStorage.setItem('user', JSON.stringify(res.data.user));
        onLoginSuccess();
        resetForm();
      } else {
        setError(res.data.message || 'Login failed.');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Invalid username or password.');
    }
  };

  return (
    <div className="login-container">
      <div className="login-image" />
      <div className="login-form-container">
        <form
          className="login-form"
          onSubmit={isSignup ? handleSignup : handleLogin}
        >
          <h2>
            {isSignup ? 'Create Account' : <><FaRegUser style={{ marginRight: 8 }} />User Login</>}
          </h2>

          {/* Username */}
          <div className="input-group">
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
              autoComplete="username"
            />
          </div>

          {/* Password */}
          <div className="input-group password-group">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              autoComplete={isSignup ? 'new-password' : 'current-password'}
            />
            <button
              type="button"
              className="toggle-password-btn"
              onClick={togglePasswordVisibility}
            >
              {showPassword ? <FaRegEyeSlash /> : <FaRegEye />}
            </button>
          </div>

          {/* Signup-only */}
          {isSignup && (
            <>
              {/* Confirm Password */}
              <div className="input-group password-group">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                />
              </div>

              {/* Password rules */}
              <div className="password-requirements">
                <p>Password must contain:</p>
                <ul>
                  <li className={passwordRules.length ? 'password-valid' : 'password-invalid'}>At least 8 characters</li>
                  <li className={passwordRules.upper ? 'password-valid' : 'password-invalid'}>One uppercase letter</li>
                  <li className={passwordRules.lower ? 'password-valid' : 'password-invalid'}>One lowercase letter</li>
                  <li className={passwordRules.number ? 'password-valid' : 'password-invalid'}>One number</li>
                  <li className={passwordRules.special ? 'password-valid' : 'password-invalid'}>One special character (!@#$%^&*)</li>
                </ul>
              </div>

              {/* Terms consent */}
              <div className="terms-container">
                <input
                  type="checkbox"
                  id="consent"
                  checked={consent}
                  onChange={e => setConsent(e.target.checked)}
                />
                <label htmlFor="consent">
                  I agree to the{' '}
                  <span className="link-text" onClick={() => setShowTerms(true)}>Terms & Conditions</span> and{' '}
                  <span className="link-text" onClick={() => setShowPrivacy(true)}>Privacy Policy</span>.
                </label>
              </div>
            </>
          )}

          {/* Error */}
          {error && <p className="error-message">{error}</p>}

          {/* Submit button */}
          <button type="submit" className="login-submit-btn">
            {isSignup ? 'Sign Up' : 'Login'}
          </button>

          {/* Toggle login/signup */}
          <p className="toggle-role-text">
            {isSignup ? (
              <>Already have an account? <span className="clickable" onClick={() => { setIsSignup(false); resetForm(); }}>Log in here</span></>
            ) : (
              <>Don't have an account? <span className="clickable" onClick={() => { setIsSignup(true); resetForm(); }}>Sign up here</span></>
            )}
          </p>

          {/* Switch to admin */}
          {!isSignup && (
            <p className="toggle-role-text">
              Login as <span className="clickable" onClick={onSwitchToAdmin}>Admin</span>
            </p>
          )}

          {/* Note */}
          <p className="login-note">
            {isSignup ? 'Create an account to book and manage reservations.' : 'Welcome, please log in to your account.'}
          </p>
        </form>
      </div>

      {/* Modal for Terms */}
      {showTerms && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Terms & Conditions</h3>
            <p>
              Welcome to our reservation system. By creating an account and using this platform, you agree to comply with the following terms:
            </p>
            <ul>
              <li><strong>Account Responsibility:</strong> You are responsible for maintaining the confidentiality of your login credentials. Sharing your account or password with others is strictly prohibited.</li>
              <li><strong>Accurate Information:</strong> All information provided during registration or booking (e.g., name, contact info, reservation details) must be accurate and up-to-date.</li>
              <li><strong>Reservation Conduct:</strong> Reservations must be made honestly and in good faith. Misuse of the system, fraudulent bookings, or attempts to bypass system rules may result in account suspension or termination.</li>
              <li><strong>System Access:</strong> You must not attempt to gain unauthorized access to other accounts, administrative functions, or any restricted areas of the system.</li>
              <li><strong>Modification of Terms:</strong> The system administrators reserve the right to update or modify these Terms & Conditions at any time. Continued use of the system after changes constitutes acceptance of the updated terms.</li>
            </ul>
            <p>
              By clicking “I Agree,” you acknowledge that you have read, understood, and accepted these Terms & Conditions.
            </p>
            <button onClick={() => setShowTerms(false)}>Close</button>
          </div>
        </div>
      )}

      {/* Modal for Privacy Policy */}
      {showPrivacy && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Privacy Policy</h3>
            <p>
              Your privacy is important to us. This Privacy Policy outlines how we collect, use, store, and protect your personal information in accordance with the Data Privacy Act of 2012 (RA 10173).
            </p>
            <ul>
              <li><strong>Data Collection:</strong> We collect personal information such as your username, email, booking details, and other information necessary for account creation and reservation management.</li>
              <li><strong>Password Security:</strong> Your password is securely hashed using industry-standard encryption before storage. We do not store passwords in plain text.</li>
              <li><strong>Data Usage:</strong> Collected data is used solely for managing your reservations, providing services, and improving user experience.</li>
              <li><strong>Data Sharing:</strong> Personal data will not be shared with third parties except when legally required or for system operations (e.g., payment processing, administrative purposes).</li>
              <li><strong>User Rights:</strong> You have the right to access, correct, or request deletion of your personal data. Requests can be submitted via our support channels.</li>
              <li><strong>Data Protection:</strong> We implement technical, administrative, and physical safeguards to protect your information against unauthorized access, disclosure, or misuse.</li>
            </ul>
            <p>
              By agreeing to this Privacy Policy, you consent to the collection, use, and secure processing of your information as described above.
            </p>
            <button onClick={() => setShowPrivacy(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserLogin;
