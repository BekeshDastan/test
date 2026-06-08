const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const path = require('path');
const app = express();
app.use(cors());
app.use(express.json({limit:'5mb'}));

// Serve static files (index.html, app.js, styles.css) from project root
const staticDir = path.join(__dirname);
app.use(express.static(staticDir));

// Simple proxy for GREEN-API to avoid CORS when testing locally.
// Proxy endpoint: /proxy/waInstance{ID}/<method>/{TOKEN}
// For production deploy to Vercel/Render/Heroku and enable HTTPS.
app.all('/proxy/*', async (req, res) => {
  try{
    const path = req.params[0];
    const target = `https://api.green-api.com/${path}`;
    const headers = Object.assign({}, req.headers);
    delete headers.host;
    delete headers['accept-encoding'];

    const init = { method: req.method, headers };
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      init.body = JSON.stringify(req.body);
      init.headers['content-type'] = 'application/json';
    }

    const upstream = await fetch(target, init);
    const text = await upstream.text();
    const contentType = upstream.headers.get('content-type') || 'text/plain';
    res.status(upstream.status).set('content-type', contentType).send(text);
  }catch(err){
    res.status(500).json({error: err.message});
  }
});

// Fallback: serve index.html for root
app.get('/', (req, res) => {
  res.sendFile(path.join(staticDir, 'index.html'));
});

const port = process.env.PORT || 3000;
app.listen(port, ()=>console.log(`Proxy listening on http://localhost:${port}`));
