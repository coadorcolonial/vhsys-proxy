const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const VHSYS_BASE = 'https://api.vhsys.com/v2';

app.all('/api/*', async (req, res) => {
  const path = req.path.replace('/api', '');
  const url = VHSYS_BASE + path + (req.url.includes('?') ? '?' + req.url.split('?')[1] : '');

  const at = req.headers['access-token'];
  const st = req.headers['secret-access-token'];

  if (!at || !st) {
    return res.status(401).json({ error: 'Tokens não informados.' });
  }

  try {
    const options = {
      method: req.method,
      headers: {
        'access-token': at,
        'secret-access-token': st,
        'Content-Type': 'application/json',
      },
    };

    if (['POST', 'PUT', 'PATCH'].includes(req.method) && req.body) {
      options.body = JSON.stringify(req.body);
    }

    const response = await fetch(url, options);
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/', (req, res) => res.json({ status: 'VHsys Proxy rodando!' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Proxy rodando na porta ${PORT}`));
