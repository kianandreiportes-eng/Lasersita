import React, { useEffect, useState } from 'react';
import './WaterSpa.css';
import WaterSpaBooking from './WaterSpaBookingForm';

function WaterSpa() {
  const [spaServices, setSpaServices] = useState([]);
  const [showBooking, setShowBooking] = useState(false);
  const [selectedService, setSelectedService] = useState(null);

  useEffect(() => {
    fetch('http://localhost:3001/api/waterspa')
      .then((res) => res.json())
      .then((data) => setSpaServices(data))
      .catch((err) => console.error('Error fetching spa services:', err));
  }, []);

  // Function to get image URL safely
  const getServiceImage = (field) => {
    try {
      const parsed = typeof field === 'string' ? JSON.parse(field) : field;
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed[0].startsWith('http')
          ? parsed[0]
          : `http://localhost:3001/uploads/${parsed[0]}`;
      } else if (typeof parsed === 'string') {
        return parsed.startsWith('http')
          ? parsed
          : `http://localhost:3001/uploads/${parsed}`;
      }
    } catch {
      if (typeof field === 'string') {
        return field.startsWith('http')
          ? field
          : `http://localhost:3001/uploads/${field}`;
      }
    }
    return '/images/default-spa.jpg';
  };

  if (showBooking && selectedService) {
    return (
      <WaterSpaBooking
        service={selectedService}
        onBack={() => {
          setShowBooking(false);
          setSelectedService(null);
        }}
      />
    );
  }

  return (
    <div className="spa-container">
      <h1 className="spa-title">Luxury Water Spa</h1>
      <div className="spa-content">
        <img src="/images/spa1.jpg" alt="Water Spa" className="spa-image" />
        <p className="spa-description">
          Step into a sanctuary of serenity...
        </p>

        <div className="spa-services">
          {spaServices.map((service) => (
            <div key={service.id} className="spa-service-card">
              <img
                src={getServiceImage(service.image_url)}
                alt={service.service_name}
                className="spa-service-image"
              />
              <div className="spa-service-info">
                <h3 className="service-name">{service.service_name}</h3>
                <p className="service-description">{service.description}</p>
                <div className="service-footer">
                  <span className="service-price">
                    ₱{parseFloat(service.price).toFixed(2)}
                  </span>
                  <button
                    className="book-now-btn"
                    onClick={() => {
                      setSelectedService(service);
                      setShowBooking(true);
                    }}
                  >
                    Book Now
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default WaterSpa;
