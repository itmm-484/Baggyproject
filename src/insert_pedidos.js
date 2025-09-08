// insert_pedidos.js
const { Client } = require("pg");
require("dotenv").config();

// lista de pedidos com seus itens
const pedidos = [
  {
    order_id: 46753525,
    code: "17567485092014",
    total: 209.70,
    desconto: 0,
    estado: "SP",
    data_pedido: "2025-09-01",
    hora_pedido: "14:41:00",
    cliente: "CARLA FLORINDO",
    email: "carlalimafl@gmail.com",
    telefone: "11971678601",
    documento: "44268888837",
    forma_pagamento: "Cartão de Crédito",
    parcelas: 6,
    status_pagamento: "approved",
    entrega: "PAC",
    valor_frete: 0.00,
    cidade: "Cajamar",
    cep: "07791075",
    status_pedido: "invoiced",
    cupom: null,
    itens: [
      { produto: "pó hidratante de tapioca até embaixo d'água - maria margarida", quantidade: 1, preco_unitario: 69.90, preco_total: 69.90 },
      { produto: "fixador até embaixo d'água", quantidade: 1, preco_unitario: 69.90, preco_total: 69.90 },
      { produto: "até embaixo d'água drops", quantidade: 1, preco_unitario: 69.90, preco_total: 69.90 },
      { produto: "margariglow blossom kiss (brinde)", quantidade: 1, preco_unitario: 0.00, preco_total: 0.00 },
      { produto: "Mimo Surpresa (brinde)", quantidade: 1, preco_unitario: 0.00, preco_total: 0.00 }
    ]
  },
  {
    order_id: 46746514,
    code: "17567183167476",
    total: 199.70,
    desconto: 0,
    estado: "PR",
    data_pedido: "2025-09-01",
    hora_pedido: "06:18:00",
    cliente: "Ana Ressetti",
    email: "karolineressetti7@gmail.com",
    telefone: "42999822790",
    documento: "11578766923",
    forma_pagamento: "Cartão de Crédito",
    parcelas: 6,
    status_pagamento: "approved",
    entrega: "PAC",
    valor_frete: 0.00,
    cidade: "Castro",
    cep: "84172050",
    status_pedido: "shipped",
    cupom: null,
    itens: [
      { produto: "mini pó hidratante de tapioca 4 g", quantidade: 1, preco_unitario: 49.90, preco_total: 49.90 },
      { produto: "blush margaripetala margarida", quantidade: 1, preco_unitario: 79.90, preco_total: 79.90 },
      { produto: "até embaixo d'água drops", quantidade: 1, preco_unitario: 69.90, preco_total: 69.90 },
      { produto: "margariglow forever pink (brinde)", quantidade: 1, preco_unitario: 0.00, preco_total: 0.00 },
      { produto: "Mimo Surpresa (brinde)", quantidade: 1, preco_unitario: 0.00, preco_total: 0.00 }
    ]
  },
  {
    order_id: 46747781,
    code: "17567299324474",
    total: 79.31,
    desconto: 0,
    estado: "RS",
    data_pedido: "2025-09-01",
    hora_pedido: "09:32:00",
    cliente: "Malena Caminha",
    email: "caminha.malena@gmail.com",
    telefone: "51999247200",
    documento: "60180517023",
    forma_pagamento: "Cartão de Crédito",
    parcelas: 5,
    status_pagamento: "approved",
    entrega: "PAC",
    valor_frete: 29.41,
    cidade: "Porto Alegre",
    cep: "91920290",
    status_pedido: "shipped",
    cupom: null,
    itens: [
      { produto: "mini pó hidratante de tapioca 4 g", quantidade: 1, preco_unitario: 49.90, preco_total: 49.90 }
    ]
  }
];

async function inserirPedidos() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });

  await client.connect();

  for (const pedido of pedidos) {
    for (const item of pedido.itens) {
      try {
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
            pedido.order_id,
            pedido.code,
            pedido.total,
            pedido.desconto,
            pedido.estado,
            pedido.data_pedido,
            pedido.hora_pedido,
            pedido.cliente,
            pedido.email,
            pedido.telefone,
            pedido.documento,
            item.produto,
            item.quantidade,
            item.preco_unitario,
            item.preco_total,
            pedido.forma_pagamento,
            pedido.parcelas,
            pedido.status_pagamento,
            pedido.entrega,
            pedido.valor_frete,
            pedido.cidade,
            pedido.cep,
            pedido.status_pedido,
            pedido.cupom,
            JSON.stringify({ origem: "inserido manualmente" })
          ]
        );
        console.log(`✅ Pedido ${pedido.code} - Produto: ${item.produto} inserido`);
      } catch (err) {
        console.error(`❌ Erro ao inserir produto ${item.produto} do pedido ${pedido.code}:`, err);
      }
    }
  }

  await client.end();
}

inserirPedidos();
