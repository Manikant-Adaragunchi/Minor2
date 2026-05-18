const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const handleChat = async (req, res) => {
  try {
    const { message, destination } = req.body;

    if (!message) {
      return res.status(400).json({ message: 'Message is required' });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `
You are a highly knowledgeable local travel guide for ${destination || 'the requested location'}.
Respond to the following message from a traveler clearly and concisely.

User message: ${message}
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    res.status(200).json({ text });
  } catch (error) {
    console.error('Chat API Error:', error);
    res.status(500).json({ message: 'Failed to process chat message' });
  }
};

module.exports = { handleChat };
