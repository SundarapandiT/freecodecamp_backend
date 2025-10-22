require('dotenv').config();
const express = require('express');
const cors = require('cors');
const badyParser = require('body-parser')
const dns = require('dns');
const app = express();
let urls = [];

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());

app.use('/public', express.static(`${process.cwd()}/public`));
app.use(badyParser.urlencoded({extended : true}));

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint
app.get('/api/hello', function(req, res) {
  res.json({ greeting: 'hello API' });
});

app.post('/api/shorturl', (req, res) => {
  let inputUrl = req.body.url
  let hostname = new URL(inputUrl).hostname
  dns.lookup(hostname, (err) => {
    if(err) return res.json({error : "Invalid URL"})
    
    const short = urls.length + 1;
    urls.push({ original_url: inputUrl, short_url: short });
    res.json({ original_url: inputUrl, short_url: short });
  })
})

app.get("/api/shorturl/:short", (req, res) => {
  const short = parseInt(req.params.short);
  const entry = urls.find(u => u.short_url === short);
  if (entry) {
    res.redirect(entry.original_url);
  } else {
    res.json({ error: "No short URL found for given input" });
  }
});


app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});
