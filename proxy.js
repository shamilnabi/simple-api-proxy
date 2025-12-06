const express = require('express');
const axios = require('axios');
const https = require('https');
const app = express();

app.use(express.json());

// Log incoming requests for debugging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

const BASE_HOST = process.env.BASE_HOST;

// Proxy all requests
app.use(async (req, res) => {
  try {
    // Remove hop-by-hop headers
    const { host, connection, 'content-length': contentLength, ...headers } = req.headers;

    // Add or override required headers here
    headers['Host'] = BASE_HOST;
    // headers['Authorization'] = 'Bearer YOUR_TOKEN'; // Uncomment and set if needed
    // headers['X-API-Key'] = 'YOUR_API_KEY'; // Uncomment and set if needed

    console.log('Forwarding request to:', `https://${BASE_HOST}${req.path}`);
    console.log('Headers:', headers);

    const response = await axios({
      method: req.method,
      url: `https://${BASE_HOST}${req.path}`,
      data: req.body,
      headers: headers,
      httpsAgent: new https.Agent({
        rejectUnauthorized: false // Disable SSL verification (for internal/self-signed certs)
      })
    });

    // Forward the response
    res.status(response.status).send(response.data);
  } catch (error) {
    console.error('Proxy error:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
      res.status(error.response.status).send(error.response.data);
    } else {
      res.status(500).send({ error: 'Proxy request failed', details: error.message });
    }
  }
});

const PORT = 8080;
app.listen(PORT, () => {
  console.log(`Proxy server running on port ${PORT}`);
});
