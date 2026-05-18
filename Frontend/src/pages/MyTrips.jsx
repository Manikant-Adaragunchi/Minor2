import React from 'react';
import TravelHistory from '../components/TravelHistory';

const MyTrips = () => {
  return (
    <div className="dashboard-container">
      <h2 style={{ marginBottom: '2rem' }}>My Saved Trips</h2>
      <TravelHistory />
    </div>
  );
};

export default MyTrips;
