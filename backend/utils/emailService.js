const nodemailer = require('nodemailer');
const User = require('../models/User');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendEmail = async (to, subject, html) => {
  try {
    await transporter.sendMail({
      from: `NutriAI Planner <${process.env.EMAIL_USER}>`,
      to, subject, html
    });
    console.log(`✅ Email sent to ${to}`);
  } catch (error) {
    console.error('❌ Email error:', error.message);
  }
};

const sendDailyReminders = async () => {
  try {
    const users = await User.find({ notifications: true });
    for (const user of users) {
      await sendEmail(
        user.email,
        '🥗 NutriAI Daily Health Reminder',
        `<div style="font-family:Arial;padding:20px;background:#f0fafa;">
          <h2 style="color:#028090;">Good Morning, ${user.name}! 🌞</h2>
          <p>Here are your daily health reminders:</p>
          <ul>
            <li>💧 Drink at least 8 glasses of water today</li>
            <li>🥗 Log your meals in NutriAI</li>
            <li>🏃 Complete your daily exercise</li>
            <li>😴 Get 7-8 hours of sleep tonight</li>
          </ul>
          <p>Stay healthy and consistent!</p>
          <a href="http://localhost:3000" style="background:#028090;color:white;padding:10px 20px;text-decoration:none;border-radius:5px;">
            Open NutriAI
          </a>
          <p style="color:#999;font-size:12px;margin-top:20px;">NutriAI Planner — Your Personal Health Companion</p>
        </div>`
      );
    }
  } catch (error) {
    console.error('Daily reminder error:', error);
  }
};

module.exports = { sendEmail, sendDailyReminders };
