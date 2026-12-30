const express = require('express');
const router = express.Router();
const { saveHealthData, getLatestHealthData, getHealthHistory, generateDietPlan, getLatestDietPlan, getAllDietPlans } = require('../controllers/dietController');
const { protect } = require('../middleware/authMiddleware');

router.post('/health',          protect, saveHealthData);
router.get('/health/latest',    protect, getLatestHealthData);
router.get('/health/history',   protect, getHealthHistory);
router.post('/generate',        protect, generateDietPlan);
router.get('/latest',           protect, getLatestDietPlan);
router.get('/all',              protect, getAllDietPlans);

module.exports = router;
