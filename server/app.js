const express = require('express');
const cors = require('cors');

const tradesRouter = require('./routes/trades');
const chatRouter = require('./routes/chat');
const historyRouter = require('./routes/history');
const webhooksRouter = require('./routes/webhooks');
const { loadConfig, saveConfig } = require('./autoMessages');

const app = express();

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
].filter(Boolean);

app.use(cors({ origin: allowedOrigins, credentials: true }));

// Cache raw body for webhook signature validation
app.use((req, res, next) => {
  req.rawBody = '';
  req.on('data', chunk => { req.rawBody += chunk; });
  req.on('end', next);
});

app.use(express.json());

// --- API Routes ---
app.use('/api/trades', tradesRouter);
app.use('/api/chat', chatRouter);
app.use('/api/history', historyRouter);
app.use('/api/webhooks', webhooksRouter);

// Auto-message config
app.get('/api/config', async (req, res) => {
  try {
    const config = await loadConfig();
    res.json(config);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/config', async (req, res) => {
  try {
    await saveConfig(req.body);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

module.exports = app;
