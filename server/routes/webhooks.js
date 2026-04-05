const express = require('express');
const { apiCall } = require('../tokenManager');
const { loadConfig } = require('../autoMessages');
const router = express.Router();

function getSupabase() {
  if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
    return require('../supabase');
  }
  return null;
}

// In-memory fallback for local dev
const recentEvents = [];

async function logEvent(event) {
  const supabase = getSupabase();
  if (supabase) {
    await supabase.from('webhook_events').insert({
      type: event.type,
      trade_hash: event.trade_hash,
      payload: event.payload,
    });
  } else {
    recentEvents.unshift(event);
    if (recentEvents.length > 200) recentEvents.pop();
  }
}

async function getEvents(limit = 50) {
  const supabase = getSupabase();
  if (supabase) {
    const { data } = await supabase
      .from('webhook_events')
      .select('*')
      .order('received_at', { ascending: false })
      .limit(limit);
    return data || [];
  }
  return recentEvents.slice(0, limit);
}

// POST /api/webhooks
router.post('/', async (req, res) => {
  // Webhook URL validation challenge
  const challenge = req.headers['x-noones-request-challenge'];
  if (!req.body || req.body.type === undefined) {
    if (challenge) res.set('X-NoOnes-Request-Challenge', challenge);
    return res.status(200).send();
  }

  const event = req.body;
  const tradeHash = event.trade_hash || event.data?.trade_hash;

  // Log the event
  await logEvent({
    id: Date.now(),
    type: event.type,
    trade_hash: tradeHash,
    payload: event,
    receivedAt: new Date().toISOString(),
  });

  console.log(`Webhook: ${event.type}${tradeHash ? ` (${tradeHash})` : ''}`);

  // Fire auto-message if a matching rule exists
  try {
    const config = await loadConfig();
    if (config.enabled && tradeHash) {
      const rule = config.rules.find(r => r.event === event.type && r.enabled);
      if (rule) {
        await apiCall('POST', '/noones/v1/trade-chat/post', {
          trade_hash: tradeHash,
          message: rule.message,
        });
        console.log(`Auto-message sent for ${event.type} on ${tradeHash}`);
      }
    }
  } catch (err) {
    console.error('Auto-message error:', err.message);
  }

  res.status(200).json({ success: true });
});

// GET /api/webhooks/events
router.get('/events', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 200);
    const events = await getEvents(limit);
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
