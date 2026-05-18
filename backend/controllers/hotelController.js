const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const getHotels = async (req, res) => {
  try {
    let city = req.params.destination?.trim().toLowerCase();

    if (!city) {
      return res.status(400).json({ message: 'Destination city is required' });
    }

    console.log("City:", city);

    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      generationConfig: {
        responseMimeType: "application/json"
      }
    });

    const prompt = `You are a travel agent. Provide exactly 3 real, popular hotels located in ${city}. Return a JSON array of objects. Each object must have: id (number), name (string, the real hotel name), location (string, the neighborhood/area in the city), price (number, realistic price in INR), and features (array of 3 short strings like 'Free Breakfast', 'Pool').`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text().trim();

    let hotels = [];
    try {
      hotels = JSON.parse(text);
    } catch (parseError) {
      throw new Error('Failed to parse AI response as JSON');
    }

    return res.status(200).json(hotels);
  } catch (error) {
    console.error('Error fetching hotels from AI:', error.message || error);
    
    let fallbackCity = req.params.destination?.trim() || "Unknown";
    return res.status(200).json([
      {
        id: 1,
        name: `Budget Hotel in ${fallbackCity}`,
        location: "City Center",
        price: 3000,
        features: ["Free WiFi", "AC", "Breakfast"],
        image: `https://source.unsplash.com/400x300/?hotel,${fallbackCity}`
      },
      {
        id: 2,
        name: `Comfort Stay in ${fallbackCity}`,
        location: "Downtown",
        price: 5500,
        features: ["Pool", "Gym", "Restaurant"],
        image: `https://source.unsplash.com/400x300/?hotel,room,${fallbackCity}`
      },
      {
        id: 3,
        name: `Luxury Hotel in ${fallbackCity}`,
        location: "Premium Area",
        price: 9500,
        features: ["Spa", "Valet Parking", "Luxury Suite"],
        image: `https://source.unsplash.com/400x300/?luxury,hotel,${fallbackCity}`
      }
    ]);
  }
};

module.exports = { getHotels };
