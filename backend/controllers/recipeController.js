const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// Generate recipe from ingredients
const generateRecipe = async (req, res) => {
  try {
    const { ingredients, healthGoals, dietaryRestrictions } = req.body;

    if (
      !Array.isArray(ingredients) ||
      ingredients.length === 0 ||
      !ingredients.every(
        (item) => typeof item === 'string' && item.trim()
      )
    ) {
      return res.status(400).json({
        message: 'Please provide a list of ingredients.',
      });
    }

    const prompt = `
You are NutriAI, a healthy recipe assistant.

Create a practical recipe using these available ingredients:
${ingredients.slice(0, 50).map((i) => i.trim().slice(0, 100)).join(', ')}

Health goals:
${Array.isArray(healthGoals) ? healthGoals.join(', ') : 'General health'}

Dietary restrictions:
${Array.isArray(dietaryRestrictions) ? dietaryRestrictions.join(', ') : 'None specified'}

Respect all listed dietary restrictions. Do not suggest ingredients
that conflict with them. Mention substitutions when useful.

Return a JSON object with exactly these fields:
{
  "recipeName": "Recipe Name",
  "description": "Brief description",
  "prepTime": "X minutes",
  "cookTime": "X minutes",
  "servings": 2,
  "difficulty": "Easy",
  "ingredients": ["ingredient with quantity"],
  "instructions": ["step 1", "step 2"],
  "nutrition": {
    "calories": 0,
    "protein": 0,
    "carbs": 0,
    "fats": 0,
    "fiber": 0
  },
  "healthBenefits": ["benefit 1"],
  "tips": "Cooking tip"
}

Nutrition values are approximate estimates per serving.
Use numeric values for nutrition and servings.
Return only valid JSON, without markdown fences.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        maxOutputTokens: 1500,
      },
    });

    const recipeText = response.text;

    if (!recipeText) {
      throw new Error('Gemini returned an empty recipe.');
    }

    let recipe;

    try {
      recipe = JSON.parse(recipeText);
    } catch {
      console.error('Gemini returned invalid recipe JSON.');
      return res.status(502).json({
        message: 'Could not format the generated recipe. Please try again.',
      });
    }

    res.json(recipe);
  } catch (error) {
    console.error('Generate recipe error:', error.message);

    res.status(500).json({
      message: 'Unable to generate a recipe. Please try again.',
    });
  }
};

// Get quick recipe suggestions
const getQuickRecipes = async (req, res) => {
  try {
    const { healthGoal } = req.query;

    const prompt = `
Suggest 5 quick, healthy Indian recipes for this health goal:
${typeof healthGoal === 'string' ? healthGoal.slice(0, 150) : 'General health'}

Return only a JSON array of 5 recipe objects with these fields:
[
  {
    "recipeName": "Recipe name",
    "calories": 250,
    "prepTime": "15 minutes",
    "difficulty": "Easy",
    "mainIngredients": ["ingredient 1", "ingredient 2", "ingredient 3"]
  }
]

Calories are approximate per serving.
Do not make unsupported medical claims.
Return valid JSON only, without markdown fences.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        maxOutputTokens: 1000,
      },
    });

    const text = response.text;

    if (!text) {
      throw new Error('Gemini returned empty recipe suggestions.');
    }

    let recipes;

    try {
      recipes = JSON.parse(text);
    } catch {
      console.error('Gemini returned invalid quick recipe JSON.');
      return res.status(502).json({
        message: 'Could not format recipe suggestions. Please try again.',
      });
    }

    if (!Array.isArray(recipes)) {
      return res.status(502).json({
        message: 'Unexpected recipe suggestions format.',
      });
    }

    res.json(recipes);
  } catch (error) {
    console.error('Get quick recipes error:', error.message);

    res.status(500).json({
      message: 'Unable to retrieve recipe suggestions. Please try again.',
    });
  }
};

module.exports = {
  generateRecipe,
  getQuickRecipes,
};
