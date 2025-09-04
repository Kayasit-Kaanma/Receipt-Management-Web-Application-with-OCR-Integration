require('dotenv').config({ path: require('path').join(__dirname, '.env') });

// Debug: Log environment variables
console.log('MONGO_URI:', process.env.MONGO_URI);
console.log('PORT:', process.env.PORT);

const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const multer = require('multer');
const mongoose = require('mongoose');

const app = express(); // สร้างตัวแปร app
const port = process.env.PORT || 5000;

// Middleware
app.use(bodyParser.json());
app.use(cors());

// Multer setup for file uploads
const upload = multer({ dest: 'uploads/' });

// Connect to MongoDB
const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ReceiptManagementWithOCRIntegration';
console.log('Using MongoDB URI:', mongoUri);

mongoose.connect(mongoUri)
  .then(async () => {
    console.log('Connected to MongoDB');
  })
  .catch((err) => console.error('MongoDB connection error:', err));

const usersRouter = require('./routes/users');
app.use('/users', usersRouter);

const receiptsRouter = require('./routes/receipts');
app.use('/receipts', receiptsRouter);

const categoriesRouter = require('./routes/categories');
app.use('/categories', categoriesRouter);

const analyticsRouter = require('./routes/analytics');
app.use('/analytics', analyticsRouter);

const authRouter = require('./routes/auth');
app.use('/auth', authRouter);

const ocrRouter = require('./routes/ocr');
app.use('/ocr', ocrRouter);

// Start server
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});