const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta';

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Access-Code');
}

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: { message: 'Method not allowed.' } });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: { message: 'Server missing GEMINI_API_KEY.' } });
  }

  if (process.env.ACCESS_CODE && req.headers['x-access-code'] !== process.env.ACCESS_CODE) {
    return res.status(401).json({ error: { message: 'Invalid or missing access code.', code: 401 } });
  }

  const upstream = await fetch(`${GEMINI_BASE}/models?pageSize=100&key=${encodeURIComponent(apiKey)}`);
  const text = await upstream.text();
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  return res.status(upstream.status).send(text);
}
