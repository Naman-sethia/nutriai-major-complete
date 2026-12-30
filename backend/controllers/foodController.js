const { GoogleGenAI } = require('@google/genai');
const FoodLog = require('../models/FoodLog');
const cloudinary = require('../utils/cloudinary');

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// Scan food from image
const scanFood = async (req, res) => {
  try {
    const { imageBase64, mealType } = req.body;

    if (
      typeof imageBase64 !== 'string' ||
      !imageBase64.trim()
    ) {
      return res.status(400).json({
        message: 'Please provide a food image.',
      });
    }

    // Accept either a data URL or raw base64 image data
    const dataUrlMatch = imageBase64.match(
      /^data:(image\/(?:jpeg|png|webp|heic|heif));base64,(.+)$/s
    );

    const mimeType = dataUrlMatch
      ? dataUrlMatch[1]
      : 'image/jpeg';

    const base64Data = dataUrlMatch
      ? dataUrlMatch[2]
      : imageBase64;

    if (
      !/^[A-Za-z0-9+/]+={0,2}$/.test(base64Data) ||
      base64Data.length % 4 !== 0
    ) {
      return res.status(400).json({
        message: 'The image data is invalid.',
      });
    }

    // Upload image to Cloudinary
    const uploadResult = await cloudinary.uploader.upload(
      imageBase64,
      {
        folder: 'nutriai/food',
        resource_type: 'image',
      }
    );

    // Analyze food image with Gemini Vision
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: [
        {
          role: 'user',
          parts: [
            {
              inlineData: {
                mimeType,
                data: base64Data,
              },
            },
            {
              text: `
Analyze the food shown in this image.

Estimate the nutritional information for the visible serving.
Do not claim exact measurements from an image alone.
If the food or portion is unclear, state that in the analysis.

Return only valid JSON with these exact fields:
{
  "foodName": "name of food",
  "calories": 0,
  "protein": 0,
  "carbs": 0,
  "fats": 0,
  "fiber": 0,
  "analysis": "brief health analysis and recommendation",
  "healthScore": 5,
  "servingSize": "estimated serving size"
}

Requirements:
- calories should be estimated kcal.
- protein, carbs, fats and fiber should be estimated grams.
- healthScore must be a number from 1 to 10.
- All nutrition values must be non-negative numbers.
- Use reasonable estimates, not false precision.
- If the image does not contain recognizable food, use
  "Unknown Food", zero nutrition values, and explain why
  the food could not be identified in the analysis.
- Do not include markdown fences or text outside the JSON.
              `,
            },
          ],
        },
      ],
      config: {
        responseMimeType: 'application/json',
        maxOutputTokens: 700,
      },
    });

    const analysisText = response.text;

    if (!analysisText) {
      throw new Error('Gemini returned an empty food analysis.');
    }

    let analysis;

    try {
      analysis = JSON.parse(analysisText);
    } catch {
      throw new Error('Gemini returned invalid JSON for food analysis.');
    }

    // Validate and normalize the AI output
    const numericFields = [
      'calories',
      'protein',
      'carbs',
      'fats',
      'fiber',
    ];

    for (const field of numericFields) {
      if (
        typeof analysis[field] !== 'number' ||
        !Number.isFinite(analysis[field]) ||
        analysis[field] < 0
      ) {
        analysis[field] = 0;
      }
    }

    if (
      typeof analysis.healthScore !== 'number' ||
      !Number.isFinite(analysis.healthScore)
    ) {
      analysis.healthScore = 5;
    }

    analysis.healthScore = Math.min(
      10,
      Math.max(1, analysis.healthScore)
    );

    analysis.foodName =
      typeof analysis.foodName === 'string'
        ? analysis.foodName
        : 'Unknown Food';

    analysis.analysis =
      typeof analysis.analysis === 'string'
        ? analysis.analysis
        : 'Nutrition estimates may be inaccurate.';

    analysis.servingSize =
      typeof analysis.servingSize === 'string'
        ? analysis.servingSize
        : 'Unknown serving size';

    // Save analysis to food log
    const foodLog = await FoodLog.create({
      user: req.user._id,
      foodName: analysis.foodName,
      calories: analysis.calories,
      protein: analysis.protein,
      carbs: analysis.carbs,
      fats: analysis.fats,
      fiber: analysis.fiber,
      mealType: mealType || 'snack',
      imageUrl: uploadResult.secure_url,
      aiAnalysis: analysis.analysis,
    });

    res.status(201).json({
      ...analysis,
      _id: foodLog._id,
      imageUrl: uploadResult.secure_url,
    });
  } catch (error) {
    console.error('Food scan error:', error.message);

    res.status(500).json({
      message: 'Unable to analyze the food image. Please try again.',
    });
  }
};

// Get today's food logs
const getTodayFoodLogs = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const logs = await FoodLog.find({
      user: req.user._id,
      loggedAt: { $gte: today, $lt: tomorrow },
    }).sort({ loggedAt: -1 });

    const totalCalories = logs.reduce(
      (sum, log) => sum + (log.calories || 0),
      0
    );

    const totalProtein = logs.reduce(
      (sum, log) => sum + (log.protein || 0),
      0
    );

    const totalCarbs = logs.reduce(
      (sum, log) => sum + (log.carbs || 0),
      0
    );

    const totalFats = logs.reduce(
      (sum, log) => sum + (log.fats || 0),
      0
    );

    res.json({
      logs,
      totals: {
        calories: totalCalories,
        protein: totalProtein,
        carbs: totalCarbs,
        fats: totalFats,
      },
    });
  } catch (error) {
    console.error('Get food logs error:', error.message);

    res.status(500).json({
      message: 'Unable to retrieve food logs.',
    });
  }
};

// Manual food log entry
const addManualFoodLog = async (req, res) => {
  try {
    const {
      foodName,
      calories,
      protein,
      carbs,
      fats,
      fiber,
      mealType,
    } = req.body;

    const foodLog = await FoodLog.create({
      user: req.user._id,
      foodName,
      calories,
      protein,
      carbs,
      fats,
      fiber,
      mealType,
    });

    res.status(201).json(foodLog);
  } catch (error) {
    console.error('Add manual food log error:', error.message);

    res.status(500).json({
      message: 'Unable to save the food log.',
    });
  }
};

// Delete food log
const deleteFoodLog = async (req, res) => {
  try {
    const foodLog = await FoodLog.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!foodLog) {
      return res.status(404).json({
        message: 'Food log not found.',
      });
    }

    res.json({ message: 'Food log deleted' });
  } catch (error) {
    console.error('Delete food log error:', error.message);

    res.status(500).json({
      message: 'Unable to delete the food log.',
    });
  }
};

module.exports = {
  scanFood,
  getTodayFoodLogs,
  addManualFoodLog,
  deleteFoodLog,
};
