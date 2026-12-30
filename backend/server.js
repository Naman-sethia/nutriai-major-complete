const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const cron = require('node-cron');
const { sendDailyReminders } = require('./utils/emailService');

dotenv.config();

const app = express();

// Middleware
app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Routes
app.use('/api/auth',     require('./routes/authRoutes'));
app.use('/api/diet',     require('./routes/dietRoutes'));
app.use('/api/chat',     require('./routes/chatRoutes'));
app.use('/api/food',     require('./routes/foodRoutes'));
app.use('/api/recipe',   require('./routes/recipeRoutes'));
app.use('/api/progress', require('./routes/progressRoutes'));
app.use('/api/tracker',  require('./routes/trackerRoutes'));
app.use('/api/report',   require('./routes/reportRoutes'));

// Health check
app.get('/', (req, res) => res.json({ message: 'NutriAI Major API Running ✅' }));

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.error('❌ MongoDB Error:', err));

// Daily reminder cron job — runs at 8 AM every day
cron.schedule('0 8 * * *', () => {
  console.log('📧 Sending daily reminders...');
  sendDailyReminders();
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
