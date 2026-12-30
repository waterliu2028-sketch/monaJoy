// Tencent EdgeOne Pages Edge Function:
// Same-origin /api/tts audio proxy (Youdao -> Baidu -> Google fallback)
// Eliminates cross-origin / Referer / Safari ITP / Huawei HarmonyOS audio drops.

export async function onRequest(context) {
  const reqUrl = new URL(context.request.url);
  const text = String(reqUrl.searchParams.get('text') || '').trim();
  const lang = reqUrl.searchParams.get('lang') === 'zh' ? 'zh' : 'en';

  if (!text || text.length > 140) {
    return new Response(JSON.stringify({ error: 'Invalid text' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const q = encodeURIComponent(text);
  const candidates =
    lang === 'zh'
      ? [
          `https://dict.youdao.com/dictvoice?audio=${q}&le=zh`,
          `https://fanyi.baidu.com/gettts?lan=zh&text=${q}&spd=5&source=web`,
          `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=zh-CN&q=${q}`,
        ]
      : [
          `https://dict.youdao.com/dictvoice?audio=${q}&type=2`,
          `https://fanyi.baidu.com/gettts?lan=en&text=${q}&spd=4&source=web`,
          `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=en&q=${q}`,
        ];

  for (const url of candidates) {
    try {
      const resp = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
      });
      if (!resp.ok) continue;
      const ct = (resp.headers.get('content-type') || '').toLowerCase();
      if (!ct.includes('audio') && !ct.includes('mpeg') && !ct.includes('octet-stream')) {
        continue;
      }
      const buf = await resp.arrayBuffer();
      if (buf.byteLength >= 400) {
        return new Response(buf, {
          status: 200,
          headers: {
            'Content-Type': 'audio/mpeg',
            'Cache-Control': 'public, max-age=86400',
          },
        });
      }
    } catch {
      // Try next upstream TTS source
    }
  }

  return new Response(JSON.stringify({ error: 'TTS unavailable' }), {
    status: 502,
    headers: { 'Content-Type': 'application/json' },
  });
}
