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
    let sourceStr = req.query.source || 'mumbai';
    let destStr = req.query.destination || 'delhi';

    // AMADEUS REQUIRES IATA CODES
    const iataMap = {
      'delhi': 'DEL', 'mumbai': 'BOM', 'bengaluru': 'BLR', 'bangalore': 'BLR', 'blr': 'BLR',
      'goa': 'GOI', 'jaipur': 'JAI', 'chennai': 'MAA', 'kolkata': 'CCU', 'hyderabad': 'HYD'
    };
    const originCode = iataMap[sourceStr.toLowerCase().trim()] || 'BOM';
    const destCode = iataMap[destStr.toLowerCase().trim()] || 'DEL';

    // Set dates for next week to ensure we get live results
    const travelDate = new Date();
    travelDate.setDate(travelDate.getDate() + 7);
    const dateString = travelDate.toISOString().split('T')[0];

    // Fire Amadeus Flight Search
    if (!amadeus) {
      throw new Error('Amadeus API keys missing, triggering fallback.');
    }
    const flightResponse = await amadeus.shopping.flightOffersSearch.get({
      originLocationCode: originCode,
      destinationLocationCode: destCode,
      departureDate: dateString,
      adults: '1',
      max: 3 // Only grab 3 to match our UI
    });

    // Map Amadeus Data to our UI props
    const formattedFlights = flightResponse.data.map((flight, index) => {
      const segment = flight.itineraries[0].segments[0];
      const carrierCode = segment.carrierCode || "6E";
      const carrierMap = {
        '6E': 'IndiGo', 'AI': 'Air India', 'UK': 'Vistara', 'SG': 'SpiceJet', 'QP': 'Akasa Air', 'I5': 'AirAsia India'
      };
      
      const rawDuration = segment.duration || "PT2H0M"; // PT2H30M
      const durationStr = rawDuration.replace('PT', '').replace('H', 'h ').replace('M', 'm').trim();

      const basePrice = Math.round((parseFloat(flight.price.base) || parseFloat(flight.price.total)) * 89);
      const totalPrice = Math.round(parseFloat(flight.price.total) * 89);
      const taxes = totalPrice - basePrice;

      return {
        id: flight.id || index,
        provider: carrierMap[carrierCode] || carrierCode,
        logoUrl: `https://images.kiwi.com/airlines/64/${carrierCode}.png`,
        type: "Flight",
        departureTime: new Date(segment.departure.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        arrivalTime: new Date(segment.arrival.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        duration: durationStr,
        price: totalPrice,
        priceBreakdown: { base: basePrice, taxes: taxes },
        source: "Powered by Amadeus API",
        bookingUrl: `https://www.makemytrip.com/flights/`
      };
    });

    res.status(200).json(formattedFlights);

  } catch (error) {
    console.error('Amadeus API Error:', error.response ? error.response.result : error);
    // DEMO PROTECTION: Return a hardcoded flight if Amadeus rate-limits you during presentation
    res.status(200).json([
      { 
        id: 999, 
        provider: "IndiGo", 
        logoUrl: "https://images.kiwi.com/airlines/64/6E.png",
        type: "Flight", 
        departureTime: "09:00 AM", 
        arrivalTime: "11:30 AM", 
        duration: "2h 30m",
        price: 4500,
        priceBreakdown: { base: 3800, taxes: 700 },
        source: "Powered by Amadeus API",
        bookingUrl: "https://www.goindigo.in/",
        isFallback: true,
        fallbackMessage: "Live transport data unavailable, showing estimated options"
      }
    ]);
  }
};

module.exports = { getTransportOptions };