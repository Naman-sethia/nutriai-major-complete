const express = require('express');
const router = express.Router();
const { generateRecipe, getQuickRecipes } = require('../controllers/recipeController');
const { protect } = require('../middleware/authMiddleware');

router.post('/generate', protect, generateRecipe);
router.get('/quick',     protect, getQuickRecipes);

module.exports = router;
