const email = `testuser_${Date.now()}@example.com`;
const password = "password123";

async function runTest() {
  try {
    console.log("Registering test user...");
    const regRes = await fetch("http://localhost:5000/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Test User", email, password })
    });
    
    const regData = await regRes.json();
    if (!regRes.ok) {
      console.error("Register failed:", regData);
      return;
    }
    
    console.log("User registered successfully. Token obtained.");
    
    console.log("\nCalling /api/trips/generate with test data (Paris, 3 days, medium budget)...");
    const genRes = await fetch("http://localhost:5000/api/trips/generate", {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${regData.token}`
      },
      body: JSON.stringify({
        destination: "Paris",
        duration: 3,
        travelers: 2,
        budget: "medium",
        preferences: ["art", "food"]
      })
    });
    
    const genData = await genRes.json();
    if (!genRes.ok) {
      console.error("Generate failed:", genData);
      return;
    }
    
    console.log("\nTrip generation successful! Response summary:");
    console.log(JSON.stringify(genData.tripSummary, null, 2));
    console.log(`\nGenerated ${genData.itinerary?.length || 0} days itinerary.`);
  } catch (error) {
    console.error("Error during test:", error);
  }
}

runTest();
