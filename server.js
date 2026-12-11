const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT || 3000);
const API_KEY = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
const ROOT = __dirname;
const MODEL = 'gemini-3.5-flash-lite';
const rate = new Map();

function send(res, status, data, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' });
  res.end(type.startsWith('application/json') ? JSON.stringify(data) : data);
}

const server = http.createServer(async (req, res) => {
  const ip = req.socket.remoteAddress || 'local';
  if (req.method === 'POST' && req.url === '/api/tutor') {
    if (!API_KEY) return send(res, 503, { error: 'Gemini API key is not configured. Follow the README setup steps.' });
    const now = Date.now();
    const recent = (rate.get(ip) || []).filter(t => now - t < 60000);
    if (recent.length >= 15) return send(res, 429, { error: 'Please wait a minute before asking more questions.' });
    recent.push(now); rate.set(ip, recent);
    try {
      let raw = '';
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 12000) return send(res, 413, { error: 'That request is too long. Please shorten it.' });
      }
      const body = JSON.parse(raw || '{}');
      const topic = String(body.topic || '').trim().slice(0, 2500);
      if (!topic) return send(res, 400, { error: 'Please enter a topic or question.' });
      const subject = String(body.subject || 'General').slice(0, 60);
      const level = String(body.level || 'Beginner').slice(0, 40);
      const task = String(body.task || 'Explain this topic simply with examples').slice(0, 120);
      const history = Array.isArray(body.history) ? body.history.slice(-8).map(m => ({
        role: m.role === 'model' ? 'model' : 'user',
        parts: [{ text: String(m.text || '').slice(0, 3000) }]
      })) : [];
      const system = `You are StudySpace's friendly school study tutor. Explain accurately at ${level} level, for the subject ${subject}. Use simple language, short headings and examples. Be encouraging, do not just give unexplained answers, and ask one helpful check-for-understanding question when appropriate. Follow this requested task: ${task}. If a question is ambiguous, say what you are assuming. Do not claim certainty when unsure.`;
      const contents = [...history, { role: 'user', parts: [{ text: topic }] }];
      const apiRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': API_KEY },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents, generationConfig: { temperature: 0.5, maxOutputTokens: 1200 } })
      });
      const result = await apiRes.json().catch(() => ({}));
      if (!apiRes.ok) {
        const msg = result?.error?.message || `Gemini API returned HTTP ${apiRes.status}`;
        return send(res, 502, { error: msg });
      }
      const answer = (result.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('\n').trim();
      if (!answer) return send(res, 502, { error: 'Gemini did not return text. Try asking in a different way.' });
      return send(res, 200, { answer });
    } catch (err) {
      return send(res, 400, { error: err instanceof SyntaxError ? 'Invalid request format.' : 'Could not process the request. Please try again.' });
    }
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'Method not allowed.' });
  let pathname = decodeURIComponent((req.url || '/').split('?')[0]);
  if (pathname === '/') pathname = '/study_hub.html';
  const file = path.resolve(ROOT, '.' + pathname);
  if (!file.startsWith(ROOT + path.sep) && file !== path.join(ROOT, 'study_hub.html')) return send(res, 403, { error: 'Forbidden' });
  fs.readFile(file, (err, data) => {
    if (err) return send(res, 404, { error: 'Not found' });
    const ext = path.extname(file);
    const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml' };
    res.writeHead(200, { 'Content-Type': types[ext] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' });
    res.end(req.method === 'HEAD' ? undefined : data);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`StudySpace is running at http://localhost:${PORT}`);
  console.log(API_KEY ? 'Gemini key detected. Keep this terminal open while studying.' : 'Gemini key missing. Add GEMINI_API_KEY and restart.');
});
