// src/index.js
require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const { saveOrder, ensureDb } = require('./db');

const PORT = process.env.PORT || 3000;
const app = express();

app.use(bodyParser.json());

app.get('/', (req, res) => res.send('Baggy webhook listener running'));

// Webhook endpoint
app.post('/webhook', async (req, res) => {
  try {
    const payload = req.body;
    console.log('📦 incoming webhook', payload && payload.id, payload && payload.event);

    if (!payload || !payload.id) {
      return res.status(400).json({ error: 'invalid payload' });
    }

    await saveOrder(payload);

    return res.status(200).json({ status: 'ok' });
  } catch (err) {
    console.error('❌ error saving order', err && err.stack ? err.stack : err);
    return res.status(500).json({ error: 'server error' });
  }
});

async function start() {
  await ensureDb();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 listening on http://0.0.0.0:${PORT}`);
  });
}

start().catch(err => {
  console.error('failed to start', err);
  process.exit(1);
}); 
