import React from 'react';
import './Footer.css';
import { FaFacebookF, FaInstagram, FaTiktok } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="luxury-footer">
      <p>&copy; {new Date().getFullYear()} Lasersitacasita. All rights reserved.</p>
      
      <div className="footer-links">
        <a href="/privacy">Privacy Policy</a>
        <a href="/terms">Terms of Service</a>
        <a href="/contact">Contact Us</a>
      </div>

      <div className="social-icons">
        <a href="https://web.facebook.com/LaSersita" target="_blank" rel="noopener noreferrer">
          <FaFacebookF className="social-icon" />
        </a>
        <a href="https://www.instagram.com/lasersitacasitas_waterspa/?hl=en" target="_blank" rel="noopener noreferrer">
          <FaInstagram className="social-icon" />
        </a>
        <a href="https://www.tiktok.com/@lasersitacasitas_or.min" target="_blank" rel="noopener noreferrer">
          <FaTiktok className="social-icon" />
        </a>
      </div>
    </footer>
  );
};

export default Footer;
