require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { saveOrder, ensureDb } = require('./db');

function randInt(min, max) { return Math.floor(Math.random()*(max-min+1))+min }
function nowDB() { const d=new Date(); const s = d.toISOString().slice(0,19).replace('T',' '); return s }

async function run() {
  await ensureDb();
  const samplePath = path.join(__dirname,'..','sample_order.json');
  const base = JSON.parse(fs.readFileSync(samplePath,'utf8'));

  const startId = 50000000 + randInt(1000,9999);
  for (let i=1;i<=5;i++){
    const clone = JSON.parse(JSON.stringify(base));
    const id = startId + i;
    const code = (''+randInt(10000000000000,99999999999999));
    const fname = ['Ana','Bruno','Carla','Diego','Emanuel'][i-1];
    const lname = ['Silva','Pereira','Oliveira','Costa','Alves'][i-1];
    clone.id = id;
    clone.event = 'order.created';
    if (clone.data) {
      clone.data.id = id;
      clone.data.code = code;
      clone.data.created_at = nowDB();
      clone.data.updated_at = clone.data.created_at;
      clone.data.customer = clone.data.customer || {};
      clone.data.customer.first_name = fname;
      clone.data.customer.last_name = lname;
      clone.data.customer.email = (fname+"."+lname+"@example.com").toLowerCase();
      clone.data.customer.phone = ''+randInt(11900000000,11999999999);
      // randomize items: 1-3 items, adjust totals
      const sampleItems = clone.data.items || [];
      const itemCount = randInt(1,3);
      const newItems = [];
      for (let j=0;j<itemCount;j++){
        const s = sampleItems[j % sampleItems.length] || sampleItems[0];
        const it = JSON.parse(JSON.stringify(s));
        it.id = it.id + i*10 + j;
        it.quantity = randInt(1,2);
        const price = parseFloat(it.price) || randInt(10,99);
        it.price = (price).toFixed(2);
        it.total = (price * it.quantity).toFixed(2);
        newItems.push(it);
      }
      clone.data.items = newItems;
      // recompute totals
      const total = newItems.reduce((s,it)=>s + parseFloat(it.total||0),0);
      clone.data.subtotal = total.toFixed(2);
      clone.data.total = (total + (parseFloat(clone.data.shipping && clone.data.shipping.price || 0))).toFixed(2);
    }

    console.log('inserting fake order', clone.data && clone.data.id, clone.data && clone.data.customer && clone.data.customer.email);
    await saveOrder(clone);
  }
  console.log('done');
}

run().catch(err=>{ console.error(err); process.exit(1); });
