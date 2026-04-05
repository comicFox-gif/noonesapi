import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// --- Trades ---
export const fetchActiveTrades = () =>
  api.get('/trades/active').then(r => r.data);

export const fetchTrade = (hash) =>
  api.get(`/trades/${hash}`).then(r => r.data);

export const releaseTrade = (hash) =>
  api.post(`/trades/${hash}/release`).then(r => r.data);

// --- Chat ---
export const fetchChat = (hash) =>
  api.get(`/chat/${hash}`).then(r => r.data);

export const sendMessage = (hash, message) =>
  api.post(`/chat/${hash}`, { message }).then(r => r.data);

// --- History ---
export const fetchHistory = (params = {}) =>
  api.get('/history', { params }).then(r => r.data);

// --- Config (auto-messages) ---
export const fetchConfig = () =>
  api.get('/config').then(r => r.data);

export const saveConfig = (config) =>
  api.post('/config', config).then(r => r.data);

// --- Webhook events ---
export const fetchWebhookEvents = (limit = 50) =>
  api.get('/webhooks/events', { params: { limit } }).then(r => r.data);
