import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const TransportOptions = ({ destination }) => {
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!destination) return;

    const fetchTransportOptions = async () => {
      try {
        const response = await api.get(`/transport/${destination}`);
        setOptions(response.data);
      } catch (error) {
        console.error('Error fetching transport options:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTransportOptions();
  }, [destination]);

  if (loading) {
    return (
      <div className="transport-options" style={{ marginTop: '1.5rem' }}>
        <style>
          {`
            @keyframes pulse {
              0%, 100% { opacity: 1; }
              50% { opacity: 0.5; }
            }
            .skeleton-pulse {
              animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
            }
          `}
        </style>
        <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>
          Transport Options to {destination}
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-container skeleton-pulse" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.5rem', height: '80px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', width: '50%' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--glass-border)' }}></div>
                <div style={{ flex: 1 }}>
                  <div style={{ width: '50%', height: '16px', borderRadius: '4px', background: 'var(--glass-border)', marginBottom: '8px' }}></div>
                  <div style={{ width: '70%', height: '12px', borderRadius: '4px', background: 'var(--glass-border)' }}></div>
                </div>
              </div>
              <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', width: '20%' }}>
                <div style={{ width: '80%', height: '20px', borderRadius: '4px', background: 'var(--glass-border)', marginBottom: '8px' }}></div>
                <div style={{ width: '100%', height: '32px', borderRadius: '4px', background: 'var(--glass-border)' }}></div>
              </div>
            </div>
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

  return (
    <div className="transport-options" style={{ marginTop: '1.5rem' }}>
      <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>
        Transport Options to {destination}
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {options.map((option) => (
          <div key={option.id} className="glass-container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ fontSize: '1.5rem' }}>
                {option.type === 'Flight' ? '✈️' : '🚆'}
              </span>
              <div>
                <h4 style={{ margin: 0 }}>{option.provider}</h4>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  {option.departureTime} - {option.arrivalTime}
                </p>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                {option.price}
              </div>
              <button 
                onClick={() => navigate('/checkout', { 
                  state: { title: `${option.type} to ${destination}`, provider: option.provider, price: option.price } 
                })}
                className="glass-button" 
                style={{ margin: 0, padding: '0.4rem 1rem', background: 'var(--primary-color)', fontSize: '0.9rem' }}
              >
                Book Ticket
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TransportOptions;
