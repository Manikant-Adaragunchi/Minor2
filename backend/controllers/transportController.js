const Amadeus = require('amadeus');

// Initialize Amadeus SDK safely
let amadeus = null;
if (process.env.AMADEUS_CLIENT_ID && process.env.AMADEUS_CLIENT_SECRET) {
  amadeus = new Amadeus({
    clientId: process.env.AMADEUS_CLIENT_ID,
    clientSecret: process.env.AMADEUS_CLIENT_SECRET
  });
} else {
  console.warn('Amadeus API keys missing. Fallback demo data will be used.');
}

const getTransportOptions = async (req, res) => {
  try {
    const destination = req.params.destination;

    // AMADEUS REQUIRES IATA CODES (e.g., 'DEL' for Delhi, 'BOM' for Mumbai)
    // For a 2-hour sprint, we will map common inputs to codes, or fallback to a default.
    const iataMap = {
      'delhi': 'DEL', 'mumbai': 'BOM', 'bengaluru': 'BLR', 'goa': 'GOI', 'jaipur': 'JAI'
    };
    const destCode = iataMap[destination.toLowerCase()] || 'DEL'; // Fallback to Delhi

    // Set dates for next week to ensure we get live results
    const travelDate = new Date();
    travelDate.setDate(travelDate.getDate() + 7);
    const dateString = travelDate.toISOString().split('T')[0];

    // Fire Amadeus Flight Search
    if (!amadeus) {
      throw new Error('Amadeus API keys missing, triggering fallback.');
    }
    const flightResponse = await amadeus.shopping.flightOffersSearch.get({
      originLocationCode: 'BOM', // Hardcoding origin to Mumbai for the demo
      destinationLocationCode: destCode,
      departureDate: dateString,
      adults: '1',
      max: 3 // Only grab 3 to match our UI
    });

    // Map Amadeus Data to our UI props
    const formattedFlights = flightResponse.data.map((flight, index) => {
      const segment = flight.itineraries[0].segments[0];
      return {
        id: flight.id || index,
        provider: segment.carrierCode || "Flight",
        type: "Flight",
        departureTime: new Date(segment.departure.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        arrivalTime: new Date(segment.arrival.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        price: Math.round(flight.price.total * 89) // Amadeus returns Euros usually, multiply for INR approx
      };
    });

    res.status(200).json(formattedFlights);

  } catch (error) {
    console.error('Amadeus API Error:', error.response ? error.response.result : error);
    // DEMO PROTECTION: Return a hardcoded flight if Amadeus rate-limits you during presentation
    res.status(200).json([
      { id: 999, provider: "IndiGo", type: "Flight", departureTime: "09:00 AM", arrivalTime: "11:30 AM", price: 4500 }
    ]);
  }
};

module.exports = { getTransportOptions };