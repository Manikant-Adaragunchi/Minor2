const { GoogleGenerativeAI } = require('@google/generative-ai');
const Trip = require('../models/Trip');


// Initialize the Gemini AI using the API key from environment variables
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const generateItinerary = async (req, res) => {
  try {
    let { source, destination, duration, travelers, budget, preferences, optimizeForBudget } = req.body;

    // Sanitize inputs
    source = source?.trim() || 'Unknown';
    destination = destination?.trim() || 'Unknown';
    
    // Validate inputs
    if (!destination || !duration || !travelers || !budget) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Budget Classification
    const numericBudget = parseInt(budget, 10) || 0;
    let budgetCategory = "Mid";
    if (numericBudget < 5000) budgetCategory = "Budget";
    else if (numericBudget > 15000) budgetCategory = "Luxury";

    // Get the generative model with strict JSON schema enforcement
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      generationConfig: {
        responseMimeType: "application/json"
      }
    });

    // Construct the prompt
    const prompt = `
You are a smart, professional travel planner. Act like a local expert travel guide, not an AI.
Generate a detailed travel itinerary for the following trip:
- Source Location: ${source}
- Destination: ${destination}
- Duration: ${duration} days
- Travelers: ${travelers}
- Total Budget: ₹${numericBudget} (INR)
- Budget Category: ${budgetCategory}
- Preferences: ${preferences && Array.isArray(preferences) ? preferences.join(', ') : 'None'}
- Optimize for Budget: ${optimizeForBudget ? 'Yes, strictly recommend budget-friendly and free activities, cheap eats, and affordable transport.' : 'No, focus on best experiences within the given budget.'}

CONTEXT: User is traveling from ${source} to ${destination}. Provide a realistic, well-paced itinerary.

RULES:
- Each description must be UNIQUE. DO NOT repeat sentences anywhere.
- Avoid generic phrases like: "Enjoy the view", "Explore the place".
- Make descriptions: location-specific, time-specific (morning vs evening must feel different), and activity-based.
- Add diversity: food experiences, local culture, hidden spots, shopping.
- Ensure no two descriptions in the entire itinerary are similar in wording or meaning.
- Create engaging Day Themes (e.g., "Arrival & Exploration", "Adventure & Nature").

You MUST respond strictly with a valid JSON object matching this exact structure (all costs must be numbers/integers in INR):

{
  "tripSummary": {
    "source": "${source}",
    "destination": "${destination}",
    "totalDays": ${Number(duration)},
    "costBreakdown": { "stay": 0, "transport": 0, "food": 0, "activities": 0 },
    "totalCost": 0,
    "costPerPerson": 0,
    "generalSafetyTip": ""
  },
  "itinerary": [
    {
      "day": 1,
      "theme": "",
      "activities": [
        {
          "time": "Morning",
          "place": "string (name of the specific location/landmark)",
          "description": "string (rich, unique description)",
          "cost": 0
        },
        {
          "time": "Afternoon",
          "place": "string (name of the specific location/landmark)",
          "description": "string (rich, unique description)",
          "cost": 0
        },
        {
          "time": "Evening",
          "place": "string (name of the specific location/landmark)",
          "description": "string (rich, unique description)",
          "cost": 0
        }
      ],
      "localFoodSuggestion": ""
    }
  ]
}

Ensure that the itinerary array has exactly ${duration} items (one for each day).
`;

    // Await AI response
    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text().trim();

    // Parse the JSON directly
    let parsedData;
    try {
      parsedData = JSON.parse(text);
    } catch (parseError) {
      console.error('Failed to parse AI response as JSON:', text);
      return res.status(500).json({ message: 'Error formatting AI response.' });
    }

    res.status(200).json(parsedData);
  } catch (error) {
    console.error('AI Generation error:', error);
    // Fallback data for demo in case of rate limits or other API errors
    const fallbackData = {
      tripSummary: {
        source: source,
        destination: destination,
        totalDays: Number(duration) || 3,
        costBreakdown: { stay: 8000, transport: 5000, food: 7000, activities: 5000 },
        totalCost: 25000,
        costPerPerson: 12500,
        generalSafetyTip: "Stay alert in crowded tourist areas and keep valuables secure."
      },
      itinerary: Array.from({ length: Number(req.body.duration) || 3 }).map((_, i) => ({
        day: i + 1,
        theme: "Exploring the highlights",
        activities: [
          { time: "Morning", place: "City Center Square", description: "Begin your morning with a peaceful walk through the historic square, admiring the architecture and enjoying a fresh coffee at a local cafe.", cost: 500 },
          { time: "Afternoon", place: "National Museum", description: "Dive into the local culture with a guided tour of the museum, discovering hidden artifacts and fascinating history.", cost: 800 },
          { time: "Evening", place: "Riverside Market", description: "Stroll along the bustling riverside, browsing unique handicrafts and tasting authentic street food as the sun sets.", cost: 1000 }
        ],
        localFoodSuggestion: "Try the street food delicacies popular in the region."
      }))
    };
    return res.status(200).json(fallbackData);
  }
};

const saveTrip = async (req, res) => {
  try {
    const { source, destination, duration, budget, itineraryData } = req.body;

    if (!destination || !duration || !budget || !itineraryData) {
      return res.status(400).json({ message: 'Missing required fields for saving trip' });
    }

    const trip = new Trip({
      user: req.user.id,
      source,
      destination,
      duration,
      budget,
      itineraryData,
    });

    const savedTrip = await trip.save();
    res.status(201).json(savedTrip);
  } catch (error) {
    console.error('Error saving trip:', error);
    res.status(500).json({ message: 'Failed to save trip to history' });
  }
};

const getTravelHistory = async (req, res) => {
  try {
    const trips = await Trip.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json(trips);
  } catch (error) {
    console.error('Error fetching travel history:', error);
    res.status(500).json({ message: 'Failed to fetch travel history' });
  }
};

module.exports = {
  generateItinerary,
  saveTrip,
  getTravelHistory,
};