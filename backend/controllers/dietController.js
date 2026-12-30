const { GoogleGenAI } = require('@google/genai');
const DietPlan = require('../models/DietPlan');
const HealthData = require('../models/HealthData');

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// Save Health Data
const saveHealthData = async (req, res) => {
  try {
    const {
      bmi, cholesterol, bloodSugar, vitaminB12, vitaminD,
      bloodPressure, heartRate, healthGoals
    } = req.body;

    const healthData = await HealthData.create({
      user: req.user._id,
      bmi, cholesterol, bloodSugar, vitaminB12, vitaminD,
      bloodPressure, heartRate, healthGoals
    });

    res.status(201).json(healthData);
  } catch (error) {
    console.error('Save health data error:', error.message);
    res.status(500).json({ message: 'Unable to save health data.' });
  }
};

// Get latest health data
const getLatestHealthData = async (req, res) => {
  try {
    const data = await HealthData.findOne({
      user: req.user._id
    }).sort({ createdAt: -1 });

    res.json(data);
  } catch (error) {
    console.error('Get latest health data error:', error.message);
    res.status(500).json({ message: 'Unable to retrieve health data.' });
  }
};

// Get health history
const getHealthHistory = async (req, res) => {
  try {
    const history = await HealthData.find({
      user: req.user._id
    }).sort({ createdAt: 1 }).limit(20);

    res.json(history);
  } catch (error) {
    console.error('Get health history error:', error.message);
    res.status(500).json({ message: 'Unable to retrieve health history.' });
  }
};

// Generate AI Diet Plan
const generateDietPlan = async (req, res) => {
  try {
    const {
      bmi, cholesterol, bloodSugar, vitaminB12, vitaminD,
      healthGoals, age, weight, height
    } = req.body;

    if (
      bmi == null ||
      !Array.isArray(healthGoals) ||
      healthGoals.length === 0
    ) {
      return res.status(400).json({
        message: 'Please provide BMI and at least one health goal.'
      });
    }

    const prompt = `
You are NutriAI, a nutrition and wellness assistant.

Create a practical, personalized diet plan based on the following
user-provided information. Treat all values as unverified inputs.

BMI: ${bmi}
Cholesterol: ${cholesterol ?? 'Not provided'} mg/dL
Blood sugar: ${bloodSugar ?? 'Not provided'} mg/dL
Vitamin B12: ${vitaminB12 ?? 'Not provided'} pg/mL
Vitamin D: ${vitaminD ?? 'Not provided'} ng/mL
Age: ${age ?? 'Not provided'}
Weight: ${weight ?? 'Not provided'} kg
Height: ${height ?? 'Not provided'} cm
Health goals: ${healthGoals
  .filter(goal => typeof goal === 'string')
  .map(goal => goal.slice(0, 100))
  .join(', ')}

Include the following sections:

1. DIET PLAN: 10 practical dietary recommendations.
2. LIFESTYLE TIPS: 8 realistic suggestions.
3. EXERCISE PLAN: 5 suitable activities with suggested durations.
4. WEEKLY MEAL PLAN: 7 days, each with breakfast, lunch, dinner,
   and snacks. Include reasonable food alternatives.
5. FOODS TO LIMIT OR AVOID: Explain the reasons where appropriate.
6. SUPPLEMENTS: Discuss only when appropriate and explain that
   deficiencies should be assessed by a qualified professional.

Clearly label the sections and format the weekly meal plan by day.

Safety requirements:
- Nutrition estimates are approximate, not medical prescriptions.
- Do not diagnose a condition or claim to treat a disease.
- Do not prescribe supplements or medication dosages.
- Abnormal laboratory values require interpretation by a clinician.
- If important information is missing, state your assumptions.
- Recommend professional medical advice for abnormal test results
  or existing health conditions.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: prompt,
      config: {
        maxOutputTokens: 3000,
        systemInstruction:
          'You are NutriAI, a careful nutrition and wellness assistant. ' +
          'Give practical general nutrition information and do not ' +
          'replace a qualified healthcare professional.'
      }
    });

    const planText = response.text;

    if (!planText) {
      throw new Error('Gemini returned an empty diet plan.');
    }

    const dietPlan = await DietPlan.create({
      user: req.user._id,
      plan: planText,
      healthData: req.body
    });

    res.status(201).json({
      plan: planText,
      _id: dietPlan._id
    });
  } catch (error) {
    console.error('Generate diet plan error:', error.message);
    res.status(500).json({
      message: 'Unable to generate a diet plan. Please try again.'
    });
  }
};

// Get latest diet plan
const getLatestDietPlan = async (req, res) => {
  try {
    const plan = await DietPlan.findOne({
      user: req.user._id
    }).sort({ createdAt: -1 });

    res.json(plan);
  } catch (error) {
    console.error('Get latest diet plan error:', error.message);
    res.status(500).json({ message: 'Unable to retrieve diet plan.' });
  }
};

// Get all diet plans
const getAllDietPlans = async (req, res) => {
  try {
    const plans = await DietPlan.find({
      user: req.user._id
    }).sort({ createdAt: -1 });

    res.json(plans);
  } catch (error) {
    console.error('Get all diet plans error:', error.message);
    res.status(500).json({ message: 'Unable to retrieve diet plans.' });
  }
};

module.exports = {
  saveHealthData,
  getLatestHealthData,
  getHealthHistory,
  generateDietPlan,
  getLatestDietPlan,
  getAllDietPlans
};
