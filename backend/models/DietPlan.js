const mongoose = require('mongoose');

const dietPlanSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  plan:        { type: String, required: true },
  lifestyle:   { type: String },
  exercise:    { type: String },
  weeklyMeal:  { type: Object },
  healthData:  { type: Object },
  createdAt:   { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('DietPlan', dietPlanSchema);
