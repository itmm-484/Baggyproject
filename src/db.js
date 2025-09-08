// src/db.js
console.log("db.js carregado ✅");

const { Client } = require("pg");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const client = new Client({
  connectionString: process.env.DATABASE_URL,
});

client.connect().catch(err => {
  console.error("Erro conectando ao Postgres:", err);
});

const fallbackFile = path.join(__dirname, "../data/orders.json");

async function saveOrder(order) {
  console.log("saveOrder foi chamado 🚀");

  try {
    // normaliza -> sempre usa "data"
    const data = order.data ? order.data : order;

    // debug
    console.log("DEBUG salvar pedido:", {
      id: data.id,
      code: data.code,
      total: data.total,
      discount: data.discount
    });

    // data + hora
    const dataHora = (data.created_at || "").split(" ");
    const dataPedido = dataHora[0] || null;
    const horaPedido = dataHora[1] || null;

    // cliente
    const cliente = data.customer
      ? `${data.customer.first_name || ""} ${data.customer.last_name || ""}`
      : "";
    const email = data.customer?.email || "";
    const telefone = data.customer?.phone || "";
    const documento = data.customer?.doc || "";

    // pagamento
    const pagamento = data.payment?.name || "Não informado";
    const parcelas = data.payment?.parcels || null;
    const statusPagamento = data.payment_status || "";

    // entrega
    const entrega = data.shipping?.name || "";
    const valorFrete = data.shipping?.price || 0;
    const cidade = data.address?.city || "";
    const estado = data.address?.state || "";
    const cep = data.address?.zipcode || "";

    // status do pedido
    const statusPedido = data.status || "";

    // campos extras
    const codigoPedido = data.code ? String(data.code) : null;
    const totalPedido = data.total ? parseFloat(data.total) : null;
    const descontoPedido = data.discount ? parseFloat(data.discount) : null;

    // cupom (primeiro desconto encontrado, se houver)
    const cupom = (Array.isArray(data.discounts) && data.discounts.length > 0)
      ? data.discounts[0].code || data.discounts[0].name || null
      : null;

    // cada item do pedido gera uma linha
    if (Array.isArray(data.items)) {
      for (const item of data.items) {
        await client.query(
          `INSERT INTO baggy_orders (
            order_id, code, total, desconto, estado,
            data_pedido, hora_pedido, cliente, email, telefone, documento,
            produto, quantidade, preco_unitario, preco_total,
            forma_pagamento, parcelas, status_pagamento,
            entrega, valor_frete, cidade, cep,
            status_pedido, cupom, log_bruto
          )
          VALUES ($1,$2,$3,$4,$5,
                  $6,$7,$8,$9,$10,$11,
                  $12,$13,$14,$15,
                  $16,$17,$18,
                  $19,$20,$21,$22,
                  $23,$24,$25)`,
          [
            data.id,
            codigoPedido,
            totalPedido,
            descontoPedido,
            estado,

            dataPedido,
            horaPedido,
            cliente,
            email,
            telefone,
            documento,

            item.name,
            item.quantity,
            item.price ? parseFloat(item.price) : null,
            item.total ? parseFloat(item.total) : null,

            pagamento,
            parcelas,
            statusPagamento,

            entrega,
            valorFrete,
            cidade,
            cep,

            statusPedido,
            cupom, // 👈 novo campo
            JSON.stringify(order), // log bruto do webhook inteiro
          ]
        );
      }
    }

    console.log(`Pedido ${data.id} salvo com sucesso ✅`);
  } catch (err) {
    console.error("Erro salvando pedido:", err);

    // fallback em arquivo local
    try {
      let orders = [];
      if (fs.existsSync(fallbackFile)) {
        orders = JSON.parse(fs.readFileSync(fallbackFile));
      }
      orders.push(order);
      fs.writeFileSync(fallbackFile, JSON.stringify(orders, null, 2));
      console.log("Pedido salvo no arquivo local (fallback).");
    } catch (fileErr) {
      console.error("Erro salvando no arquivo local:", fileErr);
    }
  }
}

async function ensureDb() {
  try {
    await client.query("SELECT 1");
    console.log("Conexão com o banco OK ✅");
  } catch (err) {
    console.error("Banco indisponível, usando fallback:", err.message);
  }
}

module.exports = { saveOrder, ensureDb };
