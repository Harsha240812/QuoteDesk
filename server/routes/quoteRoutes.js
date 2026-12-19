import express from 'express';
import Quote from '../models/Quote.js';

const router = express.Router();

// GET all quotes (with optional status filter)
router.get('/', async (req, res) => {
  try {
    const filter = req.query.status ? { status: req.query.status } : {};
    const quotes = await Quote.find(filter).sort({ createdAt: -1 });
    res.status(200).json(quotes);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch quotes', error: err.message });
  }
});

// POST create a new quote
router.post('/', async (req, res) => {
  try {
    const { clientName, projectTitle, amount, status, notes } = req.body;
    const newQuote = await Quote.create({ clientName, projectTitle, amount, status, notes });
    res.status(201).json(newQuote);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: 'Validation failed', error: err.message });
    }
    res.status(500).json({ message: 'Failed to create quote', error: err.message });
  }
});

// PUT update a quote status or details
router.put('/:id', async (req, res) => {
  try {
    const updated = await Quote.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) return res.status(404).json({ message: 'Quote not found' });
    res.status(200).json(updated);
  } catch (err) {
    res.status(400).json({ message: 'Failed to update quote', error: err.message });
  }
});

// DELETE a quote
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Quote.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Quote not found' });
    res.status(200).json({ message: 'Quote deleted successfully' });
  } catch (err) {
    res.status(400).json({ message: 'Invalid ID or delete failed', error: err.message });
  }
});

export default router;