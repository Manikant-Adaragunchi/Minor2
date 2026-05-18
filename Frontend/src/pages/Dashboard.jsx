import { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import TripForm from '../components/TripForm';
import ItineraryDisplay from '../components/ItineraryDisplay';
import TravelAgentChat from '../components/TravelAgentChat';
import api from '../services/api';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [itineraryData, setItineraryData] = useState(null);
  const [tripRequestData, setTripRequestData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleGenerateItinerary = async (formData) => {
    setTripRequestData(formData);
    setLoading(true);
    setItineraryData(null);
    try {
      const response = await api.post('/trips/generate', formData);
      setItineraryData(response.data);
    } catch (error) {
      console.error('Error generating itinerary', error);
      alert('Failed to generate itinerary. Please check your inputs and try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div style={{ paddingBottom: '4rem' }}>
      <div className="dashboard-grid">
        {/* Sidebar: Trip Form */}
        <aside className="dashboard-sidebar">
          <TripForm onSubmit={handleGenerateItinerary} />
        </aside>

        {/* Main: Itinerary Output */}
        <main className="dashboard-main">
          {loading && (
            <div className="glass-container loading-spinner">
              <div style={{ fontSize: '2.5rem', animation: 'spin 2s linear infinite' }}>✨</div>
              <p style={{ fontSize: '1.1rem', fontWeight: '600' }}>AI is crafting your perfect trip...</p>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Generating unique activities, hotel picks & transport options</p>
            </div>
          )}

          {!loading && !itineraryData && (
            <div className="glass-container empty-state">
              <span style={{ fontSize: '4rem', marginBottom: '1rem', opacity: 0.4 }}>✈️</span>
              <h3>Your AI Itinerary Awaits</h3>
              <p>Fill out the form on the left to get your personalized AI-powered travel plan — complete with hotels, transport, and a day-by-day budget breakdown.</p>
            </div>
          )}

          {!loading && itineraryData && (
            <ItineraryDisplay data={itineraryData} requestData={tripRequestData} />
          )}
        </main>
      </div>

      <TravelAgentChat destination={tripRequestData?.destination || 'your destination'} />
    </div>
  );
};

export default Dashboard;
