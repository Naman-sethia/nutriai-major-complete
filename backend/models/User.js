const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:           { type: String, required: true },
  email:          { type: String, required: true, unique: true },
  password:       { type: String, required: true },
  profilePhoto:   { type: String, default: '' },
  age:            { type: Number },
  gender:         { type: String, enum: ['male', 'female', 'other'] },
  height:         { type: Number },
  weight:         { type: Number },
  healthGoals:    [{ type: String }],
  allergies:      [{ type: String }],
  medicalHistory: { type: String, default: '' },
  notifications:  { type: Boolean, default: true },
  createdAt:      { type: Date, default: Date.now }
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
