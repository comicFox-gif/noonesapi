const axios = require('axios');

let cachedToken = null;
let tokenExpiry = null;

async function getToken() {
  if (cachedToken && tokenExpiry && Date.now() < tokenExpiry) {
    return cachedToken;
  }

  const params = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: process.env.NOONES_CLIENT_ID,
    client_secret: process.env.NOONES_CLIENT_SECRET,
  });

  const response = await axios.post(
    'https://auth.noones.com/oauth2/token',
    params.toString(),
    { headers: { 'content-type': 'application/x-www-form-urlencoded' } }
  );

  cachedToken = response.data.access_token;
  // Subtract 5 minutes from expiry as a safety buffer
  tokenExpiry = Date.now() + (response.data.expires_in - 300) * 1000;

  console.log('Access token refreshed, expires in', response.data.expires_in, 'seconds');
  return cachedToken;
}

async function apiCall(method, path, data = {}) {
  const token = await getToken();

  const config = {
    method,
    url: `https://api.noones.com${path}`,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json; version=1',
      'Content-Type': 'application/json',
    },
  };

  if (method === 'GET') {
    config.params = data;
  } else {
    config.data = data;
  }

  const response = await axios(config);
  return response.data;
}

module.exports = { getToken, apiCall };
