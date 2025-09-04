const mongoose = require('mongoose');

const receiptSchema = new mongoose.Schema({
  userId: { type: String, required: true }, // หรือ ObjectId ถ้าอ้างอิง users
  category: { type: String, required: true },
  itemName: { type: String, required: true },
  amount: { type: Number, required: true },
  date: { type: Date, required: true },
  type: { type: String, enum: ['รายรับ', 'รายจ่าย'], required: true }
});

module.exports = mongoose.model('Receipt', receiptSchema);
