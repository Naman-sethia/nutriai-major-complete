const express = require('express');
const router = express.Router();
const { scanFood, getTodayFoodLogs, addManualFoodLog, deleteFoodLog } = require('../controllers/foodController');
const { protect } = require('../middleware/authMiddleware');

router.post('/scan',       protect, scanFood);
router.get('/today',       protect, getTodayFoodLogs);
router.post('/manual',     protect, addManualFoodLog);
router.delete('/:id',      protect, deleteFoodLog);

module.exports = router;
