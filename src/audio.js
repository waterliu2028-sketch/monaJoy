// Cross-OS 3-tier audio engine (Same-origin /api/tts -> Youdao MP3 -> Web Speech API)
// Designed for iOS Safari/WeChat, Android Chrome/WeChat, and Huawei HarmonyOS.

const SILENT_WAV =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

let isMuted = false;
let playbackRate = 0.95;
let audioCtx = null;
let audioCtxUnlocked = false;
let ttsAudio = null;
let audioElementUnlocked = false;
let unlockInProgress = false;
let ttsActive = false;
let ttsSessionId = 0;
let speakSafetyTimer = null;

function getAudioCtx() {
  if (audioCtx && audioCtx.state === 'closed') {
    audioCtx = null;
    audioCtxUnlocked = false;
  }
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (
    audioCtx &&
    (audioCtx.state === 'suspended' || audioCtx.state === 'interrupted')
  ) {
    try {
      audioCtx.resume().catch(() => {});
    } catch {}
  }
  return audioCtx;
}

function getTTSAudio() {
  if (!ttsAudio && typeof Audio !== 'undefined') {
    ttsAudio = new Audio();
    ttsAudio.preload = 'auto';
    ttsAudio.setAttribute('playsinline', '');
    ttsAudio.setAttribute('webkit-playsinline', '');
    ttsAudio.setAttribute('referrerpolicy', 'no-referrer');
  }
  return ttsAudio;
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      unlockInProgress = false;
      if (audioCtx && (audioCtx.state === 'suspended' || audioCtx.state === 'interrupted')) {
        try {
          audioCtx.resume().catch(() => {});
        } catch {}
      }
    }
  });
}

export function setMuted(val) {
  isMuted = Boolean(val);
  if (isMuted) stopTTSAudio();
  else unlockAudio();
}

export function getMuted() {
  return isMuted;
}

export function setSpeechRate(rate) {
  const n = Number(rate);
  if (Number.isFinite(n) && n >= 0.7 && n <= 1.4) {
    playbackRate = n;
  }
}

export function getSpeechRate() {
  return playbackRate;
}

export function setSpeakingUI(active) {
  document.querySelectorAll('.speaker-orb').forEach((btn) => {
    btn.classList.toggle('is-speaking', active);
  });
}

export function stopTTSAudio() {
  ttsSessionId++;
  ttsActive = false;
  if (speakSafetyTimer) {
    clearTimeout(speakSafetyTimer);
    speakSafetyTimer = null;
  }
  if (ttsAudio && ttsAudio.src && ttsAudio.src !== SILENT_WAV) {
    ttsAudio.onplaying = null;
    ttsAudio.onended = null;
    ttsAudio.onerror = null;
    try {
      ttsAudio.pause();
    } catch {}
  }
  if ('speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    } catch {}
  }
  setSpeakingUI(false);
}

export function unlockAudio({ skipMediaElement = false } = {}) {
  // 1. Resume / unlock Web Audio API for crisp sound effects (dings, buzz, fanfare)
  try {
    const ctx = getAudioCtx();
    if (ctx) {
      if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
        ctx.resume().catch(() => {});
      }
      if (!audioCtxUnlocked) {
        const buf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
        audioCtxUnlocked = true;
      }
    }
  } catch {}

  // 2. Unlock shared HTMLAudioElement ONLY when idle (never interrupt active or queued speech!)
  if (!skipMediaElement && !audioElementUnlocked && !unlockInProgress && !ttsActive) {
    try {
      const el = getTTSAudio();
      if (el) {
        unlockInProgress = true;
        const myUnlockSession = ttsSessionId;
        el.muted = true;
        el.src = SILENT_WAV;
        const p = el.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            unlockInProgress = false;
            audioElementUnlocked = true;
            // CRITICAL: Only pause & reset if no real speech started while silent unlock was pending!
            if (ttsSessionId === myUnlockSession && el.src === SILENT_WAV) {
              el.pause();
              el.currentTime = 0;
              el.muted = false;
            }
          }).catch(() => {
            unlockInProgress = false;
            if (ttsSessionId === myUnlockSession) {
              el.muted = false;
            }
          });
        } else {
          unlockInProgress = false;
          el.muted = false;
          audioElementUnlocked = true;
        }
      }
    } catch {
      unlockInProgress = false;
    }
  }

  // 3. Resume Web Speech synthesis if browser paused it
  if ('speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.paused) window.speechSynthesis.resume();
    } catch {}
  }
}

export function playTone(freq, startTime, duration, type = 'sine', volume = 0.16) {
  if (isMuted) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  const startOsc = () => {
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + startTime);
      gain.gain.setValueAtTime(0.0001, now + startTime);
      gain.gain.linearRampToValueAtTime(volume, now + startTime + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startTime);
      osc.stop(now + startTime + duration + 0.05);
    } catch {}
  };
  if (ctx.state === 'running') {
    startOsc();
  } else {
    try {
      ctx.resume().then(startOsc).catch(() => {});
    } catch {}
  }
}

export function playCorrectSound(streak = 1) {
  const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
  const base = notes[Math.min(Math.max(0, streak - 1), notes.length - 2)];
  playTone(base, 0, 0.14, 'sine', 0.18);
  playTone(base * 1.25, 0.1, 0.22, 'sine', 0.17);
}

export function playWrongSound() {
  playTone(300, 0, 0.13, 'triangle', 0.16);
  playTone(220, 0.1, 0.2, 'triangle', 0.14);
}

export function playWinSound() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    playTone(f, i * 0.1, i === 3 ? 0.34 : 0.14, 'sine', 0.18);
  });
}

function buildTTSUrls(text, lang = 'en') {
  const q = encodeURIComponent(text);
  const hasSameOriginTTS =
    import.meta.env.VITE_BACKEND !== 'supabase' || import.meta.env.VITE_USE_PROXY === 'true';
  const baiduSpd = playbackRate <= 0.85 ? 3 : playbackRate >= 1.15 ? 5 : 4;

  if (lang === 'zh') {
    const domestic = [
      `https://dict.youdao.com/dictvoice?audio=${q}&le=zh`,
      `https://fanyi.baidu.com/gettts?lan=zh&text=${q}&spd=5&source=web`,
    ];
    return hasSameOriginTTS ? [`/api/tts?lang=zh&text=${q}`, ...domestic] : domestic;
  }

  const domestic = [
    `https://dict.youdao.com/dictvoice?audio=${q}&type=2`,
    `https://fanyi.baidu.com/gettts?lan=en&text=${q}&spd=${baiduSpd}&source=web`,
  ];
  return hasSameOriginTTS ? [`/api/tts?lang=en&text=${q}`, ...domestic] : domestic;
}

function speakWithWebSpeech(text, lang, mySession, onDone) {
  if (!('speechSynthesis' in window)) {
    ttsActive = false;
    setSpeakingUI(false);
    if (onDone) onDone(false);
    return;
  }
  try {
    if (window.speechSynthesis.paused) window.speechSynthesis.resume();
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
    }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'zh' ? 'zh-CN' : 'en-US';
    u.rate = lang === 'zh' ? 1.1 : playbackRate;
    let finished = false;
    const done = (ok = true) => {
      if (finished || mySession !== ttsSessionId) return;
      finished = true;
      ttsActive = false;
      if (speakSafetyTimer) {
        clearTimeout(speakSafetyTimer);
        speakSafetyTimer = null;
      }
      setSpeakingUI(false);
      if (onDone) onDone(ok);
    };
    u.onend = () => done(true);
    u.onerror = () => done(false);
    setSpeakingUI(true);
    window.speechSynthesis.speak(u);
    speakSafetyTimer = setTimeout(() => done(false), 3200);
  } catch {
    ttsActive = false;
    setSpeakingUI(false);
    if (onDone) onDone(false);
  }
}

export function speakText(text, lang = 'en', onDone = null, onAutoplayBlocked = null) {
  if (isMuted) {
    if (onDone) onDone(false);
    return;
  }
  const clean = String(text || '').trim();
  if (!clean) {
    if (onDone) onDone(false);
    return;
  }

  stopTTSAudio();
  const mySession = ++ttsSessionId;
  ttsActive = true;
  unlockInProgress = false;
  const el = getTTSAudio();
  const urls = buildTTSUrls(clean, lang);
  const targetRate = lang === 'en' ? playbackRate : 1.05;

  if (!el) {
    speakWithWebSpeech(clean, lang, mySession, onDone);
    return;
  }

  let idx = 0;
  let settled = false;

  const finish = (ok) => {
    if (settled || mySession !== ttsSessionId) return;
    settled = true;
    ttsActive = false;
    if (speakSafetyTimer) {
      clearTimeout(speakSafetyTimer);
      speakSafetyTimer = null;
    }
    el.onplaying = null;
    el.onended = null;
    el.onerror = null;
    setSpeakingUI(false);
    if (onDone) onDone(ok);
  };

  const tryNext = () => {
    if (settled || mySession !== ttsSessionId) return;
    if (speakSafetyTimer) {
      clearTimeout(speakSafetyTimer);
      speakSafetyTimer = null;
    }
    if (idx >= urls.length) {
      el.onplaying = null;
      el.onended = null;
      el.onerror = null;
      speakWithWebSpeech(clean, lang, mySession, (ok) => {
        if (!settled && mySession === ttsSessionId) {
          settled = true;
          ttsActive = false;
          if (!ok && lang === 'en' && onAutoplayBlocked) onAutoplayBlocked();
          if (onDone) onDone(ok);
        }
      });
      return;
    }

    const url = urls[idx++];
    let attemptFailed = false;
    const failAttempt = () => {
      if (attemptFailed || settled || mySession !== ttsSessionId) return;
      attemptFailed = true;
      tryNext();
    };

    el.onplaying = () => {
      if (settled || mySession !== ttsSessionId) return;
      audioElementUnlocked = true;
      try {
        el.playbackRate = targetRate;
      } catch {}
      if (speakSafetyTimer) {
        clearTimeout(speakSafetyTimer);
        speakSafetyTimer = null;
      }
      speakSafetyTimer = setTimeout(() => finish(true), 7000);
    };
    el.onended = () => finish(true);
    el.onerror = failAttempt;
    el.muted = false;
    try {
      el.defaultPlaybackRate = targetRate;
      el.playbackRate = targetRate;
    } catch {}
    el.src = url;
    setSpeakingUI(true);

    speakSafetyTimer = setTimeout(failAttempt, 4500);

    try {
      const p = el.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (mySession === ttsSessionId) {
            audioElementUnlocked = true;
          }
        }).catch((err) => {
          if (mySession !== ttsSessionId) return;
          if (err && err.name === 'NotAllowedError') {
            audioElementUnlocked = false;
            attemptFailed = true;
            finish(false);
            if (lang === 'en' && onAutoplayBlocked) onAutoplayBlocked();
          } else if (err && err.name === 'AbortError') {
            // Interrupted by a newer play() or transient reload — ignore if superseded
            if (mySession === ttsSessionId) failAttempt();
          } else {
            failAttempt();
          }
        });
      }
    } catch {
      failAttempt();
    }
  };

  tryNext();
}

export function speakWord(word, onDone = null, onAutoplayBlocked = null) {
  speakText(word, 'en', onDone, onAutoplayBlocked);
}

export function speakPraise() {
  const praises = ['太棒了', '真厉害', '你好聪明呀', '过关啦'];
  speakText(praises[Math.floor(Math.random() * praises.length)], 'zh');
}
