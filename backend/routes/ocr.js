
const express = require('express');
const router = express.Router();
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });
const fs = require('fs');
const { processReceipt } = require('../api/ocrapi');
const Receipt = require('../models/receipt');
const authMiddleware = require('../middleware/auth');

router.post('/', upload.single('image'), authMiddleware, async (req, res) => {
  try {
    const imagePath = req.file.path;
    const result = await processReceipt(imagePath);

    // ลบไฟล์หลังประมวลผลเสร็จ
    fs.unlink(imagePath, (err) => {
      if (err) console.error('Failed to delete file:', err);
    });

    if (!result) return res.status(500).json({ error: 'OCR processing failed' });

    // บันทึกทุกรายการในใบเสร็จ
    const savedReceipts = [];
    for (const item of result.items) {
      const receiptData = {
        userId: req.user.id,
        category: result.category || 'ไม่ระบุ',
        itemName: item.name || 'Unknown',
        amount: item.total || 0,
        date: result.date || new Date(),
        type: 'รายจ่าย',
      };
      const receipt = await Receipt.create(receiptData);
      savedReceipts.push(receipt);
    }
    res.json({ ocr: result, saved: savedReceipts });
  } catch (error) {
    res.status(500).json({ error: 'OCR processing failed', details: error.message });
  }
});

module.exports = router;
