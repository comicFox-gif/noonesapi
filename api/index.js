// Vercel serverless entry point — imports the Express app
require('dotenv').config({ path: require('path').join(__dirname, '../server/.env') });
module.exports = require('../server/app');
