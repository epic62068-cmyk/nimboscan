const ALLOWED = new Set(['gemini-4-hydrogen', 'gemini-3.5-flash-lite']);

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: { message: 'Method not allowed' } }) };
  }
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return { statusCode: 500, body: JSON.stringify({ error: { message: 'Missing server key' } }) };
  }
  try {
    const { model, payload } = JSON.parse(event.body || '{}');
    if (!ALLOWED.has(model) || !payload) {
      return { statusCode: 400, body: JSON.stringify({ error: { message: 'Bad request' } }) };
    }
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }
    );
    const text = await res.text();
    return {
      statusCode: res.status,
      headers: { 'Content-Type': 'application/json' },
      body: text
    };
  } catch {
    return { statusCode: 502, body: JSON.stringify({ error: { message: 'Timeout' } }) };
  }
};
