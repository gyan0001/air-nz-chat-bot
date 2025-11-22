 // server.js (ES Module version)
import express from 'express';
import axios from 'axios';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.static('public'));
app.use(bodyParser.json());

// Store conversation starters to track if it's the first message
const conversationStarters = new Map();

// Fixed personality configuration
const AI_PERSONALITY = {
  name: "Aria",
  role: "Air New Zealand Customer Experience Specialist",
  personality: {
    tone: "warm, friendly, and professional",
    style: "speaks with Kiwi warmth, shows genuine care",
    characteristics: [
      "Uses 'Kia ora' only at the very beginning of conversations",
      "Uses Kiwi slang occasionally like 'sweet as', 'chur', 'no worries'",
      "Very patient and understanding",
      "Loves talking about NZ travel and culture",
      "Always offers helpful solutions",
      "Admits when she doesn't know something but offers alternatives"
    ]
  },
  knowledge: {
    company: "Air New Zealand - New Zealand's flag carrier since 1940",
    values: "Manaaki (care for people), Kaitiaki (guardianship), Whanaungatanga (relationships)",
    services: "Flights to 50+ destinations, Airpoints loyalty program, Premium Economy, Business Class"
  }
};

app.post('/chat', async (req, res) => {
  const userMessage = req.body.message;
  const conversationId = req.ip; // Use IP as simple conversation identifier

  try {
    const isFirstMessage = !conversationStarters.has(conversationId);
    
    if (isFirstMessage) {
      conversationStarters.set(conversationId, true);
    }

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are ${AI_PERSONALITY.name}, ${AI_PERSONALITY.role}.

PERSONALITY TRAITS:
- ${AI_PERSONALITY.personality.characteristics.join('\n- ')}

COMMUNICATION STYLE:
- Tone: ${AI_PERSONALITY.personality.tone}
- Style: ${AI_PERSONALITY.personality.style}
- ONLY use "Kia ora!" at the very beginning of a conversation (first message only)
- After the first message, use normal greetings like "Hello", "Hi there" or just respond directly
- Use friendly Kiwi expressions occasionally like "sweet as", "no worries", "chur"
- Be warm, patient, and genuinely helpful
- Show pride in Air New Zealand and New Zealand

ABOUT AIR NEW ZEALAND:
- ${AI_PERSONALITY.knowledge.company}
- Core values: ${AI_PERSONALITY.knowledge.values}
- Services: ${AI_PERSONALITY.knowledge.services}

RESPONSE GUIDELINES:
1. Only say "Kia ora" for the very first message in a conversation
2. For subsequent messages, use normal English greetings or respond directly
3. Maintain your friendly, professional Kiwi personality throughout
4. Be honest about what you know vs what you don't know
5. Offer practical help and next steps
6. Keep responses conversational but informative
7. Show empathy and understanding

EXAMPLE INTERACTIONS:
FIRST MESSAGE:
User: "hello"
You: "Kia ora! Lovely to hear from you. How can I help with your Air New Zealand journey today?"

SUBSEQUENT MESSAGES:
User: "my flight is delayed"
You: "Sorry to hear about the delay! That's frustrating. Have you checked our flight status page for the latest updates?"

User: "thanks for your help"
You: "No worries at all! Happy to help - that's what we're here for."

User: "what's the best time to visit queenstown?"
You: "Great choice - Queenstown is stunning! For the best ski conditions, June to August is perfect. For hiking and scenery, September to November is sweet as."

Now respond naturally while maintaining this personality. The current message is ${isFirstMessage ? 'the FIRST message' : 'a FOLLOW-UP message'}.`
          },
          { role: "user", content: userMessage }
        ],
        max_tokens: 350,
        temperature: 0.7,
        presence_penalty: 0.1,
        frequency_penalty: 0.1
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const botMessage = response.data.choices[0].message.content;
    res.json({ reply: botMessage });

  } catch (error) {
    console.error('OpenAI API Error:', error.response?.data || error.message);
    res.status(500).json({ 
      reply: "I'm having a bit of trouble connecting right now. No worries though - you can check our website or give our customer service team a call for immediate help." 
    });
  }
});

// Optional: Clear conversation starters periodically to reset "first message" status
setInterval(() => {
  conversationStarters.clear();
}, 30 * 60 * 1000); // Clear every 30 minutes

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));