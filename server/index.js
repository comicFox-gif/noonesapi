// Local development entry point only.
// Vercel uses api/index.js instead.
require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Noones dashboard server running on http://localhost:${PORT}`);
  if (!process.env.NOONES_CLIENT_ID || !process.env.NOONES_CLIENT_SECRET) {
    console.warn(
      'WARNING: NOONES_CLIENT_ID or NOONES_CLIENT_SECRET not set. Copy .env.example to server/.env'
    );
  }
});
