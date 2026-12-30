const mongoose = require('mongoose');

const exerciseLogSchema = new mongoose.Schema({
  user:            { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  exerciseName:    { type: String, required: true },
  duration:        { type: Number }, // in minutes
  caloriesBurned:  { type: Number },
  exerciseType:    { type: String, enum: ['cardio', 'strength', 'yoga', 'sports', 'other'] },
  notes:           { type: String },
  loggedAt:        { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('ExerciseLog', exerciseLogSchema);
