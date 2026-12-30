const WaterLog = require('../models/WaterLog');
const ExerciseLog = require('../models/ExerciseLog');

// ── WATER TRACKER ──────────────────────────────────────────
const logWater = async (req, res) => {
  try {
    const { amount } = req.body;
    const log = await WaterLog.create({ user: req.user._id, amount });
    res.status(201).json(log);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getTodayWater = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const logs = await WaterLog.find({
      user: req.user._id,
      loggedAt: { $gte: today, $lt: tomorrow }
    });

    const total = logs.reduce((sum, log) => sum + log.amount, 0);
    res.json({ logs, total, goal: 2500, percentage: Math.min((total / 2500) * 100, 100) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── EXERCISE TRACKER ───────────────────────────────────────
const logExercise = async (req, res) => {
  try {
    const { exerciseName, duration, caloriesBurned, exerciseType, notes } = req.body;
    const log = await ExerciseLog.create({
      user: req.user._id,
      exerciseName, duration, caloriesBurned, exerciseType, notes
    });
    res.status(201).json(log);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getTodayExercise = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const logs = await ExerciseLog.find({
      user: req.user._id,
      loggedAt: { $gte: today, $lt: tomorrow }
    });

    const totalCalories = logs.reduce((sum, log) => sum + (log.caloriesBurned || 0), 0);
    const totalDuration = logs.reduce((sum, log) => sum + (log.duration || 0), 0);

    res.json({ logs, totalCalories, totalDuration });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getWeeklyExercise = async (req, res) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const logs = await ExerciseLog.find({
      user: req.user._id,
      loggedAt: { $gte: sevenDaysAgo }
    }).sort({ loggedAt: -1 });

    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { logWater, getTodayWater, logExercise, getTodayExercise, getWeeklyExercise };
