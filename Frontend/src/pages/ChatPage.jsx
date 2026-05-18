import React from 'react';
import TravelAgentChat from '../components/TravelAgentChat';

const ChatPage = () => {
  return (
    <div className="dashboard-container" style={{ display: 'flex', flexDirection: 'column', height: '80vh' }}>
      <h2 style={{ marginBottom: '1rem' }}>AI Travel Assistant</h2>
      <div style={{ flex: 1, position: 'relative' }}>
        <TravelAgentChat destination="your dream destination" />
      </div>
    </div>
  );
};

export default ChatPage;
