// kuaichaproxy - HTTP API proxy for Kuaicha API
import express from 'express';
import { getConfig } from './env.js';
import { discover, call } from './kuaicha-client.js';

const config = getConfig();
const app = express();

app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'kuaichaproxy', baseUrl: config.baseUrl });
});

// Discover endpoint
app.post('/discover', async (req, res) => {
  const { query, limit, category_id } = req.body;

  if (!query || typeof query !== 'string') {
    return res.status(400).json({ error: 'query is required and must be a string' });
  }

  try {
    console.log(`[${new Date().toISOString()}] POST /discover query="${query}"`);
    const result = await discover(query, { limit, categoryId: category_id });
    res.json(result);
  } catch (err) {
    console.error(`[${new Date().toISOString()}] /discover error: ${err.message}`);
    res.status(502).json({ error: err.message });
  }
});

// Call endpoint
app.post('/call', async (req, res) => {
  const { tool_id, params } = req.body;

  if (!tool_id || typeof tool_id !== 'string') {
    return res.status(400).json({ error: 'tool_id is required and must be a string' });
  }

  try {
    console.log(`[${new Date().toISOString()}] POST /call tool_id="${tool_id}"`);
    const result = await call(tool_id, params || {});
    res.json(result);
  } catch (err) {
    console.error(`[${new Date().toISOString()}] /call error: ${err.message}`);
    res.status(502).json({ error: err.message });
  }
});

app.listen(config.port, '0.0.0.0', () => {
  console.log(`kuaichaproxy running on http://0.0.0.0:${config.port}`);
  console.log(`Forwarding to: ${config.baseUrl}`);
});
