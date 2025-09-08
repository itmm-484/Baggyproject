require('dotenv').config();
const fs = require('fs');
const { saveOrder, ensureDb } = require('./db');

async function run() {
  await ensureDb();
  const sample = JSON.parse(fs.readFileSync(require('path').join(__dirname,'..','sample_order.json'),'utf8'));
  await saveOrder(sample);
  console.log('sample saved');
}

run().catch(err=>{ console.error(err); process.exit(1); });
