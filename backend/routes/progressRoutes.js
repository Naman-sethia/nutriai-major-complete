const express = require('express');
const router = express.Router();
const { getProgressData, analyzeProgress } = require('../controllers/progressController');
const { protect } = require('../middleware/authMiddleware');

router.get('/data',    protect, getProgressData);
router.get('/analyze', protect, analyzeProgress);

module.exports = router;
