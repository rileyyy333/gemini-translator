const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta';

const ALLOWED_ORIGINS = new Set([
  'https://ps-translator.vercel.app',
  'https://gemini-translator-bice.vercel.app',
  'https://rileyyy333.github.io'
]);

function getAllowedOrigin(origin) {
  if (!origin) return '';
  if (ALLOWED_ORIGINS.has(origin)) return origin;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return origin;
  return '';
}

function setCors(req, res) {
  const origin = req.headers.origin || '';
  const allowed = getAllowedOrigin(origin);
  if (allowed) {
    res.setHeader('Access-Control-Allow-Origin', allowed);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Access-Code');
  res.setHeader('Access-Control-Max-Age', '86400');
}

export default async function handler(req, res) {
  setCors(req, res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: { message: 'Method not allowed.' } });

  const origin = req.headers.origin;
  if (origin && !getAllowedOrigin(origin)) {
    return res.status(403).json({ error: { message: 'Origin not allowed.' } });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: { message: 'Server missing GEMINI_API_KEY.' } });
  }

  if (process.env.ACCESS_CODE && req.headers['x-access-code'] !== process.env.ACCESS_CODE) {
    return res.status(401).json({ error: { message: 'Invalid or missing access code.', code: 401 } });
  }

  try {
    const upstream = await fetch(`${GEMINI_BASE}/models?pageSize=100&key=${encodeURIComponent(apiKey)}`);
    const text = await upstream.text();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.status(upstream.status).send(text);
  } catch {
    return res.status(502).json({ error: { message: 'Upstream Gemini models request failed.' } });
  }
}
