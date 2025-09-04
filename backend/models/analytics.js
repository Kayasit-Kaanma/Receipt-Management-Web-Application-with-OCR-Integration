const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  month: { type: String, required: true }, // YYYY-MM
  total_income: Number,
  total_expense: Number,
  by_category: { type: Object }
});

module.exports = mongoose.model('Analytics', analyticsSchema);
