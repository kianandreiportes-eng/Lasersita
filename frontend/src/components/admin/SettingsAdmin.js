import React, { useState } from 'react';
import './SettingsAdmin.css';

const SettingsAdmin = () => {
  const [resortName, setResortName] = useState('Lasersita Casita');
  const [logoPreview, setLogoPreview] = useState('/images/logo1.jpg');

  const handleNameChange = (e) => {
    setResortName(e.target.value);
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setLogoPreview(imageUrl);
    }
  };

  return (
    <div className="settings-container">
      <h2>System Settings</h2>

      <div className="form-group">
        <label>Resort Name:</label>
        <input type="text" value={resortName} onChange={handleNameChange} />
      </div>

      <div className="form-group">
        <label>Change Logo:</label>
        <input type="file" accept="image/*" onChange={handleLogoChange} />
        <img src={logoPreview} alt="Preview" className="logo-preview" />
      </div>

      <button 
        className="save-button"
        onClick={() => alert('Settings saved (not yet connected to backend).')}
      >
        Save Settings
      </button>
    </div>
  );
};

export default SettingsAdmin;
