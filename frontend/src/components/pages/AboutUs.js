import React from 'react';
import './AboutUs.css';

const AboutUs = () => {
  return (
    <div className="about-container">
      <div className="about-title">About Lasersitacasita Resort</div>
      <div className="about-content">
        <img src="/images/3.jpg" alt="Resort View" className="about-image" />
        <div className="about-text">
          <h3>Experience Elegance & Comfort</h3>
          <p>
            Welcome to Lasersitacasita, a luxury resort and fine dining destination by the beach.
            We take pride in offering our guests a tranquil escape with world-class amenities,
            relaxing spa treatments, and unforgettable cuisine.
          </p>
          <p>
            Nestled in a serene coastal location, we combine the charm of nature with premium
            hospitality and an unforgettable stay for every guest.
          </p>
        </div>
      </div>

      <div className="about-map">
        <div className="map-title">📍 Find Us Here</div>
        <iframe
          title="Resort Location"
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3876.166253443904!2d121.0528!3d14.5403!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3397c9cf1f383cbd%3A0x123456789abcdef!2sLasersitacasita%20Beach%20Resort!5e0!3m2!1sen!2sph!4v1685030302320!5m2!1sen!2sph"
          width="100%"
          height="350"
          style={{ border: 0 }}
          allowFullScreen=""
          loading="lazy"
        ></iframe>
      </div>
    </div>
  );
};

export default AboutUs;
