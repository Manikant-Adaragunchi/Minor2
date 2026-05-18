import { useState, useEffect } from 'react';
import api from '../services/api';
import TransportOptions from './TransportOptions';
import HotelCard from './HotelCard';
import DynamicImage from './DynamicImage';
import TrustBadge from './TrustBadge';
import BudgetDashboard from './BudgetDashboard';


const ItineraryDisplay = ({ data, requestData }) => {
  const [saving, setSaving] = useState(false);
  const [hotels, setHotels] = useState([]);
  const [loadingHotels, setLoadingHotels] = useState(false);

  useEffect(() => {
    if (!data?.tripSummary?.destination) return;
    
    const fetchHotels = async () => {
      setLoadingHotels(true);
      try {
        const response = await api.get(`/hotels/${data.tripSummary.destination}`);
        setHotels(response.data);
      } catch (error) {
        console.error('Error fetching hotels:', error);
      } finally {
        setLoadingHotels(false);
      }
    };

    fetchHotels();
  }, [data]);

  const handleSaveTrip = async () => {
    if (!requestData) return;
    setSaving(true);
    try {
      await api.post('/trips/save', {
        source: requestData.source,
        destination: requestData.destination,
        duration: requestData.duration,
        budget: requestData.budget,
        itineraryData: data
      });
      alert('Trip saved to history successfully!');
    } catch (error) {
      console.error('Error saving trip:', error);
      alert('Failed to save trip.');
    } finally {
      setSaving(false);
    }
  };

  if (!data) return null;

  const { tripSummary, itinerary } = data;

  return (
    <div className="itinerary-display">
      <div className="glass-container summary-card" style={{ padding: 0, overflow: 'hidden' }}>
        <DynamicImage 
          query={`Beautiful scenery of ${tripSummary.destination}`}
          fallback="city"
          width="100%"
          height="400px"
          className="destination-banner"
        />
        <div style={{ padding: '2rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <div className="summary-details">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '1.1rem', background: 'rgba(255,255,255,0.08)', padding: '0.3rem 0.8rem', borderRadius: '999px' }}>{requestData?.source || tripSummary.source || '...'}</span>
              <span style={{ fontSize: '1.2rem', color: 'var(--accent-color)' }}>→</span>
              <span style={{ fontSize: '1.1rem', background: 'rgba(59,130,246,0.15)', padding: '0.3rem 0.8rem', borderRadius: '999px', color: 'var(--accent-color)' }}>{tripSummary.destination}</span>
            </div>
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
              {tripSummary.totalDays} Days • {requestData?.travelers || 1} Traveler(s) • {tripSummary.generalSafetyTip || "Safe travels!"}
            </p>
          </div>
          <div className="summary-cost" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', minWidth: '320px', background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.75rem' }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Cost</div>
                <div style={{ fontSize: '1.75rem', fontWeight: 'bold', lineHeight: 1 }}>₹{(tripSummary.totalCost || 0).toLocaleString('en-IN')}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Per Person</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 'bold', lineHeight: 1 }}>₹{(tripSummary.costPerPerson || 0).toLocaleString('en-IN')}</div>
              </div>
            </div>
            {tripSummary.costBreakdown && (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2rem' }}>
                  <span style={{ fontSize: '1.2rem' }}>🏨</span>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.7rem', textTransform: 'uppercase' }}>Stay</span>
                  <strong>${tripSummary.costBreakdown.stay}</strong>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2rem' }}>
                  <span style={{ fontSize: '1.2rem' }}>✈️</span>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.7rem', textTransform: 'uppercase' }}>Transport</span>
                  <strong>${tripSummary.costBreakdown.transport}</strong>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2rem' }}>
                  <span style={{ fontSize: '1.2rem' }}>🍔</span>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.7rem', textTransform: 'uppercase' }}>Food</span>
                  <strong>${tripSummary.costBreakdown.food}</strong>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2rem' }}>
                  <span style={{ fontSize: '1.2rem' }}>🎟️</span>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.7rem', textTransform: 'uppercase' }}>Activities</span>
                  <strong>${tripSummary.costBreakdown.activities}</strong>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '1.5rem' }}>
        <TrustBadge icon="✨" text="AI Generated using Google Gemini" tooltip="This itinerary was dynamically created using Google Gemini's advanced AI models based on your preferences." />
        <TrustBadge icon="📸" text="Images powered by Pexels API" tooltip="High-quality, royalty-free images fetched dynamically to match your destinations." />
      </div>

      <TransportOptions source={requestData?.source} destination={tripSummary.destination} />

      {/* Hotels Section */}
      <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem', marginTop: '2rem' }}>
        Recommended Hotels in {tripSummary.destination}
      </h3>
      
      {loadingHotels ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-container skeleton-pulse" style={{ height: '350px', display: 'flex', flexDirection: 'column', padding: 0 }}>
              <div style={{ width: '100%', height: '14rem', background: 'var(--glass-border)' }}></div>
              <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ width: '60%', height: '24px', background: 'var(--glass-border)', marginBottom: '8px', borderRadius: '4px' }}></div>
                  <div style={{ width: '40%', height: '16px', background: 'var(--glass-border)', marginBottom: '16px', borderRadius: '4px' }}></div>
                  <div style={{ width: '30%', height: '16px', background: 'var(--glass-border)', marginBottom: '8px', borderRadius: '4px' }}></div>
                </div>
                <div style={{ alignSelf: 'flex-end', width: '30%', height: '36px', background: 'var(--glass-border)', borderRadius: '4px' }}></div>
              </div>
            </div>
          ))}
        </div>
      ) : (!hotels || hotels.length === 0) ? (
        <div className="glass-container" style={{ padding: '1.5rem', textAlign: 'center', marginBottom: '2rem' }}>
          <p>Live hotel data is currently unavailable. Please proceed with your trip planning.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          {hotels.map(hotel => (
            <HotelCard key={hotel.id} hotel={hotel} destination={tripSummary.destination} />
          ))}
        </div>
      )}

      <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem', marginTop: '2rem' }}>
        Daily Itinerary
      </h3>

      {itinerary.map((dayData, index) => (
        <div key={index} className="day-card glass-container" style={{ padding: '1.5rem' }}>
          <div className="day-header">
            <h3>Day {dayData.day}</h3>
            <span>{dayData.theme}</span>
          </div>

          <div className="activity-grid">
            {dayData.activities && dayData.activities.map((activity, actIdx) => (
              <div key={`${index}-${actIdx}`} className={`activity-card activity-${activity.time.toLowerCase()}`}>
                <DynamicImage query={`${tripSummary.destination} ${activity.place}`} fallback="city" className="activity-image" height="200px" />
                <div className="activity-content">
                  <span className="activity-time">{activity.time}</span>
                  <p className="activity-desc">{activity.description}</p>
                  <span className="cost-badge">Est. ₹{activity.cost?.toLocaleString('en-IN') || 0}</span>
                </div>
              </div>
            ))}
          </div>
          
          {dayData.localFoodSuggestion && (
            <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
              <strong>🍽️ Food Suggestion:</strong> {dayData.localFoodSuggestion}
            </div>
          )}
        </div>
      ))}

      <BudgetDashboard tripSummary={tripSummary} itinerary={itinerary} />

      <div style={{ marginTop: '2rem', textAlign: 'center' }}>
        <button 
          onClick={handleSaveTrip} 
          disabled={saving || !requestData}
          className="glass-button"
          style={{ width: '100%', maxWidth: '300px', margin: '0 auto', padding: '1rem' }}
        >
          {saving ? 'Saving...' : '💾 Save Trip to History'}
        </button>
      </div>

      <div style={{ marginTop: '3rem', padding: '1.5rem', borderTop: '1px solid var(--glass-border)', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
        <p style={{ margin: 0 }}>⚠️ <strong>Disclaimer:</strong> Data may vary in real-time. Verify before booking.</p>
      </div>
    </div>
  );
};

export default ItineraryDisplay;
