const { GoogleGenAI } = require('@google/genai');
const HealthData = require('../models/HealthData');
const FoodLog = require('../models/FoodLog');
const ExerciseLog = require('../models/ExerciseLog');
const WaterLog = require('../models/WaterLog');

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// Get progress data for charts
const getProgressData = async (req, res) => {
  try {
    const healthHistory = await HealthData.find({
      user: req.user._id,
    })
      .sort({ createdAt: 1 })
      .limit(10);

    // Get last 7 days of activity data
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const foodLogs = await FoodLog.find({
      user: req.user._id,
      loggedAt: { $gte: sevenDaysAgo },
    });

    const exerciseLogs = await ExerciseLog.find({
      user: req.user._id,
      loggedAt: { $gte: sevenDaysAgo },
    });

    const waterLogs = await WaterLog.find({
      user: req.user._id,
      loggedAt: { $gte: sevenDaysAgo },
    });

    // Process daily calorie data
    const dailyCalories = {};

    foodLogs.forEach((log) => {
      const date = log.loggedAt.toISOString().split('T')[0];
      dailyCalories[date] =
        (dailyCalories[date] || 0) + (log.calories || 0);
    });

    const dailyExercise = {};

    exerciseLogs.forEach((log) => {
      const date = log.loggedAt.toISOString().split('T')[0];
      dailyExercise[date] =
        (dailyExercise[date] || 0) + (log.caloriesBurned || 0);
    });

    const dailyWater = {};

    waterLogs.forEach((log) => {
      const date = log.loggedAt.toISOString().split('T')[0];
      dailyWater[date] =
        (dailyWater[date] || 0) + (log.amount || 0);
    });

    res.json({
      healthHistory,
      dailyCalories,
      dailyExercise,
      dailyWater,
    });
  } catch (error) {
    console.error('Get progress data error:', error.message);

    res.status(500).json({
      message: 'Unable to retrieve progress data.',
    });
  }
};

// AI Progress Analysis using Gemini
const analyzeProgress = async (req, res) => {
  try {
    const healthHistory = await HealthData.find({
      user: req.user._id,
    })
      .sort({ createdAt: -1 })
      .limit(5);

    if (healthHistory.length < 2) {
      return res.json({
        analysis:
          'Not enough data yet. Please log your health data regularly for AI analysis.',
      });
    }

    const latest = healthHistory[0];
    const previous = healthHistory[healthHistory.length - 1];

    const prompt = `
Analyze the following user-provided health measurements over time.

Latest record:
- BMI: ${latest.bmi ?? 'Not recorded'}
- Cholesterol: ${latest.cholesterol ?? 'Not recorded'} mg/dL
- Blood sugar: ${latest.bloodSugar ?? 'Not recorded'} mg/dL
- Vitamin B12: ${latest.vitaminB12 ?? 'Not recorded'} pg/mL
- Vitamin D: ${latest.vitaminD ?? 'Not recorded'} ng/mL

Earlier record:
- BMI: ${previous.bmi ?? 'Not recorded'}
- Cholesterol: ${previous.cholesterol ?? 'Not recorded'} mg/dL
- Blood sugar: ${previous.bloodSugar ?? 'Not recorded'} mg/dL
- Vitamin B12: ${previous.vitaminB12 ?? 'Not recorded'} pg/mL
- Vitamin D: ${previous.vitaminD ?? 'Not recorded'} ng/mL

Provide:
1. A concise summary of changes between these records.
2. Which measurements changed and which may need professional attention.
3. Practical general wellness suggestions for the next four weeks.
4. An encouraging closing message.

Important:
- Do not diagnose medical conditions.
- Do not assume a change is an improvement without considering
  the measurement and its clinical context.
- Lab reference ranges vary by laboratory and individual.
- Recommend a qualified healthcare professional for interpretation
  of abnormal results or medical decisions.
- Be concise, clear, and supportive.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: prompt,
      config: {
        maxOutputTokens: 700,
      },
    });

    const analysis = response.text;

    if (!analysis) {
      throw new Error('Gemini returned an empty progress analysis.');
    }

    res.json({ analysis });
  } catch (error) {
    console.error('Analyze progress error:', error.message);

    res.status(500).json({
      message: 'Unable to analyze progress. Please try again.',
    });
  }
};

module.exports = {
  getProgressData,
  analyzeProgress,
};

