const mongoose = require('mongoose');

const foodLogSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  foodName:    { type: String, required: true },
  calories:    { type: Number },
  protein:     { type: Number },
  carbs:       { type: Number },
  fats:        { type: Number },
  fiber:       { type: Number },
  mealType:    { type: String, enum: ['breakfast', 'lunch', 'dinner', 'snack'] },
  imageUrl:    { type: String },
  aiAnalysis:  { type: String },
  loggedAt:    { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('FoodLog', foodLogSchema);
