const { GoogleGenAI } = require('@google/genai');
const ChatHistory = require('../models/ChatHistory');

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const sendMessage = async (req, res) => {
  try {
    const { message } = req.body;

    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        message: 'Please provide a valid message.',
      });
    }

    let chat = await ChatHistory.findOne({
      user: req.user._id,
    });

    if (!chat) {
      chat = await ChatHistory.create({
        user: req.user._id,
        messages: [],
      });
    }

    const history = chat.messages.slice(-10).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: [
        ...history,
        {
          role: 'user',
          parts: [{ text: message.trim() }],
        },
      ],
      config: {
        systemInstruction: `
          You are NutriAI, a nutrition and wellness assistant.
          Help users with diet plans, nutrition advice, healthy recipes,
          and general wellness tips.
          Keep responses concise, practical, and encouraging.
          Treat nutrition values as estimates.
          Recommend consulting a qualified healthcare professional
          for medical decisions. Do not diagnose medical conditions.
        `,
        maxOutputTokens: 500,
      },
    });

    const reply = response.text;

    if (!reply) {
      throw new Error('Gemini returned an empty response.');
    }

    chat.messages.push(
      { role: 'user', content: message.trim() },
      { role: 'assistant', content: reply }
    );

    await chat.save();

    res.json({
      reply,
      chatId: chat._id,
    });
  } catch (error) {
    console.error('NutriAI chat error:', error.message);

    res.status(500).json({
      message: 'Unable to generate a response. Please try again.',
    });
  }
};

const getChatHistory = async (req, res) => {
  try {
    const chat = await ChatHistory.findOne({
      user: req.user._id,
    });

    res.json(chat ? chat.messages : []);
  } catch (error) {
    console.error('Get chat history error:', error.message);

    res.status(500).json({
      message: 'Unable to retrieve chat history.',
    });
  }
};

const clearChat = async (req, res) => {
  try {
    await ChatHistory.findOneAndUpdate(
      { user: req.user._id },
      { messages: [] }
    );

    res.json({ message: 'Chat cleared' });
  } catch (error) {
    console.error('Clear chat error:', error.message);

    res.status(500).json({
      message: 'Unable to clear chat.',
    });
  }
};

module.exports = {
  sendMessage,
  getChatHistory,
  clearChat,
};
