import { useState, useEffect } from 'react';
import api from '../services/api';
import TrustBadge from './TrustBadge';

const TransportOptions = ({ source, destination }) => {
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!destination) return;

    const fetchTransportOptions = async () => {
      try {
        const response = await api.get(`/transport`, {
          params: {
            source: source || 'mumbai',
            destination: destination
          }
        });
        setOptions(response.data);
      } catch (error) {
        console.error('Error fetching transport options:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTransportOptions();
  }, [source, destination]);

  if (loading) {
    return (
      <div className="transport-options" style={{ marginTop: '1.5rem' }}>
        <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>
          ✈️ {source || '...'} → {destination}
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-container skeleton-pulse" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.5rem', height: '80px', animation: 'pulse 2s infinite' }} />
          ))}
        </div>
      </div>
    );
  }

  if (!options || options.length === 0) {
    return (
      <div className="glass-container" style={{ padding: '1.5rem', marginTop: '1.5rem', textAlign: 'center' }}>
        <p>Live transport data is currently unavailable. Please proceed with your trip planning.</p>
      </div>
    );
  }

  const isFallback = options.some(opt => opt.isFallback);

  return (
    <div className="transport-options" style={{ marginTop: '1.5rem' }}>
      <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>
        ✈️ Flights: <span style={{ color: 'var(--accent-color)' }}>{source}</span> → <span style={{ color: 'var(--success)' }}>{destination}</span>
      </h3>

      {isFallback && (
        <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '0.75rem', borderRadius: '0.5rem', color: '#ef4444', marginBottom: '1rem', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span>⚠️</span> Live transport data unavailable, showing estimated options
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {options.map((option) => (
          <div key={option.id} className="glass-container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem 1.5rem', gap: '1rem', flexWrap: 'wrap', transition: 'transform 0.3s' }}>

            {/* Left: Logo & Provider */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: '1 1 200px' }}>
              {option.logoUrl ? (
                <img src={option.logoUrl} alt={option.provider} style={{ width: '40px', height: '40px', objectFit: 'contain', borderRadius: '4px', background: 'white', padding: '2px' }} />
              ) : (
                <span style={{ fontSize: '2rem' }}>{option.type === 'Flight' ? '✈️' : '🚆'}</span>
              )}
              <div>
                <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '1.1rem' }}>{option.provider}</h4>
                <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{option.source}</p>
              </div>
            </div>

            {/* Middle: Timing & Duration */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: '1 1 250px', justifyContent: 'center' }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{option.departureTime}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{source}</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '100px' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{option.duration}</span>
                <div style={{ height: '2px', background: 'var(--glass-border)', width: '100%', margin: '4px 0', position: 'relative' }}>
                  <div style={{ position: 'absolute', right: 0, top: '-4px', borderTop: '5px solid transparent', borderBottom: '5px solid transparent', borderLeft: '5px solid var(--glass-border)' }} />
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Direct</span>
              </div>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{option.arrivalTime}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{destination}</div>
              </div>
            </div>

            {/* Right: Price & CTA */}
            <div style={{ textAlign: 'right', flex: '1 1 150px' }}>
              <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--text-primary)', marginBottom: '0.2rem' }}>
                ₹{option.price ? option.price.toLocaleString('en-IN') : 'N/A'}
              </div>
              {option.priceBreakdown && (
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                  Base: ₹{option.priceBreakdown.base} + Taxes: ₹{option.priceBreakdown.taxes}
                </div>
              )}
              <button
                onClick={() => window.open(option.bookingUrl || 'https://www.makemytrip.com/flights/', '_blank')}
                className="glass-button"
                style={{ margin: 0, padding: '0.5rem 1.5rem', background: '#2563eb', color: 'white', border: 'none', fontWeight: 'bold' }}
              >
                Book Now
              </button>
            </div>

          </div>
        ))}
      </div>

      <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'center' }}>
        <TrustBadge icon="✈️" text="Transport data via Amadeus API" tooltip="Real-time flight pricing and availability powered by the Amadeus Travel API." />
      </div>
    </div>
  );
};

export default TransportOptions;
