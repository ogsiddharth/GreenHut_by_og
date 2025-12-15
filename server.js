const express = require('express');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'server_data');
const STORE_FILE = path.join(DATA_DIR, 'store.json');
const MENU_FILE = path.join(DATA_DIR, 'menu.json');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);

function readStore(){
  try{ return JSON.parse(fs.readFileSync(STORE_FILE,'utf8')) }catch(e){
    const init = { orders:[], bookings:[], reviews:[] };
    fs.writeFileSync(STORE_FILE, JSON.stringify(init,null,2));
    return init;
  }
}

function writeStore(data){ fs.writeFileSync(STORE_FILE, JSON.stringify(data,null,2)) }

app.use(cors());
app.use(bodyParser.json());

// Serve static site
app.use(express.static(path.join(__dirname)));

// API: menu
app.get('/api/menu', (req,res)=>{
  try{
    const menu = JSON.parse(fs.readFileSync(MENU_FILE,'utf8'))
    res.json(menu)
  }catch(e){ res.status(500).json({error:'menu not found'}) }
});

// API: orders
app.get('/api/orders',(req,res)=>{
  const store = readStore(); res.json(store.orders.reverse());
});

app.post('/api/orders',(req,res)=>{
  const store = readStore();
  const order = req.body;
  order.id = order.id || ('ORD-'+Date.now());
  order.time = new Date().toISOString();
  order.status = order.status || 'Pending';
  store.orders.push(order);
  writeStore(store);
  res.json(order);
});

app.patch('/api/orders/:id',(req,res)=>{
  const id = req.params.id;
  const store = readStore();
  const ord = store.orders.find(o=>String(o.id)===String(id));
  if(!ord) return res.status(404).json({error:'not found'});
  Object.assign(ord, req.body);
  writeStore(store);
  res.json(ord);
});

// bookings
app.get('/api/bookings',(req,res)=>{
  const store = readStore(); res.json(store.bookings.reverse());
});

app.post('/api/bookings',(req,res)=>{
  const store = readStore();
  const bk = req.body; bk.id = bk.id || ('BK-'+Date.now()); bk.time = new Date().toISOString();
  store.bookings.push(bk); writeStore(store); res.json(bk);
});

// reviews
app.get('/api/reviews',(req,res)=>{
  const store = readStore(); res.json(store.reviews.reverse());
});

app.post('/api/reviews',(req,res)=>{
  const store = readStore(); const rv = req.body; rv.id = rv.id || Date.now(); rv.time = new Date().toISOString(); store.reviews.push(rv); writeStore(store); res.json(rv);
});

// fallback
app.use((req,res)=>{ res.status(404).sendFile(path.join(__dirname,'index.html')) })

app.listen(PORT, ()=>console.log('Server listening on http://localhost:'+PORT));
