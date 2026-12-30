const express = require('express');
const router = express.Router();
const { logWater, getTodayWater, logExercise, getTodayExercise, getWeeklyExercise } = require('../controllers/trackerController');
const { protect } = require('../middleware/authMiddleware');

router.post('/water',           protect, logWater);
router.get('/water/today',      protect, getTodayWater);
router.post('/exercise',        protect, logExercise);
router.get('/exercise/today',   protect, getTodayExercise);
router.get('/exercise/weekly',  protect, getWeeklyExercise);

module.exports = router;
