// src/migrate_add_coupon.js
const { Client } = require("pg");
require("dotenv").config();

async function migrate() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });

  await client.connect();

  // adiciona a coluna cupom se não existir
  await client.query(`
    ALTER TABLE baggy_orders
    ADD COLUMN IF NOT EXISTS cupom TEXT
  `);

  console.log("Coluna 'cupom' adicionada ✅");

  await client.end();
}

migrate().catch(err => {
  console.error("Erro na migration:", err);
});
