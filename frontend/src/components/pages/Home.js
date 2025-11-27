import React from 'react';
import './Home.css';

const Home = () => {
  return (
    <div className="home-container">
      <video autoPlay loop className="bg-video">
        <source src="/videos/back.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      <div className="hero-section">
        <h1>Welcome to Lasersita Casita</h1>
        <p>Experience luxury, tranquility, and world-class service by the beach.</p>
        <button className="explore-btn">Explore Now</button>
      </div>
    </div>
  );
};

export default Home;
