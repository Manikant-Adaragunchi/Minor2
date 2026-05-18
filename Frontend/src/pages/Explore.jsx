import React from 'react';
import DynamicImage from '../components/DynamicImage';

const Explore = () => {
  const destinations = [
    { name: 'Bali, Indonesia', imageQuery: 'Bali tourism landscape' },
    { name: 'Kyoto, Japan', imageQuery: 'Kyoto temple cherry blossoms' },
    { name: 'Paris, France', imageQuery: 'Paris Eiffel Tower sunset' },
    { name: 'Rome, Italy', imageQuery: 'Rome Colosseum' },
    { name: 'Santorini, Greece', imageQuery: 'Santorini Greece view' },
    { name: 'New York City', imageQuery: 'New York skyline' },
  ];

  return (
    <div className="dashboard-container">
      <h2 style={{ marginBottom: '2rem' }}>Explore Popular Destinations</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
        {destinations.map((dest, i) => (
          <div key={i} className="glass-container activity-card" style={{ padding: 0 }}>
            <DynamicImage query={dest.imageQuery} fallback="city" height="250px" className="activity-image" />
            <div style={{ padding: '1.5rem', textAlign: 'center' }}>
              <h3>{dest.name}</h3>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Explore;
