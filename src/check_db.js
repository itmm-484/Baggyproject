require('dotenv').config();
const { Pool } = require('pg');

async function run() {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL not set');
    process.exit(1);
  }
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const res = await pool.query("SELECT id, code, customer_id, total, subtotal, payment_status, status, created_at, inserted_at FROM baggy_orders ORDER BY inserted_at DESC LIMIT 10");
  console.log('latest orders:', res.rows);
  const items = await pool.query('SELECT order_id, count(*) AS cnt FROM baggy_order_items GROUP BY order_id ORDER BY order_id DESC LIMIT 10');
  console.log('items per order (some):', items.rows);
  await pool.end();
}

run().catch(err => { console.error(err); process.exit(1); });
