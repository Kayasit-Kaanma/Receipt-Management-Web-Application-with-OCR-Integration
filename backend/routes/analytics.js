const express = require('express');
const router = express.Router();
const Analytics = require('../models/analytics');

// Create
router.post('/', async (req, res) => {
  try {
    const analytics = await Analytics.create(req.body);
    res.status(201).json(analytics);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
// Read
router.get('/:id', async (req, res) => {
  try {
    const analytics = await Analytics.findById(req.params.id);
    if (!analytics) return res.status(404).json({ error: 'Analytics not found' });
    res.json(analytics);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
// Update
router.put('/:id', async (req, res) => {
  try {
    const analytics = await Analytics.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!analytics) return res.status(404).json({ error: 'Analytics not found' });
    res.json(analytics);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
// Delete
router.delete('/:id', async (req, res) => {
  try {
    const analytics = await Analytics.findByIdAndDelete(req.params.id);
    if (!analytics) return res.status(404).json({ error: 'Analytics not found' });
    res.json({ message: 'Analytics deleted' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
