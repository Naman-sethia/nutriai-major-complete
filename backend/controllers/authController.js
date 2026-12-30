const User = require('../models/User');
const jwt = require('jsonwebtoken');
const cloudinary = require('../utils/cloudinary');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

// Register
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'User already exists' });
    const user = await User.create({ name, email, password });
    res.status(201).json({
      _id: user._id, name: user.name, email: user.email,
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (user && await user.matchPassword(password)) {
      res.json({
        _id: user._id, name: user.name, email: user.email,
        token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Profile
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const { name, age, gender, height, weight, healthGoals, allergies, medicalHistory } = req.body;
    if (name)          user.name = name;
    if (age)           user.age = age;
    if (gender)        user.gender = gender;
    if (height)        user.height = height;
    if (weight)        user.weight = weight;
    if (healthGoals)   user.healthGoals = healthGoals;
    if (allergies)     user.allergies = allergies;
    if (medicalHistory) user.medicalHistory = medicalHistory;

    // Upload profile photo if provided
    if (req.body.profilePhoto) {
      const result = await cloudinary.uploader.upload(req.body.profilePhoto, {
        folder: 'nutriai/profiles'
      });
      user.profilePhoto = result.secure_url;
    }

    await user.save();
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { register, login, getProfile, updateProfile };
