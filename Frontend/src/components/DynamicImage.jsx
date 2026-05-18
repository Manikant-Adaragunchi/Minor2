import { useState, useEffect } from 'react';

const DynamicImage = ({
  query,
  fallback = 'default',
  label = null,
  width = '100%',
  height = '14rem',
  style = {},
  borderRadius = '0',
  className = '',
}) => {
  const [imgUrl, setImgUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!query) return;

    let cancelled = false;
    setLoading(true);
    setError(false);
    setImgUrl(null);

    fetch(`http://localhost:5000/api/images/search?q=${encodeURIComponent(query)}&fallback=${fallback}`)
      .then((res) => {
        if (!res.ok) throw new Error('Image fetch failed');
        return res.json();
      })
      .then((data) => {
        if (!cancelled) {
          setImgUrl(data.url);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError(true);
          setLoading(false);
        }
      });

    return () => { cancelled = true; };
  }, [query, fallback]);

  const containerStyle = {
    position: 'relative',
    width,
    height,
    overflow: 'hidden',
    borderRadius,
    background: 'rgba(255,255,255,0.05)',
    flexShrink: 0,
    ...style,
  };

  if (loading) {
    return (
      <div style={containerStyle} className={className}>
        <style>{`
          @keyframes shimmer {
            0% { background-position: -200% 0; }
            100% { background-position: 200% 0; }
          }
        `}</style>
        <div style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(90deg, rgba(255,255,255,0.05) 25%, rgba(255,255,255,0.12) 50%, rgba(255,255,255,0.05) 75%)',
          backgroundSize: '200% 100%',
          animation: 'shimmer 1.5s infinite',
        }} />
      </div>
    );
  }

  const fallbackCategories = {
    hotel: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
    beach: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
    nature: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80',
    city: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1200&q=80',
    default: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
  };

  const src = error ? (fallbackCategories[fallback] || fallbackCategories['default']) : imgUrl;

  return (
    <div style={containerStyle} className={className}>
      <img
        src={src}
        alt={label || query}
        loading="lazy"
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        onError={(e) => {
          e.target.onerror = null;
          e.target.src = fallbackCategories['default'];
        }}
      />
      {label && (
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          background: 'linear-gradient(to top, rgba(0,0,0,0.75) 0%, transparent 100%)',
          padding: '1.5rem 1rem 0.75rem',
          color: 'white',
          fontWeight: '600',
          fontSize: '0.95rem',
          letterSpacing: '0.02em',
          textShadow: '0 1px 3px rgba(0,0,0,0.5)',
        }}>
          {label}
        </div>
      )}
    </div>
  );
};

export default DynamicImage;
