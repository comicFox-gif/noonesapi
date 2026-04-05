const express = require('express');
const axios = require('axios');
const router = express.Router();

// Fetch trade history from https://noones.com/data/trades
router.get('/', async (req, res) => {
  const { currency, since, sincetype, limit = 50 } = req.query;

  let url = 'https://noones.com/data/trades';
  if (currency) url += `/${currency.toUpperCase()}`;

  const params = {};
  if (since) params.since = since;
  if (sincetype) params.sincetype = sincetype;
  params.limit = Math.min(parseInt(limit) || 50, 100);

  try {
    const response = await axios.get(url, { params });
    res.json(response.data);
  } catch (err) {
    console.error('GET /history error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
