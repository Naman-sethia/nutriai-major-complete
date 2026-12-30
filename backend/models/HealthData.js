const mongoose = require('mongoose');

const healthDataSchema = new mongoose.Schema({
  user:           { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  bmi:            { type: Number },
  cholesterol:    { type: Number },
  bloodSugar:     { type: Number },
  vitaminB12:     { type: Number },
  vitaminD:       { type: Number },
  bloodPressure:  { type: String },
  heartRate:      { type: Number },
  healthGoals:    [{ type: String }],
  recordedAt:     { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('HealthData', healthDataSchema);
