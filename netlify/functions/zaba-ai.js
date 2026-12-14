// zaba-ai - Gemini Free version
// Uses GEMINI_API_KEY from Netlify Environment Variables

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  };
  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers, body: JSON.stringify({ error: 'method_not_allowed' }) };

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return { statusCode: 503, headers, body: JSON.stringify({ error: 'not_configured' }) };

  let body = {};
  try { body = JSON.parse(event.body || '{}'); } catch(e){}
  const messages = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
  const lastUser = [...messages].reverse().find(m => m.role === 'user');
  const prompt = lastUser ? lastUser.content : 'Hello';

  const history = messages.slice(0, -1).map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(m.content || '').slice(0, 1500) }]
  }));

  const system = "You are zaba AI, a helpful hotel and restaurant business assistant for ZABA tech shops in Pakistan. Answer in the same language the user uses (Urdu / Roman Urdu / English). Help with menu, sales, orders, reports, and business growth. Keep answers short and clear.";

  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: system }] },
        contents: [...history, { role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 800 }
      })
    });
    const j = await r.json();
    const reply = j?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!reply) return { statusCode: 500, headers, body: JSON.stringify({ error: 'no_reply' }) };
    return { statusCode: 200, headers, body: JSON.stringify({ reply }) };
  } catch(e) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: 'gemini_failed' }) };
  }
};
