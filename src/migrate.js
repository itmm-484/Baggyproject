// src/migrate.js
const { Client } = require("pg");
require("dotenv").config();

async function migrate() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });

  await client.connect();

  await client.query(`
    CREATE TABLE IF NOT EXISTS baggy_orders (
      id SERIAL PRIMARY KEY,
      order_id BIGINT,
      code TEXT,              -- código do pedido
      total NUMERIC,          -- valor total
      desconto NUMERIC,       -- desconto aplicado
      estado TEXT,            -- estado no endereço

      data_pedido DATE,
      hora_pedido TIME,
      cliente TEXT,
      email TEXT,
      telefone TEXT,
      documento TEXT,
      produto TEXT,
      quantidade INT,
      preco_unitario NUMERIC,
      preco_total NUMERIC,
      forma_pagamento TEXT,
      parcelas INT,
      status_pagamento TEXT,
      entrega TEXT,
      valor_frete NUMERIC,
      cidade TEXT,
      cep TEXT,
      status_pedido TEXT,

      log_bruto JSONB,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);

  console.log("Migração concluída ✅");

  await client.end();
}

migrate().catch(err => {
  console.error("Erro na migration:", err);
});
