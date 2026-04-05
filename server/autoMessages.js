const fs = require('fs');
const path = require('path');

const CONFIG_KEY = 'auto_messages_config';
const CONFIG_FILE = path.join(__dirname, 'auto-messages.json');

const DEFAULT_CONFIG = {
  enabled: false,
  rules: [
    {
      id: '1',
      event: 'trade.started',
      message: 'Hello! Thank you for trading with me. Please proceed with the payment.',
      enabled: true,
    },
    {
      id: '2',
      event: 'trade.paid',
      message: 'Payment received. I will verify and release the funds shortly.',
      enabled: true,
    },
  ],
};

function isSupabaseAvailable() {
  return !!(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY);
}

async function loadConfig() {
  if (isSupabaseAvailable()) {
    const supabase = require('./supabase');
    const { data, error } = await supabase
      .from('settings')
      .select('value')
      .eq('key', CONFIG_KEY)
      .single();

    if (error || !data) return DEFAULT_CONFIG;
    return data.value;
  }

  // Local dev fallback: JSON file
  try {
    return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
  } catch {
    return DEFAULT_CONFIG;
  }
}

async function saveConfig(config) {
  if (isSupabaseAvailable()) {
    const supabase = require('./supabase');
    const { error } = await supabase
      .from('settings')
      .upsert({ key: CONFIG_KEY, value: config }, { onConflict: 'key' });

    if (error) throw new Error(error.message);
    return;
  }

  // Local dev fallback: JSON file
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

module.exports = { loadConfig, saveConfig, DEFAULT_CONFIG };
