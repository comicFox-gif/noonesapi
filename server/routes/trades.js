const express = require('express');
const { apiCall } = require('../tokenManager');
const router = express.Router();

// NOTE: Endpoint paths are based on Noones/Paxful API conventions.
// Verify against https://api.noones.com/noones/v1/ OpenAPI spec if needed.

// List active trades
router.get('/active', async (req, res) => {
  try {
    const data = await apiCall('POST', '/noones/v1/trade/list', {
      status: 'active_buying,active_selling',
    });
    res.json(data);
  } catch (err) {
    console.error('GET /trades/active error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// Get a specific trade by hash
router.get('/:hash', async (req, res) => {
  try {
    const data = await apiCall('POST', '/noones/v1/trade/get', {
      trade_hash: req.params.hash,
    });
    res.json(data);
  } catch (err) {
    console.error('GET /trades/:hash error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// Release coins (escrow release) for a trade
router.post('/:hash/release', async (req, res) => {
  try {
    const data = await apiCall('POST', '/noones/v1/trade/release', {
      trade_hash: req.params.hash,
    });
    res.json(data);
  } catch (err) {
    console.error('POST /trades/:hash/release error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
