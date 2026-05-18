import { useState } from 'react';

const TrustBadge = ({ text, tooltip, icon }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div 
      style={{ 
        position: 'relative', 
        display: 'inline-flex', 
        alignItems: 'center', 
        gap: '0.5rem', 
        padding: '0.35rem 0.85rem', 
        background: 'rgba(255,255,255,0.05)', 
        border: '1px solid var(--glass-border)', 
        borderRadius: '999px', 
        fontSize: '0.8rem', 
        color: 'var(--text-secondary)', 
        cursor: 'help',
        transition: 'all 0.2s ease'
      }}
      onMouseEnter={(e) => {
        setShowTooltip(true);
        e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
      }}
      onMouseLeave={(e) => {
        setShowTooltip(false);
        e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
      }}
    >
      <span>{icon}</span>
      <span>{text}</span>
      
      {showTooltip && (
        <div style={{ 
          position: 'absolute', 
          bottom: '100%', 
          left: '50%', 
          transform: 'translateX(-50%)', 
          marginBottom: '8px', 
          padding: '0.75rem', 
          background: '#1f2937', 
          color: 'white', 
          borderRadius: '0.5rem', 
          fontSize: '0.75rem', 
          width: 'max-content',
          maxWidth: '250px',
          textAlign: 'center', 
          zIndex: 50, 
          boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05)' 
        }}>
          {tooltip}
          <div style={{ 
            position: 'absolute', 
            top: '100%', 
            left: '50%', 
            transform: 'translateX(-50%)', 
            border: '6px solid transparent', 
            borderTopColor: '#1f2937' 
          }}></div>
        </div>
      )}
    </div>
  );
};

export default TrustBadge;
