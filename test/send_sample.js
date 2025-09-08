const axios = require('axios');
const fs = require('fs');
const path = require('path');

const samplePath = path.join(__dirname, '..', 'sample_order.json');
const sample = JSON.parse(fs.readFileSync(samplePath, 'utf8'));

const url = process.env.WEBHOOK_URL || 'http://localhost:3000/webhook';

axios.post(url, sample).then(res => {
  console.log('status', res.status, res.data);
}).catch(err => {
  console.error('failed - message:', err && err.message);
  if (err && err.response) {
    console.error('response status:', err.response.status);
    console.error('response data:', err.response.data);
  }
  if (err && err.stack) console.error(err.stack);
});
