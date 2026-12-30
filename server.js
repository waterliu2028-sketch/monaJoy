import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const distDir = path.join(__dirname, 'dist');

app.disable('x-powered-by');

app.get('/healthz', (_req, res) => {
  res.status(200).json({ ok: true });
});

// Same-origin TTS audio proxy with in-memory LRU cache.
// Solves cross-origin / Referer / Safari ITP / Huawei HarmonyOS / WeChat WebView audio drops.
const TTS_CACHE_MAX = 600;
const ttsCache = new Map();

function getCachedAudio(key) {
  if (!ttsCache.has(key)) return null;
  const val = ttsCache.get(key);
  ttsCache.delete(key);
  ttsCache.set(key, val);
  return val;
}

function setCachedAudio(key, buf) {
  if (ttsCache.size >= TTS_CACHE_MAX) {
    const oldest = ttsCache.keys().next().value;
    ttsCache.delete(oldest);
  }
  ttsCache.set(key, buf);
}

async function fetchUpstreamTTS(text, lang) {
  const q = encodeURIComponent(text);
  const candidates =
    lang === 'zh'
      ? [
          {
            url: `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=zh-CN&q=${q}`,
            headers: { 'User-Agent': 'Mozilla/5.0' },
          },
          {
            url: `https://dict.youdao.com/dictvoice?audio=${q}&le=zh`,
            headers: { 'User-Agent': 'Mozilla/5.0' },
          },
          {
            url: `https://fanyi.baidu.com/gettts?lan=zh&text=${q}&spd=5&source=web`,
            headers: { 'User-Agent': 'Mozilla/5.0' },
          },
        ]
      : [
          {
            url: `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=en&q=${q}`,
            headers: { 'User-Agent': 'Mozilla/5.0' },
          },
          {
            url: `https://dict.youdao.com/dictvoice?audio=${q}&type=2`,
            headers: { 'User-Agent': 'Mozilla/5.0' },
          },
          {
            url: `https://fanyi.baidu.com/gettts?lan=en&text=${q}&spd=4&source=web`,
            headers: { 'User-Agent': 'Mozilla/5.0' },
          },
        ];

  for (const item of candidates) {
    try {
      const resp = await fetch(item.url, {
        headers: item.headers,
        signal: AbortSignal.timeout(4000),
      });
      if (!resp.ok) continue;
      const ct = (resp.headers.get('content-type') || '').toLowerCase();
      if (!ct.includes('audio') && !ct.includes('mpeg') && !ct.includes('octet-stream')) {
        continue;
      }
      const buf = Buffer.from(await resp.arrayBuffer());
      if (buf.length >= 400) {
        return buf;
      }
    } catch {
      // Try next upstream TTS provider
    }
  }
  return null;
}

app.get('/api/tts', async (req, res) => {
  const rawText = String(req.query.text || '').trim();
  const lang = req.query.lang === 'zh' ? 'zh' : 'en';
  if (!rawText || rawText.length > 140) {
    return res.status(400).json({ error: 'Invalid text' });
  }

  const cacheKey = `${lang}:${rawText.toLowerCase()}`;
  const cached = getCachedAudio(cacheKey);
  if (cached) {
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.status(200).send(cached);
  }

  const audioBuf = await fetchUpstreamTTS(rawText, lang);
  if (!audioBuf) {
    return res.status(502).json({ error: 'TTS unavailable' });
  }

  setCachedAudio(cacheKey, audioBuf);
  res.setHeader('Content-Type', 'audio/mpeg');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  return res.status(200).send(audioBuf);
});

app.use(express.static(distDir, {
  maxAge: '1h',
  setHeaders(res, filePath) {
    if (filePath.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-cache');
    }
  },
}));

app.get('*', (_req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

const port = Number(process.env.PORT || 8080);
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

app.listen(port, host, () => {
  console.log(`MonaJoy running at http://localhost:${port}`);
});
