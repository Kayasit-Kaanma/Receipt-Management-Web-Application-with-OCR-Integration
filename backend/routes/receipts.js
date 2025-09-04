const express = require('express');
const router = express.Router();
const Receipt = require('../models/receipt');
const authMiddleware = require('../middleware/auth');

// Create
router.post('/', authMiddleware, async (req, res) => {
  try {
    const receipt = await Receipt.create({ ...req.body, userId: req.user.id });
    res.status(201).json(receipt);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
// Read
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const receipt = await Receipt.findById(req.params.id);
    if (!receipt) return res.status(404).json({ error: 'Receipt not found' });
    if (receipt.userId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
    res.json(receipt);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
// Update
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const receipt = await Receipt.findById(req.params.id);
    if (!receipt) return res.status(404).json({ error: 'Receipt not found' });
    if (receipt.userId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
    Object.assign(receipt, req.body);
    await receipt.save();
    res.json(receipt);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
// Delete
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const receipt = await Receipt.findById(req.params.id);
    if (!receipt) return res.status(404).json({ error: 'Receipt not found' });
    if (receipt.userId !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
    await receipt.deleteOne();
    res.json({ message: 'Receipt deleted' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
