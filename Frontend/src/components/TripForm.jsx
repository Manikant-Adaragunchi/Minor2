import { useState } from 'react';

const TripForm = ({ onSubmit }) => {
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [duration, setDuration] = useState('');
  const [travelers, setTravelers] = useState('');
  const [budget, setBudget] = useState('');
  const [preferences, setPreferences] = useState('');
  const [optimizeForBudget, setOptimizeForBudget] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!source.trim() || !destination.trim()) {
      alert('Please fill in both Starting Location and Destination.');
      return;
    }
    onSubmit({
      source: source.trim(),
      destination: destination.trim(),
      duration: parseInt(duration),
      travelers: parseInt(travelers),
      budget: parseInt(budget),
      preferences: preferences.split(',').map(p => p.trim()).filter(p => p),
      optimizeForBudget
    });
  };

  return (
    <div className="glass-container">
      <h3 style={{ marginBottom: '1.5rem', color: 'var(--text-primary)' }}>✈️ Plan Your Trip</h3>
      <form onSubmit={handleSubmit} className="trip-form-grid">
        <div className="form-group full-width">
          <label>🏠 Starting Location</label>
          <input
            type="text"
            className="glass-input"
            placeholder="e.g., Mumbai"
            value={source}
            onChange={(e) => setSource(e.target.value)}
            required
          />
        </div>
        <div className="form-group full-width">
          <label>📍 Destination</label>
          <input
            type="text"
            className="glass-input"
            placeholder="e.g., Goa, India"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label>📅 Duration (days)</label>
          <input
            type="number"
            min="1"
            className="glass-input"
            placeholder="5"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label>👥 Travelers</label>
          <input
            type="number"
            min="1"
            className="glass-input"
            placeholder="2"
            value={travelers}
            onChange={(e) => setTravelers(e.target.value)}
            required
          />
        </div>
        <div className="form-group full-width">
          <label>💰 Total Budget (₹ INR)</label>
          <input
            type="number"
            min="1"
            className="glass-input"
            placeholder="15000"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            required
          />
        </div>
        <div className="form-group full-width">
          <label>🎯 Preferences (comma separated)</label>
          <input
            type="text"
            className="glass-input"
            placeholder="Nature, Food, History"
            value={preferences}
            onChange={(e) => setPreferences(e.target.value)}
          />
        </div>
        <div className="form-group full-width" style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            <input
              type="checkbox"
              checked={optimizeForBudget}
              onChange={(e) => setOptimizeForBudget(e.target.checked)}
              style={{ width: '1.1rem', height: '1.1rem', cursor: 'pointer' }}
            />
            💡 Optimize for budget (free/low-cost activities)
          </label>
        </div>
        <div className="form-group full-width" style={{ marginTop: '1rem' }}>
          <button type="submit" className="glass-button">Generate AI Itinerary ✨</button>
        </div>
      </form>
    </div>
  );
};

export default TripForm;
