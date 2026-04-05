const express = require('express');
const { apiCall } = require('../tokenManager');
const router = express.Router();

// Get chat messages for a trade
router.get('/:hash', async (req, res) => {
  try {
    const data = await apiCall('POST', '/noones/v1/trade-chat/get', {
      trade_hash: req.params.hash,
    });
    res.json(data);
  } catch (err) {
    console.error('GET /chat/:hash error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// Send a message to a trade chat
router.post('/:hash', async (req, res) => {
  const { message } = req.body;
  if (!message || !message.trim()) {
    return res.status(400).json({ error: 'Message is required' });
  }
  try {
    const data = await apiCall('POST', '/noones/v1/trade-chat/post', {
      trade_hash: req.params.hash,
      message: message.trim(),
    });
    res.json(data);
  } catch (err) {
    console.error('POST /chat/:hash error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
