const axios = require('axios');

const PEXELS_API_KEY = process.env.PEXELS_API_KEY;

// Category-based fallback queries
const fallbackMap = {
  hotel: 'luxury hotel interior',
  beach: 'tropical beach sunset',
  mountain: 'mountain landscape scenic',
  monument: 'ancient monument landmark',
  food: 'delicious local food cuisine',
  city: 'beautiful city skyline',
  nature: 'nature scenic landscape',
  default: 'travel destination scenic',
};

const searchPexels = async (query) => {
  const response = await axios.get('https://api.pexels.com/v1/search', {
    headers: { Authorization: PEXELS_API_KEY },
    params: { query, per_page: 10, orientation: 'landscape' },
  });
  return response.data.photos || [];
};

const getImage = async (req, res) => {
  const { q, fallback = 'default', label } = req.query;

  if (!q) {
    return res.status(400).json({ message: 'Query parameter q is required.' });
  }

  if (!PEXELS_API_KEY) {
    return res.status(500).json({ message: 'Pexels API key not configured.' });
  }

  try {
    // Primary search
    let photos = await searchPexels(q);

    // Fallback search if no results
    if (photos.length === 0) {
      const fallbackQuery = fallbackMap[fallback] || fallbackMap['default'];
      photos = await searchPexels(fallbackQuery);
    }

    if (photos.length === 0) {
      return res.status(404).json({ message: 'No images found.' });
    }

    // Pick a random photo from top results to avoid duplicates
    const randomIndex = Math.floor(Math.random() * Math.min(photos.length, 8));
    const photo = photos[randomIndex];

    res.status(200).json({
      url: photo.src.large2x || photo.src.large,
      thumb: photo.src.medium,
      alt: photo.alt || label || q,
      photographer: photo.photographer,
      pexelsUrl: photo.url,
    });
  } catch (error) {
    console.error('Pexels API Error:', error.message);
    res.status(500).json({ message: 'Failed to fetch image from Pexels.' });
  }
};

module.exports = { getImage };
