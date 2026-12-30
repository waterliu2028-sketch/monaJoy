import './styles.css';
import {
  BASE_WORDS,
  BUILTIN_UNITS,
  LEVELS,
  AGE_STAGES,
  PETS,
  THEMES,
  MEDALS,
  PROFILE_AVATARS,
  WORDBOOK_ICONS,
  CLOZE_SENTENCES,
  EMOJI_MAP,
  SENTENCE_ORDER,
  guessEmoji,
  parseBatchWords,
  encodeWordbookToken,
  decodeWordbookToken,
} from './data.js';
import {
  getStandaloneUrl,
  ensureLocalhostOrigin,
  isEmbeddedPreview,
} from './firebase.js';
import { backend } from './backend.js';
import {
  unlockAudio,
  setMuted,
  getMuted,
  setSpeechRate,
  stopTTSAudio,
  playCorrectSound,
  playWrongSound,
  playWinSound,
  speakWord,
  speakPraise,
} from './audio.js';

// ================================================================
// 1. State
// ================================================================
let currentUser = null;
let profiles = [];
let activeProfileId = null;
let lastSyncedProfileId = null;
let wordbooks = [];
let allMistakes = [];

let unsubData = null;
let creatingDefaultProfile = false;
let authMode = 'login'; // 'login' | 'register'

let selectedTags = ['unit1'];
let gameWords = [];
let level = 1;
let isPlaying = false;
let isPaused = false;
let levelCompleted = false;
let isMistakeMode = false;
let timerInterval = null;
let timerTotal = 60;
let timerLeft = 60;
let streak = 0;

// Endless mode
let isEndlessMode = false;
let endlessScore = 0;
let endlessTotalTime = 60;
let endlessTimeLeft = 60;
let endlessTimer = null;
let endlessUsed = new Set();
let endlessPool = [];
let isEndlessFirst = true;

// Flashcards
let fcWords = [];
let fcIndex = 0;
let fcFlipped = false;

// Per-level states
let pairRounds = [];
let pairRoundIdx = 0;
let pairWords = [];
let matchedPairs = new Set();
let selectedPair = null;

let choiceList = [];
let choiceIdx = 0;

let listenList = [];
let listenIdx = 0;

let fillLetterList = [];
let fillLetterIdx = 0;
let fillLetterBlanks = [];
let fillLetterFilled = [];

let fillList = [];
let fillIdx = 0;
let fillHintCount = 0;

let judgeList = [];
let judgeIdx = 0;

let spellList = [];
let spellIdx = 0;
let spellHintCount = 0;

let clozeList = [];
let clozeIdx = 0;

let orderList = [];
let orderIdx = 0;
let orderSelected = [];
let isOrderPlaying = false;

let emojiList = [];
let emojiIdx = 0;

let sentenceList = [];
let sentenceIdx = 0;
let sentenceSelected = [];
let sentenceDisplayWords = [];
let playedSentences = [];

let puzzleList = [];
let puzzleIdx = 0;
let puzzleShuffled = [];
let puzzleSelected = [];

// Async timers
let delayedSpeakTimer = null;
let advanceTimer = null;
let orderSafetyTimer = null;
let orderPlaySession = 0;
let feedbackTimer = null;
let mascotTimer = null;

// DOM refs
const loginView = document.getElementById('loginView');
const homeView = document.getElementById('homeView');
const flashcardView = document.getElementById('flashcardView');
const playView = document.getElementById('playView');

const passwordAuthCard = document.getElementById('passwordAuthCard');
const authTabLogin = document.getElementById('authTabLogin');
const authTabRegister = document.getElementById('authTabRegister');
const passwordAuthForm = document.getElementById('passwordAuthForm');
const authUsernameInput = document.getElementById('authUsernameInput');
const authPasswordInput = document.getElementById('authPasswordInput');
const authConfirmWrap = document.getElementById('authConfirmWrap');
const authConfirmInput = document.getElementById('authConfirmInput');
const togglePwdEyeBtn = document.getElementById('togglePwdEyeBtn');
const authSubmitBtn = document.getElementById('authSubmitBtn');
const authHintLine = document.getElementById('authHintLine');
const loginFeaturesBox = document.getElementById('loginFeaturesBox');

const googleSignInBtn = document.getElementById('googleSignInBtn');
const loginStatus = document.getElementById('loginStatus');
const openInBrowserLink = document.getElementById('openInBrowserLink');

const profileSwitchBtn = document.getElementById('profileSwitchBtn');
const homePetAvatar = document.getElementById('homePetAvatar');
const homeProfileName = document.getElementById('homeProfileName');
const homeStageLabel = document.getElementById('homeStageLabel');
const openShopBtn = document.getElementById('openShopBtn');
const openReportBtn = document.getElementById('openReportBtn');

const mistakeEntryBtn = document.getElementById('mistakeEntryBtn');
const mistakeCountBadge = document.getElementById('mistakeCountBadge');
const openSettingsBtn = document.getElementById('openSettingsBtn');
const modeQuickLabel = document.getElementById('modeQuickLabel');
const openWordbookBtn = document.getElementById('openWordbookBtn');

const unitGrid = document.getElementById('unitGrid');
const unitCountChip = document.getElementById('unitCountChip');
const flashcardEntryBtn = document.getElementById('flashcardEntryBtn');
const selectAllTagsBtn = document.getElementById('selectAllTagsBtn');
const startGameBtn = document.getElementById('startGameBtn');
const endlessBtn = document.getElementById('endlessBtn');
const openLevelPickerBtn = document.getElementById('openLevelPickerBtn');

const fcBackBtn = document.getElementById('fcBackBtn');
const fcProgressFill = document.getElementById('fcProgressFill');
const fcProgressLabel = document.getElementById('fcProgressLabel');
const fcStage = document.getElementById('fcStage');
const fcPrevBtn = document.getElementById('fcPrevBtn');
const fcNextBtn = document.getElementById('fcNextBtn');

const exitGameBtn = document.getElementById('exitGameBtn');
const pauseBtn = document.getElementById('pauseBtn');
const playLevelTitle = document.getElementById('playLevelTitle');
const stepFill = document.getElementById('stepFill');
const stepLabel = document.getElementById('stepLabel');
const timerDisplay = document.getElementById('timerDisplay');
const timeBarFill = document.getElementById('timeBarFill');
const feedbackPill = document.getElementById('feedbackPill');
const stageCanvas = document.getElementById('stageCanvas');
const playMascotBtn = document.getElementById('playMascotBtn');
const playStarDisplay = document.getElementById('playStarDisplay');
const restartLevelBtn = document.getElementById('restartLevelBtn');

const modalBackdrop = document.getElementById('modalBackdrop');
const mascotBubble = document.getElementById('mascotBubble');

// ================================================================
// 2. Utilities & Profile Helpers
// ================================================================
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function todayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function computeCheckInStreak(dates) {
  const set = new Set(dates || []);
  if (set.size === 0) return 0;
  let count = 0;
  const cursor = new Date();
  const fmt = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  if (!set.has(fmt(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (set.has(fmt(cursor))) {
    count++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

function slugWord(en) {
  return String(en || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60) || 'word';
}

function getActiveProfile() {
  return profiles.find((p) => p.id === activeProfileId) || profiles[0] || null;
}

function getActiveStage() {
  const p = getActiveProfile();
  return AGE_STAGES[p?.ageStage] || AGE_STAGES.lower;
}

function getActivePet() {
  const p = getActiveProfile();
  return PETS.find((x) => x.id === p?.activePet) || PETS[0];
}

function getProfileMistakes() {
  const p = getActiveProfile();
  if (!p) return [];
  return allMistakes.filter((m) => m.profileId === p.id);
}

function getVisibleWordbooks() {
  const p = getActiveProfile();
  if (!p) return [];
  return wordbooks.filter((w) => w.profileId === 'shared' || w.profileId === p.id);
}

function getAllSelectableTags() {
  return [
    ...BUILTIN_UNITS.map((u) => u.tag),
    ...getVisibleWordbooks().map((w) => `custom:${w.id}`),
  ];
}

function getWordsBySelectedTags() {
  const list = [];
  const seen = new Set();
  for (const tag of selectedTags) {
    if (tag.startsWith('custom:')) {
      const id = tag.slice(7);
      const wb = wordbooks.find((w) => w.id === id);
      if (wb && Array.isArray(wb.words)) {
        for (const w of wb.words) {
          const k = `${w.en.toLowerCase()}::${w.zh}`;
          if (!seen.has(k)) {
            seen.add(k);
            list.push({
              en: w.en,
              zh: w.zh,
              pos: w.pos || '',
              emoji: w.emoji || guessEmoji(w.en),
              sentence: w.sentence || '',
              tags: [tag],
            });
          }
        }
      }
    } else {
      for (const w of BASE_WORDS) {
        if (w.tags.includes(tag)) {
          const k = `${w.en.toLowerCase()}::${w.zh}`;
          if (!seen.has(k)) {
            seen.add(k);
            list.push({
              ...w,
              emoji: EMOJI_MAP[w.en] || guessEmoji(w.en),
              sentence: '',
            });
          }
        }
      }
    }
  }
  return list;
}

function getCurrentPool() {
  if (isEndlessMode && endlessPool.length > 0) return endlessPool;
  return gameWords.length >= 4 ? gameWords : BASE_WORDS;
}

function getLevelMeta(id) {
  return LEVELS.find((l) => l.id === id) || LEVELS[0];
}

function getScaledLevelTime(id) {
  const base = getLevelMeta(id).time;
  const scale = getActiveStage().timeScale || 1.0;
  return Math.max(25, Math.round(base * scale));
}

function switchView(name) {
  loginView.classList.toggle('is-active', name === 'login');
  homeView.classList.toggle('is-active', name === 'home');
  flashcardView.classList.toggle('is-active', name === 'flashcard');
  playView.classList.toggle('is-active', name === 'play');
}

function clearPendingAsync() {
  if (delayedSpeakTimer) {
    clearTimeout(delayedSpeakTimer);
    delayedSpeakTimer = null;
  }
  if (advanceTimer) {
    clearTimeout(advanceTimer);
    advanceTimer = null;
  }
  if (orderSafetyTimer) {
    clearTimeout(orderSafetyTimer);
    orderSafetyTimer = null;
  }
  orderPlaySession++;
  isOrderPlaying = false;
  stopTTSAudio();
}

// ================================================================
// 3. Firestore Persistence Operations
// ================================================================
function buildDefaultProfilePayload(uid, name, avatar, ageStage) {
  const stage = AGE_STAGES[ageStage] || AGE_STAGES.lower;
  const now = new Date().toISOString();
  return {
    ownerId: uid,
    name: String(name || '沫沫').trim().slice(0, 24) || '宝贝',
    avatar: String(avatar || '🐰').slice(0, 16),
    ageStage: stage.id,
    stars: 0,
    totalLearned: 0,
    endlessBest: 0,
    bestStreak: 0,
    speechRate: stage.defaultRate,
    untimedMode: stage.defaultUntimed,
    activePet: 'bunny',
    unlockedPets: ['bunny'],
    activeTheme: 'pink',
    unlockedThemes: ['pink'],
    checkInDates: [],
    medals: [],
    selectedTags: ['unit1'],
    currentLevel: 0,
    lastMode: 'campaign',
    createdAt: now,
    updatedAt: now,
  };
}

async function createProfileInDB(name, avatar, ageStage) {
  const user = currentUser || backend.getCurrentUser();
  if (!user) return null;
  const payload = buildDefaultProfilePayload(user.uid, name, avatar, ageStage);
  const newId = backend.generateId('p_');
  const newProfile = { id: newId, ...payload };
  profiles = [...profiles.filter((x) => x.id !== newId), newProfile];
  activeProfileId = newId;
  // Immediately switch UI & home screen to the newly created child before snapshot roundtrip
  switchToProfile(newId, { isNew: true });
  await backend.createProfile(newId, payload);
  return newId;
}

async function patchActiveProfile(patch) {
  const p = getActiveProfile();
  const user = currentUser || backend.getCurrentUser();
  if (!p || !user) return;
  const updates = { ...patch, updatedAt: new Date().toISOString() };
  Object.assign(p, updates);
  applyActiveProfileUI();
  await backend.updateProfile(p.id, updates);
}

function persistSelectedTags() {
  const p = getActiveProfile();
  const user = currentUser || backend.getCurrentUser();
  if (!p || !user) return;
  const cleanTags = [...new Set(selectedTags)].slice(0, 60);
  if (cleanTags.length === 0) cleanTags.push('unit1');
  p.selectedTags = cleanTags;
  backend.updateProfile(p.id, {
    selectedTags: cleanTags,
    updatedAt: new Date().toISOString(),
  }).catch(() => {});
}

async function deleteProfileInDB(profileId) {
  const user = currentUser || backend.getCurrentUser();
  if (!user || profiles.length <= 1) return;
  await backend.deleteProfile(profileId);
  profiles = profiles.filter((x) => x.id !== profileId);
  if (activeProfileId === profileId) {
    const nextId = profiles[0]?.id || null;
    if (nextId) switchToProfile(nextId);
    else activeProfileId = null;
  }
  // Clean up profile-specific mistakes (Firestore needs explicit delete; Postgres cascades automatically)
  const doomedMistakes = allMistakes.filter((m) => m.profileId === profileId);
  allMistakes = allMistakes.filter((m) => m.profileId !== profileId);
  syncMistakeBadge();
  await Promise.all(
    doomedMistakes.map((m) => backend.deleteMistake(m.id).catch(() => {}))
  );
}

async function saveWordbookInDB({ id = null, title, icon, profileId, words }) {
  const user = currentUser || backend.getCurrentUser();
  if (!user) return;
  const now = new Date().toISOString();
  const cleanWords = words.slice(0, 150).map((w) => ({
    en: String(w.en || '').trim().slice(0, 80),
    zh: String(w.zh || '').trim().slice(0, 80),
    pos: String(w.pos || '').trim().slice(0, 24),
    emoji: String(w.emoji || guessEmoji(w.en)).trim().slice(0, 16),
    sentence: String(w.sentence || '').trim().slice(0, 160),
  }));
  const payload = {
    ownerId: user.uid,
    profileId: profileId || 'shared',
    title: String(title || '自定义词库').trim().slice(0, 40),
    icon: String(icon || '📘').slice(0, 16),
    words: cleanWords,
    updatedAt: now,
  };
  if (id) {
    await backend.updateWordbook(id, payload);
  } else {
    payload.createdAt = now;
    await backend.createWordbook(payload);
    await unlockMedal('custom_wb');
  }
}

async function deleteWordbookInDB(id) {
  const user = currentUser || backend.getCurrentUser();
  if (!user) return;
  await backend.deleteWordbook(id);
  wordbooks = wordbooks.filter((w) => w.id !== id);
  selectedTags = selectedTags.filter((t) => t !== `custom:${id}`);
  if (selectedTags.length === 0) selectedTags = ['unit1'];
  persistSelectedTags();
  renderUnits();
}

async function recordWordMistake(word) {
  const p = getActiveProfile();
  const user = currentUser || backend.getCurrentUser();
  if (!p || !user || !word?.en || !word?.zh) return;
  const docId = `${p.id}_${slugWord(word.en)}`;
  const existing = allMistakes.find((m) => m.id === docId);
  const payload = {
    ownerId: user.uid,
    profileId: p.id,
    en: String(existing?.en || word.en).slice(0, 80),
    zh: String(word.zh).slice(0, 80),
    pos: String(word.pos || '').slice(0, 24),
    wrongCount: Math.min(10000, (existing?.wrongCount || 0) + 1),
    correctStreak: 0,
    updatedAt: new Date().toISOString(),
  };
  await backend.upsertMistake(docId, payload);
}

async function recordWordCorrectInReview(word) {
  const p = getActiveProfile();
  const user = currentUser || backend.getCurrentUser();
  if (!p || !user || !word?.en) return;
  const docId = `${p.id}_${slugWord(word.en)}`;
  const existing = allMistakes.find((m) => m.id === docId);
  if (!existing) return;
  const nextStreak = (existing.correctStreak || 0) + 1;
  if (nextStreak >= 2) {
    await backend.deleteMistake(docId);
    showFeedback(`💪 「${word.en}」已攻克！移出错题本`, 'streak', 2200);
    await unlockMedal('mistake_ok');
  } else {
    await backend.updateMistake(docId, {
      correctStreak: nextStreak,
      updatedAt: new Date().toISOString(),
    });
  }
}

async function recordDailyCheckInAndProgress({ addStarCount = 0, learnedDelta = 0, newBestStreak = 0, newEndless = 0 } = {}) {
  const p = getActiveProfile();
  const user = currentUser || backend.getCurrentUser();
  if (!p || !user) return;
  const today = todayKey();
  const dates = Array.isArray(p.checkInDates) ? [...p.checkInDates] : [];
  if (!dates.includes(today)) {
    dates.push(today);
    if (dates.length > 365) dates.shift();
  }
  const nextStars = Math.min(1000000, (p.stars || 0) + addStarCount);
  const nextLearned = Math.min(1000000, (p.totalLearned || 0) + learnedDelta);
  const nextBestStreak = Math.max(p.bestStreak || 0, newBestStreak);
  const nextEndlessBest = Math.max(p.endlessBest || 0, newEndless);
  const medals = new Set(p.medals || []);

  if (addStarCount > 0) medals.add('first_win');
  if (nextBestStreak >= 5) medals.add('streak_5');
  if (nextBestStreak >= 10) medals.add('streak_10');
  if (nextLearned >= 50) medals.add('words_50');
  if (nextLearned >= 200) medals.add('words_200');
  if (dates.length >= 3) medals.add('checkin_3');
  if (dates.length >= 7) medals.add('checkin_7');
  if (nextEndlessBest >= 10) medals.add('endless_10');

  await patchActiveProfile({
    stars: nextStars,
    totalLearned: nextLearned,
    bestStreak: nextBestStreak,
    endlessBest: nextEndlessBest,
    checkInDates: dates,
    medals: [...medals],
  });
}

async function unlockMedal(medalId) {
  const p = getActiveProfile();
  const user = currentUser || backend.getCurrentUser();
  if (!p || !user) return;
  const medals = new Set(p.medals || []);
  if (medals.has(medalId)) return;
  medals.add(medalId);
  await patchActiveProfile({ medals: [...medals] });
}

// ================================================================
// 4. Auth Lifecycle & Realtime Subscriptions
// ================================================================
function detachListeners() {
  if (unsubData) { unsubData(); unsubData = null; }
}

function showHomeToast(msg, duration = 2600) {
  if (!mascotBubble) return;
  mascotBubble.textContent = msg;
  mascotBubble.classList.add('is-visible');
  if (mascotTimer) clearTimeout(mascotTimer);
  mascotTimer = setTimeout(() => mascotBubble.classList.remove('is-visible'), duration);
}

function getProfileResumeLevel(p) {
  if (!p) return null;
  const stage = AGE_STAGES[p.ageStage] || AGE_STAGES.lower;
  const saved = Number(p.currentLevel || 0);
  if (saved >= 1 && stage.allowedLevels.includes(saved)) {
    return saved;
  }
  return null;
}

function hasSavedProgress(p) {
  if (!p) return false;
  return (p.totalLearned || 0) > 0 || (p.stars || 0) > 0 || (p.currentLevel || 0) > 0;
}

function syncSelectedTagsFromProfile(p) {
  if (!p) {
    selectedTags = ['unit1'];
    return;
  }
  const saved = Array.isArray(p.selectedTags) && p.selectedTags.length > 0 ? [...p.selectedTags] : ['unit1'];
  const validSet = new Set(getAllSelectableTags());
  const filtered = saved.filter((t) => validSet.has(t));
  selectedTags = filtered.length > 0 ? filtered : ['unit1'];
}

function switchToProfile(profileId, { isNew = false, silent = false } = {}) {
  const target = profiles.find((p) => p.id === profileId);
  if (!target) return;

  // Stop any active game/flashcard timers & audio from the previous child
  closeModal();
  stopTimer();
  stopEndlessTimer();
  clearPendingAsync();
  isPlaying = false;
  isPaused = false;
  isEndlessMode = false;
  isMistakeMode = false;
  levelCompleted = false;
  hideFeedback();

  activeProfileId = target.id;
  lastSyncedProfileId = target.id;
  syncSelectedTagsFromProfile(target);
  applyActiveProfileUI();

  // Always return cleanly to Home so each child starts from their own settings/units/progress
  switchView('home');
  if (homeView) homeView.scrollTop = 0;

  if (!silent) {
    const resumeLv = getProfileResumeLevel(target);
    if (isNew || !hasSavedProgress(target)) {
      showHomeToast(`${target.avatar || '🐰'} 欢迎 ${target.name}！请先选择词库和阶段再开始噢 ✨`, 3000);
    } else if (resumeLv) {
      showHomeToast(`${target.avatar || '🐰'} 已切换为 ${target.name} · 读取到第 ${resumeLv} 关进度`, 2600);
    } else {
      showHomeToast(`${target.avatar || '🐰'} 已切换为 ${target.name} 的专属档案`, 2400);
    }
  }
}

function attachListeners(user) {
  detachListeners();

  unsubData = backend.subscribeUserData(user, {
    onProfiles: async (list) => {
      profiles = list;
      if (profiles.length === 0 && !creatingDefaultProfile) {
        creatingDefaultProfile = true;
        try {
          await createProfileInDB('沫沫', '🐰', 'lower');
        } finally {
          creatingDefaultProfile = false;
        }
        return;
      }

      if (!activeProfileId || !profiles.some((p) => p.id === activeProfileId)) {
        activeProfileId = profiles[0]?.id || null;
      }

      const active = getActiveProfile();
      if (active && lastSyncedProfileId !== active.id) {
        lastSyncedProfileId = active.id;
        syncSelectedTagsFromProfile(active);
      }

      applyActiveProfileUI();
      if (loginView.classList.contains('is-active')) {
        switchView('home');
      }
    },
    onWordbooks: (list) => {
      wordbooks = list;
      const active = getActiveProfile();
      if (active && Array.isArray(active.selectedTags) && active.selectedTags.some((t) => t.startsWith('custom:'))) {
        syncSelectedTagsFromProfile(active);
      }
      renderUnits();
    },
    onMistakes: (list) => {
      allMistakes = list;
      syncMistakeBadge();
    },
    onError: (scope, err) => {
      console.error(`Data sync error (${scope}):`, err);
    },
  });
}

function applyActiveProfileUI() {
  const p = getActiveProfile();
  if (!p) return;
  const pet = getActivePet();
  const stage = getActiveStage();

  document.body.dataset.theme = p.activeTheme || 'pink';
  setSpeechRate(p.speechRate || stage.defaultRate);

  homePetAvatar.textContent = p.avatar || pet.emoji;
  homeProfileName.textContent = p.name || '沫沫';
  homeStageLabel.textContent = `${stage.icon} ${stage.label} ▾`;

  openShopBtn.textContent = `⭐ ${p.stars || 0}`;
  playStarDisplay.textContent = `⭐ ${p.stars || 0}`;
  playMascotBtn.textContent = `${pet.emoji} 打气`;

  const speedLabel = p.speechRate <= 0.85 ? '慢速' : p.speechRate >= 1.1 ? '快速' : '标准';
  modeQuickLabel.textContent = `${p.untimedMode ? '🌿 不限时' : '⏳ 限时'} · ${speedLabel}`;
  openLevelPickerBtn.textContent = `🎡 自选关卡 · ${stage.label} (${stage.allowedLevels.length}种玩法)`;

  const resumeLv = getProfileResumeLevel(p);
  if (resumeLv && hasSavedProgress(p)) {
    startGameBtn.textContent = `🚀 继续第 ${resumeLv} 关`;
  } else {
    startGameBtn.textContent = '🚀 开始闯关';
  }

  syncMistakeBadge();
  renderUnits();
}

function syncMistakeBadge() {
  const count = getProfileMistakes().length;
  mistakeCountBadge.textContent = String(count);
  mistakeCountBadge.classList.toggle('is-zero', count === 0);
}

// ================================================================
// 5. Visual Feedback, Modals & Confetti
// ================================================================
function showFeedback(text, tone = 'good', duration = 1800) {
  if (!feedbackPill) return;
  feedbackPill.textContent = text;
  feedbackPill.className = 'feedback-pill is-show';
  if (tone === 'good') feedbackPill.classList.add('is-good');
  else if (tone === 'streak') feedbackPill.classList.add('is-streak');
  else if (tone === 'oops') feedbackPill.classList.add('is-oops');
  else if (tone === 'hint') feedbackPill.classList.add('is-hint');
  if (feedbackTimer) clearTimeout(feedbackTimer);
  if (duration > 0) {
    feedbackTimer = setTimeout(() => feedbackPill.classList.remove('is-show'), duration);
  }
}

function hideFeedback() {
  if (feedbackTimer) { clearTimeout(feedbackTimer); feedbackTimer = null; }
  if (feedbackPill) feedbackPill.classList.remove('is-show');
}

function launchConfetti(count = 28) {
  const colors = ['#ff85ba', '#ffd166', '#52dba7', '#75b5f8', '#c6a0ff', '#ffa675'];
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'confetti-piece';
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const dist = 80 + Math.random() * 145;
    p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    p.style.setProperty('--dy', `${Math.sin(angle) * dist - 40}px`);
    p.style.setProperty('--rot', `${(Math.random() - 0.5) * 720}deg`);
    p.style.background = colors[i % colors.length];
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 1200);
  }
}

function triggerMascotCheer() {
  const pet = getActivePet();
  const tips = pet.cheers || ['加油呀！✨'];
  mascotBubble.textContent = `${pet.emoji} ${tips[Math.floor(Math.random() * tips.length)]}`;
  mascotBubble.classList.add('is-visible');
  if (mascotTimer) clearTimeout(mascotTimer);
  mascotTimer = setTimeout(() => mascotBubble.classList.remove('is-visible'), 2100);
}

function openModal({ icon = '🎉', title = '', sparkles = false, reward = '', desc = '', actions = [], rowActions = false }) {
  modalBackdrop.className = 'modal-backdrop is-open';
  let html = `<div class="modal-card">`;
  if (icon) html += `<div class="modal-icon">${icon}</div>`;
  if (title) html += `<div class="modal-title ${sparkles ? 'has-sparkles' : ''}"><span class="modal-title-grad">${escapeHtml(title)}</span></div>`;
  if (reward) html += `<div class="modal-reward-pill">${escapeHtml(reward)}</div>`;
  if (desc) html += `<div class="modal-desc">${escapeHtml(desc)}</div>`;
  html += `<div class="modal-actions ${rowActions ? 'is-row' : ''}">`;
  actions.forEach((a, i) => {
    html += `<button class="candy-btn ${a.cls || 'primary'}" type="button" data-modal-idx="${i}">${escapeHtml(a.label)}</button>`;
  });
  html += `</div></div>`;
  modalBackdrop.innerHTML = html;
  modalBackdrop.querySelectorAll('[data-modal-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const act = actions[parseInt(btn.dataset.modalIdx, 10)];
      if (act?.onClick) act.onClick();
    });
  });
}

function openSheet(title, bodyHtml, onMount = null) {
  modalBackdrop.className = 'modal-backdrop is-open is-sheet';
  modalBackdrop.innerHTML = `<div class="sheet-card">
    <div class="sheet-handle"></div>
    <div class="sheet-head">
      <span class="sheet-title">${title}</span>
      <button class="circle-btn" type="button" id="closeSheetBtn" aria-label="关闭">✕</button>
    </div>
    <div class="sheet-body" id="sheetBody">${bodyHtml}</div>
  </div>`;
  document.getElementById('closeSheetBtn').addEventListener('click', closeModal);
  if (onMount) onMount(document.getElementById('sheetBody'));
}

function closeModal() {
  modalBackdrop.className = 'modal-backdrop';
  modalBackdrop.innerHTML = '';
}

function updateStepProgress(curr, total, customText = null) {
  const pct = total > 0 ? Math.min(100, Math.round((curr / total) * 100)) : 0;
  stepFill.style.width = `${pct}%`;
  stepLabel.textContent = customText !== null ? customText : `${curr}/${total}`;
}

function updateTimeUI(left, total) {
  const untimed = !isEndlessMode && getActiveProfile()?.untimedMode;
  if (untimed) {
    timerDisplay.textContent = '🌿 不限时';
    timerDisplay.classList.remove('is-warning', 'is-danger');
    timeBarFill.style.width = '100%';
    timeBarFill.classList.remove('is-warning', 'is-danger');
    return;
  }
  timerDisplay.textContent = `⏳ ${Math.max(0, left)}s`;
  timerDisplay.classList.toggle('is-warning', left > 5 && left <= 10);
  timerDisplay.classList.toggle('is-danger', left > 0 && left <= 5);
  const pct = total > 0 ? Math.max(0, Math.min(100, (left / total) * 100)) : 0;
  timeBarFill.style.width = `${pct}%`;
  timeBarFill.classList.toggle('is-warning', left > 5 && left <= 10);
  timeBarFill.classList.toggle('is-danger', left > 0 && left <= 5);
}

// ================================================================
// 6. Home Unit Grid
// ================================================================
function renderUnits() {
  const visibleCustoms = getVisibleWordbooks();
  const validSet = new Set(getAllSelectableTags());
  selectedTags = selectedTags.filter((t) => validSet.has(t));
  if (selectedTags.length === 0) selectedTags = ['unit1'];

  unitGrid.innerHTML = '';

  // Custom wordbooks first so kids/parents see their newly added decks right away!
  visibleCustoms.forEach((wb) => {
    const tag = `custom:${wb.id}`;
    const active = selectedTags.includes(tag);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `unit-card is-custom ${active ? 'active' : ''}`;
    card.innerHTML = `
      <span class="unit-icon">${escapeHtml(wb.icon || '📘')}</span>
      <span class="unit-info">
        <span class="unit-name">${escapeHtml(wb.title)}</span>
        <span class="unit-meta">自定义 · ${(wb.words || []).length}词</span>
      </span>
      <span class="unit-check">✓</span>
    `;
    card.addEventListener('click', () => {
      if (selectedTags.includes(tag)) selectedTags = selectedTags.filter((t) => t !== tag);
      else selectedTags.push(tag);
      renderUnits();
      persistSelectedTags();
    });
    unitGrid.appendChild(card);
  });

  // Built-in curriculum units
  BUILTIN_UNITS.forEach((u) => {
    const count = BASE_WORDS.filter((w) => w.tags.includes(u.tag)).length;
    const active = selectedTags.includes(u.tag);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `unit-card ${active ? 'active' : ''}`;
    card.innerHTML = `
      <span class="unit-icon">${u.icon}</span>
      <span class="unit-info">
        <span class="unit-name">${u.theme}</span>
        <span class="unit-meta">${u.name} · ${count}词</span>
      </span>
      <span class="unit-check">✓</span>
    `;
    card.addEventListener('click', () => {
      if (selectedTags.includes(u.tag)) selectedTags = selectedTags.filter((t) => t !== u.tag);
      else selectedTags.push(u.tag);
      renderUnits();
      persistSelectedTags();
    });
    unitGrid.appendChild(card);
  });

  const words = getWordsBySelectedTags();
  const all = getAllSelectableTags();
  unitCountChip.textContent = `${words.length} 词`;
  selectAllTagsBtn.textContent = selectedTags.length === all.length ? '仅Unit 1' : '全选';
  const disabled = words.length < 4;
  startGameBtn.disabled = disabled;
  endlessBtn.disabled = disabled;
  openLevelPickerBtn.disabled = disabled;
  flashcardEntryBtn.disabled = words.length < 1;
}

// ================================================================
// 7. Feature Sheets: Profiles, Wordbook Studio, Mistakes, Settings, Shop, Report
// ================================================================
function openProfileSheet() {
  const active = getActiveProfile();
  const listHtml = profiles
    .map((p) => {
      const st = AGE_STAGES[p.ageStage] || AGE_STAGES.lower;
      const isCur = p.id === active?.id;
      const resumeLv = getProfileResumeLevel(p);
      const progressText = hasSavedProgress(p)
        ? (resumeLv ? `第${resumeLv}关` : `已学${p.totalLearned || 0}词`)
        : '新档案';
      return `<div class="list-item-card ${isCur ? 'is-selected' : ''}">
        <span class="list-item-ico">${escapeHtml(p.avatar || '🐰')}</span>
        <div class="list-item-main">
          <div class="list-item-title">${escapeHtml(p.name)} ${isCur ? '✓' : ''}</div>
          <div class="list-item-sub">${st.icon} ${st.label} · ${progressText} · ⭐ ${p.stars || 0}</div>
        </div>
        <div class="list-item-actions">
          ${!isCur ? `<button class="mini-action-btn accent" data-switch-p="${p.id}" type="button">切换</button>` : ''}
          ${profiles.length > 1 ? `<button class="mini-action-btn danger" data-del-p="${p.id}" type="button">删</button>` : ''}
        </div>
      </div>`;
    })
    .join('');

  const accountLabel = backend.formatAccountLabel(currentUser);
  const body = `
    <div style="display:flex;flex-direction:column;gap:8px;">${listHtml}</div>
    <button class="candy-btn primary" id="addChildBtn" type="button">➕ 添加新孩子档案</button>
    <div class="list-item-card" style="justify-content:space-between;">
      <div class="list-item-main">
        <div class="list-item-title">当前登录账号</div>
        <div class="list-item-sub">${escapeHtml(accountLabel)}</div>
      </div>
      <button class="mini-action-btn danger" id="signOutBtn" type="button">退出登录</button>
    </div>
  `;

  openSheet('👨‍👩‍👧‍👦 切换 / 管理孩子档案', body, (root) => {
    root.querySelectorAll('[data-switch-p]').forEach((b) => {
      b.addEventListener('click', () => {
        switchToProfile(b.dataset.switchP);
      });
    });
    root.querySelectorAll('[data-del-p]').forEach((b) => {
      b.addEventListener('click', async () => {
        const pid = b.dataset.delP;
        await deleteProfileInDB(pid);
        closeModal();
      });
    });
    document.getElementById('addChildBtn').addEventListener('click', openAddProfileSheet);
    document.getElementById('signOutBtn').addEventListener('click', async () => {
      closeModal();
      await backend.signOut();
    });
  });
}

function openAddProfileSheet() {
  let chosenAvatar = PROFILE_AVATARS[1];
  let chosenStage = 'lower';
  const body = `
    <div class="field-group">
      <label class="field-label">孩子昵称</label>
      <input class="field-input" id="newChildName" maxlength="20" placeholder="例如：沫沫 / 弟弟 / 小宝" />
    </div>
    <div class="field-group">
      <label class="field-label">挑一个可爱头像</label>
      <div class="emoji-picker-row" id="avatarRow">
        ${PROFILE_AVATARS.map((a) => `<button type="button" class="emoji-choice ${a === chosenAvatar ? 'active' : ''}" data-av="${a}">${a}</button>`).join('')}
      </div>
    </div>
    <div class="field-group">
      <label class="field-label">选择成长阶段（后续可随时改）</label>
      <div style="display:flex;flex-direction:column;gap:7px;" id="stageRow">
        ${Object.values(AGE_STAGES)
          .map(
            (s) => `<button type="button" class="stage-option-card ${s.id === chosenStage ? 'active' : ''}" data-st="${s.id}">
              <span class="list-item-ico">${s.icon}</span>
              <div class="list-item-main">
                <div class="list-item-title">${s.label}（${s.range}）</div>
                <div class="list-item-sub">${s.desc}</div>
              </div>
            </button>`
          )
          .join('')}
      </div>
    </div>
    <button class="candy-btn primary" id="saveChildBtn" type="button">✨ 创建专属档案</button>
  `;
  openSheet('👶 新建孩子档案', body, (root) => {
    root.querySelectorAll('[data-av]').forEach((b) => {
      b.addEventListener('click', () => {
        chosenAvatar = b.dataset.av;
        root.querySelectorAll('[data-av]').forEach((x) => x.classList.toggle('active', x.dataset.av === chosenAvatar));
      });
    });
    root.querySelectorAll('[data-st]').forEach((b) => {
      b.addEventListener('click', () => {
        chosenStage = b.dataset.st;
        root.querySelectorAll('[data-st]').forEach((x) => x.classList.toggle('active', x.dataset.st === chosenStage));
      });
    });
    const saveBtn = document.getElementById('saveChildBtn');
    saveBtn.addEventListener('click', async () => {
      const name = document.getElementById('newChildName').value.trim();
      if (!name) return;
      saveBtn.disabled = true;
      try {
        await createProfileInDB(name, chosenAvatar, chosenStage);
      } finally {
        saveBtn.disabled = false;
      }
    });
  });
}

function openSettingsSheet() {
  const p = getActiveProfile();
  if (!p) return;
  const body = `
    <div class="field-group">
      <label class="field-label">🎯 成长阶段（自动调整关卡难度与提示）</label>
      <div style="display:flex;flex-direction:column;gap:7px;">
        ${Object.values(AGE_STAGES)
          .map(
            (s) => `<button type="button" class="stage-option-card ${p.ageStage === s.id ? 'active' : ''}" data-set-stage="${s.id}">
              <span class="list-item-ico">${s.icon}</span>
              <div class="list-item-main">
                <div class="list-item-title">${s.label}（${s.range}）</div>
                <div class="list-item-sub">${s.desc}</div>
              </div>
            </button>`
          )
          .join('')}
      </div>
    </div>

    <div class="toggle-row">
      <div>
        <div class="list-item-title">🌿 轻松不限时模式</div>
        <div class="list-item-sub">闯关模式关闭倒计时，慢慢想不紧张</div>
      </div>
      <button class="text-pill-btn" id="toggleUntimedBtn" type="button" style="padding:7px 14px;">
        ${p.untimedMode ? '已开启 ✓' : '点击开启'}
      </button>
    </div>

    <div class="toggle-row">
      <div>
        <div class="list-item-title">🗣️ 英文朗读语速</div>
        <div class="list-item-sub">启蒙建议慢速，进阶可用快速</div>
      </div>
      <div class="speed-pills">
        <button class="speed-pill ${p.speechRate <= 0.85 ? 'active' : ''}" data-rate="0.82" type="button">慢速</button>
        <button class="speed-pill ${p.speechRate > 0.85 && p.speechRate < 1.1 ? 'active' : ''}" data-rate="0.95" type="button">标准</button>
        <button class="speed-pill ${p.speechRate >= 1.1 ? 'active' : ''}" data-rate="1.15" type="button">快速</button>
      </div>
    </div>
  `;

  openSheet('🎚️ 学习阶段与偏好设置', body, (root) => {
    root.querySelectorAll('[data-set-stage]').forEach((b) => {
      b.addEventListener('click', async () => {
        const st = AGE_STAGES[b.dataset.setStage];
        await patchActiveProfile({
          ageStage: st.id,
          speechRate: st.defaultRate,
          untimedMode: st.defaultUntimed,
        });
        openSettingsSheet();
      });
    });
    document.getElementById('toggleUntimedBtn').addEventListener('click', async () => {
      await patchActiveProfile({ untimedMode: !p.untimedMode });
      openSettingsSheet();
    });
    root.querySelectorAll('[data-rate]').forEach((b) => {
      b.addEventListener('click', async () => {
        const r = Number(b.dataset.rate);
        await patchActiveProfile({ speechRate: r });
        openSettingsSheet();
      });
    });
  });
}

function openWordbookStudio(activeTab = 'list', editingWb = null) {
  const activeP = getActiveProfile();
  const visible = getVisibleWordbooks();

  const renderBody = () => {
    if (activeTab === 'list') {
      const listHtml =
        visible.length === 0
          ? `<div class="list-item-card"><span class="list-item-ico">✨</span><div class="list-item-main"><div class="list-item-title">还没有自定义词库</div><div class="list-item-sub">点上方「新建/批量导入」，粘贴老师发的单词表就能立刻玩！</div></div></div>`
          : visible
              .map(
                (wb) => `<div class="list-item-card">
                  <span class="list-item-ico">${escapeHtml(wb.icon || '📘')}</span>
                  <div class="list-item-main">
                    <div class="list-item-title">${escapeHtml(wb.title)}</div>
                    <div class="list-item-sub">${(wb.words || []).length} 词 · ${wb.profileId === 'shared' ? '全家共享' : '当前档案专属'}</div>
                  </div>
                  <div class="list-item-actions">
                    <button class="mini-action-btn accent" data-edit-wb="${wb.id}" type="button">编辑</button>
                    <button class="mini-action-btn" data-share-wb="${wb.id}" type="button">分享</button>
                    <button class="mini-action-btn danger" data-del-wb="${wb.id}" type="button">删</button>
                  </div>
                </div>`
              )
              .join('');
      return listHtml;
    }

    if (activeTab === 'create') {
      const initTitle = editingWb?.title || '';
      const initIcon = editingWb?.icon || '📘';
      const initScope = editingWb?.profileId || 'shared';
      const initText = editingWb
        ? (editingWb.words || [])
            .map((w) => [w.en, w.zh, w.pos, w.sentence].filter(Boolean).join(' | '))
            .join('\n')
        : '';
      return `
        <div class="field-group">
          <label class="field-label">词库名称</label>
          <input class="field-input" id="wbTitleInput" maxlength="40" value="${escapeHtml(initTitle)}" placeholder="例如：四年级上 Unit 1 / 绘本动物" />
        </div>
        <div class="field-group">
          <label class="field-label">图标与归属</label>
          <div class="emoji-picker-row" id="wbIconRow">
            ${WORDBOOK_ICONS.map((ic) => `<button type="button" class="emoji-choice ${ic === initIcon ? 'active' : ''}" data-ic="${ic}">${ic}</button>`).join('')}
          </div>
          <select class="field-select" id="wbScopeSelect" style="margin-top:6px;">
            <option value="shared" ${initScope === 'shared' ? 'selected' : ''}>👨‍👩‍👧‍👦 全家所有孩子共享</option>
            <option value="${activeP?.id || 'shared'}" ${initScope === activeP?.id ? 'selected' : ''}>👤 仅 ${escapeHtml(activeP?.name || '当前孩子')} 专属</option>
          </select>
        </div>
        <div class="field-group">
          <label class="field-label">批量粘贴单词（每行一个，支持空格 / 逗号 / 竖线）</label>
          <textarea class="field-textarea" id="wbBatchInput" placeholder="例如：\nbutterfly 蝴蝶\ntake care of, 照顾\nsunflower | 向日葵 | n. | Look at the yellow sunflower.">${escapeHtml(initText)}</textarea>
          <div class="list-item-sub" id="wbParsePreview">已识别 ${parseBatchWords(initText).length} 个单词（至少 4 个词可闯关）</div>
        </div>
        <button class="candy-btn primary" id="saveWordbookBtn" type="button">${editingWb ? '💾 保存修改' : '✨ 保存并加入词库'}</button>
      `;
    }

    // Token import tab
    return `
      <div class="field-group">
        <label class="field-label">粘贴家人或老师发来的词包口令</label>
        <textarea class="field-textarea" id="wbTokenInput" placeholder="粘贴以 MONAJOY: 开头的口令..."></textarea>
        <div class="list-item-sub" id="wbTokenStatus">导入后自动保存到你的云端词库</div>
      </div>
      <button class="candy-btn pink" id="importTokenBtn" type="button">📥 一键导入词包</button>
    `;
  };

  const fullHtml = `
    <div class="sheet-tabs cols-3">
      <button class="sheet-tab ${activeTab === 'list' ? 'active' : ''}" data-wb-tab="list" type="button">我的词库</button>
      <button class="sheet-tab ${activeTab === 'create' ? 'active' : ''}" data-wb-tab="create" type="button">${editingWb ? '编辑词库' : '新建/粘贴'}</button>
      <button class="sheet-tab ${activeTab === 'token' ? 'active' : ''}" data-wb-tab="token" type="button">口令导入</button>
    </div>
    <div id="wbTabContent" style="display:flex;flex-direction:column;gap:10px;">${renderBody()}</div>
  `;

  openSheet('📚 自定义词库工坊', fullHtml, (root) => {
    root.querySelectorAll('[data-wb-tab]').forEach((t) => {
      t.addEventListener('click', () => openWordbookStudio(t.dataset.wbTab, null));
    });

    if (activeTab === 'list') {
      root.querySelectorAll('[data-edit-wb]').forEach((b) => {
        b.addEventListener('click', () => {
          const wb = wordbooks.find((w) => w.id === b.dataset.editWb);
          if (wb) openWordbookStudio('create', wb);
        });
      });
      root.querySelectorAll('[data-share-wb]').forEach((b) => {
        b.addEventListener('click', async () => {
          const wb = wordbooks.find((w) => w.id === b.dataset.shareWb);
          if (!wb) return;
          const token = encodeWordbookToken(wb);
          try {
            await navigator.clipboard.writeText(token);
            b.textContent = '已复制 ✓';
          } catch {
            openModal({
              icon: '📤',
              title: '复制词包口令',
              desc: token.slice(0, 120) + (token.length > 120 ? '...' : ''),
              actions: [{ label: '好的', cls: 'primary', onClick: closeModal }],
            });
          }
        });
      });
      root.querySelectorAll('[data-del-wb]').forEach((b) => {
        b.addEventListener('click', async () => {
          await deleteWordbookInDB(b.dataset.delWb);
          openWordbookStudio('list');
        });
      });
    } else if (activeTab === 'create') {
      let chosenIcon = editingWb?.icon || '📘';
      root.querySelectorAll('[data-ic]').forEach((b) => {
        b.addEventListener('click', () => {
          chosenIcon = b.dataset.ic;
          root.querySelectorAll('[data-ic]').forEach((x) => x.classList.toggle('active', x.dataset.ic === chosenIcon));
        });
      });
      const batchEl = document.getElementById('wbBatchInput');
      const prevEl = document.getElementById('wbParsePreview');
      batchEl.addEventListener('input', () => {
        const parsed = parseBatchWords(batchEl.value);
        prevEl.textContent = `已识别 ${parsed.length} 个单词（自动配对 Emoji 与真人发音）`;
      });
      document.getElementById('saveWordbookBtn').addEventListener('click', async () => {
        const title = document.getElementById('wbTitleInput').value.trim();
        const scope = document.getElementById('wbScopeSelect').value;
        const words = parseBatchWords(batchEl.value);
        if (!title || words.length < 1) {
          prevEl.textContent = '⚠️ 请填写词库名称并至少输入 1 个「英文 中文」词条';
          return;
        }
        await saveWordbookInDB({ id: editingWb?.id || null, title, icon: chosenIcon, profileId: scope, words });
        openWordbookStudio('list');
      });
    } else {
      document.getElementById('importTokenBtn').addEventListener('click', async () => {
        const st = document.getElementById('wbTokenStatus');
        try {
          const decoded = decodeWordbookToken(document.getElementById('wbTokenInput').value);
          await saveWordbookInDB({ ...decoded, profileId: 'shared' });
          st.textContent = `✅ 成功导入「${decoded.title}」（${decoded.words.length} 词）！`;
          setTimeout(() => openWordbookStudio('list'), 600);
        } catch (err) {
          st.textContent = `❌ ${err.message || '口令解析失败'}`;
        }
      });
    }
  });
}

function openMistakeSheet() {
  const list = getProfileMistakes();
  const body =
    list.length === 0
      ? `<div class="list-item-card"><span class="list-item-ico">🎉</span><div class="list-item-main"><div class="list-item-title">错题本空空如也！</div><div class="list-item-sub">答题时如果答错会自动收进这里，帮你精准攻克</div></div></div>`
      : `
        <button class="candy-btn coral" id="practiceMistakesBtn" type="button">🔥 专攻这 ${list.length} 个错题（答对2次自动移出）</button>
        ${list
          .map(
            (m) => `<div class="list-item-card">
              <span class="list-item-ico">${EMOJI_MAP[m.en] || guessEmoji(m.en) || '📌'}</span>
              <div class="list-item-main">
                <div class="list-item-title">${escapeHtml(m.en)} ${m.pos ? `<span style="opacity:.6;font-size:.78em;">${escapeHtml(m.pos)}</span>` : ''}</div>
                <div class="list-item-sub">${escapeHtml(m.zh)} · 错 ${m.wrongCount} 次 · 复习连对 ${m.correctStreak || 0}/2</div>
              </div>
              <button class="mini-action-btn" data-speak-m="${escapeHtml(m.en)}" type="button">🔊</button>
            </div>`
          )
          .join('')}
      `;

  openSheet('📕 智能错题本', body, (root) => {
    root.querySelectorAll('[data-speak-m]').forEach((b) => {
      b.addEventListener('click', () => {
        unlockAudio({ skipMediaElement: true });
        speakWord(b.dataset.speakM);
      });
    });
    const btn = document.getElementById('practiceMistakesBtn');
    if (btn) {
      btn.addEventListener('click', () => {
        closeModal();
        startMistakeReview();
      });
    }
  });
}

function openShopSheet(tab = 'pets') {
  const p = getActiveProfile();
  if (!p) return;
  const unlockedPets = p.unlockedPets || ['bunny'];
  const unlockedThemes = p.unlockedThemes || ['pink'];

  const gridHtml =
    tab === 'pets'
      ? PETS.map((pet) => {
          const owned = unlockedPets.includes(pet.id);
          const equipped = p.activePet === pet.id;
          return `<div class="shop-card ${equipped ? 'is-equipped' : ''}">
            <div class="shop-swatch" style="background:var(--accent-soft);">${pet.emoji}</div>
            <div class="shop-name">${pet.name}</div>
            <button class="mini-action-btn ${equipped ? '' : 'accent'}" data-buy-pet="${pet.id}" type="button" ${!owned && (p.stars || 0) < pet.cost ? 'disabled style="opacity:.45;"' : ''}>
              ${equipped ? '陪伴中 ✓' : owned ? '换上陪伴' : `⭐ ${pet.cost} 解锁`}
            </button>
          </div>`;
        }).join('')
      : THEMES.map((th) => {
          const owned = unlockedThemes.includes(th.id);
          const equipped = p.activeTheme === th.id;
          return `<div class="shop-card ${equipped ? 'is-equipped' : ''}">
            <div class="shop-swatch" style="background:${th.swatch};">${th.emoji}</div>
            <div class="shop-name">${th.name}</div>
            <button class="mini-action-btn ${equipped ? '' : 'accent'}" data-buy-theme="${th.id}" type="button" ${!owned && (p.stars || 0) < th.cost ? 'disabled style="opacity:.45;"' : ''}>
              ${equipped ? '使用中 ✓' : owned ? '切换皮肤' : `⭐ ${th.cost} 解锁`}
            </button>
          </div>`;
        }).join('');

  const body = `
    <div class="toggle-row" style="padding:9px 14px;">
      <span class="list-item-title">${escapeHtml(p.name)} 的星星余额</span>
      <span class="pill-badge star">⭐ ${p.stars || 0}</span>
    </div>
    <div class="sheet-tabs">
      <button class="sheet-tab ${tab === 'pets' ? 'active' : ''}" data-shop-tab="pets" type="button">🐾 宠物伙伴</button>
      <button class="sheet-tab ${tab === 'themes' ? 'active' : ''}" data-shop-tab="themes" type="button">🎨 主题皮肤</button>
    </div>
    <div class="shop-grid">${gridHtml}</div>
  `;

  openSheet('🛍️ 星星奖励商店', body, (root) => {
    root.querySelectorAll('[data-shop-tab]').forEach((b) => {
      b.addEventListener('click', () => openShopSheet(b.dataset.shopTab));
    });
    root.querySelectorAll('[data-buy-pet]').forEach((b) => {
      b.addEventListener('click', async () => {
        const pet = PETS.find((x) => x.id === b.dataset.buyPet);
        if (!pet) return;
        if (unlockedPets.includes(pet.id)) {
          await patchActiveProfile({ activePet: pet.id });
        } else if ((p.stars || 0) >= pet.cost) {
          playWinSound();
          launchConfetti(20);
          await patchActiveProfile({
            stars: (p.stars || 0) - pet.cost,
            activePet: pet.id,
            unlockedPets: [...unlockedPets, pet.id],
          });
        }
        openShopSheet('pets');
      });
    });
    root.querySelectorAll('[data-buy-theme]').forEach((b) => {
      b.addEventListener('click', async () => {
        const th = THEMES.find((x) => x.id === b.dataset.buyTheme);
        if (!th) return;
        if (unlockedThemes.includes(th.id)) {
          await patchActiveProfile({ activeTheme: th.id });
        } else if ((p.stars || 0) >= th.cost) {
          playWinSound();
          launchConfetti(20);
          await patchActiveProfile({
            stars: (p.stars || 0) - th.cost,
            activeTheme: th.id,
            unlockedThemes: [...unlockedThemes, th.id],
          });
        }
        openShopSheet('themes');
      });
    });
  });
}

function openReportSheet() {
  const p = getActiveProfile();
  if (!p) return;
  const checkDates = new Set(p.checkInDates || []);
  const streakDays = computeCheckInStreak(p.checkInDates || []);
  const unlockedMedals = new Set(p.medals || []);

  // Last 28 days mini calendar
  const cells = [];
  const today = new Date();
  const todayStr = todayKey();
  for (let offset = 27; offset >= 0; offset--) {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const checked = checkDates.has(key);
    cells.push(
      `<div class="cal-cell ${checked ? 'is-checked' : ''} ${key === todayStr ? 'is-today' : ''}">${d.getDate()}</div>`
    );
  }

  const body = `
    <div class="report-card">
      <div style="display:flex;align-items:center;justify-content:space-between;">
        <div style="font-size:1.02rem;font-weight:900;">${escapeHtml(p.avatar)} ${escapeHtml(p.name)} 的成长战报</div>
        <span class="pill-badge star">🔥 连续 ${streakDays} 天</span>
      </div>
      <div class="report-stats">
        <div class="stat-box"><div class="stat-val">${p.totalLearned || 0}</div><div class="stat-lbl">累计答对词</div></div>
        <div class="stat-box"><div class="stat-val">${p.bestStreak || 0}</div><div class="stat-lbl">最高连击</div></div>
        <div class="stat-box"><div class="stat-val">${p.endlessBest || 0}</div><div class="stat-lbl">无尽纪录</div></div>
      </div>
      <div>
        <div class="field-label" style="margin-bottom:6px;">近 28 天打卡日历（累计 ${checkDates.size} 天）</div>
        <div class="cal-grid">${cells.join('')}</div>
      </div>
      <button class="candy-btn pink" id="copyReportBtn" type="button">📋 复制成长战报发家庭群</button>
    </div>
    <div>
      <div class="field-label" style="margin-bottom:6px;">🏅 成就勋章（${unlockedMedals.size} / ${MEDALS.length}）</div>
      <div class="medal-grid">
        ${MEDALS.map(
          (m) => `<div class="medal-item ${unlockedMedals.has(m.id) ? 'unlocked' : ''}">
            <span class="medal-ico">${m.icon}</span>
            <div><div class="medal-name">${m.name}</div><div class="medal-desc">${m.desc}</div></div>
          </div>`
        ).join('')}
      </div>
    </div>
  `;

  openSheet('📅 打卡日历与成长战报', body, () => {
    const btn = document.getElementById('copyReportBtn');
    btn.addEventListener('click', async () => {
      const summary = `🦄 ${p.name}的彩虹单词乐园成长战报\n🔥 连续打卡：${streakDays} 天（累计 ${checkDates.size} 天）\n📖 累计答对：${p.totalLearned || 0} 词 | 最高连击：${p.bestStreak || 0}\n⭐ 星星余额：${p.stars || 0} | 🏅 已解锁勋章：${unlockedMedals.size}/${MEDALS.length}`;
      try {
        await navigator.clipboard.writeText(summary);
        btn.textContent = '✅ 已复制战报，快去微信粘贴夸夸吧！';
      } catch {
        btn.textContent = '📋 请截图分享给家人吧～';
      }
    });
  });
}

function openLevelPickerSheet() {
  const words = getWordsBySelectedTags();
  if (words.length < 4) return;
  const stage = getActiveStage();
  const gridHtml = LEVELS.map((l) => {
    const allowed = stage.allowedLevels.includes(l.id);
    return `<button class="level-tile ${allowed ? '' : 'is-locked'}" type="button" data-pick-level="${l.id}">
      <span class="level-tile-ico">${l.icon}</span>
      <span class="level-tile-num">第 ${l.id} 关</span>
      <span class="level-tile-name">${l.name}</span>
    </button>`;
  }).join('');

  openSheet(`🎡 ${stage.icon} ${stage.label} · 挑一个关卡`, `<div class="level-picker-grid">${gridHtml}</div>`, (root) => {
    root.querySelectorAll('[data-pick-level]').forEach((b) => {
      b.addEventListener('click', () => {
        const target = parseInt(b.dataset.pickLevel, 10);
        closeModal();
        startGame(target);
      });
    });
  });
}

// ================================================================
// 8. Flashcard Preview Mode
// ================================================================
function startFlashcards() {
  unlockAudio();
  fcWords = shuffle(getWordsBySelectedTags()).slice(0, 20);
  if (fcWords.length === 0) return;
  fcIndex = 0;
  fcFlipped = false;
  patchActiveProfile({ lastMode: 'flashcard' }).catch(() => {});
  switchView('flashcard');
  renderFlashcard();
}

function renderFlashcard() {
  const item = fcWords[fcIndex];
  if (!item) return;
  const pct = Math.round(((fcIndex + 1) / fcWords.length) * 100);
  fcProgressFill.style.width = `${pct}%`;
  fcProgressLabel.textContent = `${fcIndex + 1}/${fcWords.length}`;
  fcPrevBtn.disabled = fcIndex === 0;
  fcNextBtn.textContent = fcIndex === fcWords.length - 1 ? '🚀 去闯关' : '下一个 ➡️';

  const emoji = item.emoji || EMOJI_MAP[item.en] || guessEmoji(item.en) || '✨';
  fcStage.innerHTML = `<div class="stage-inner">
    <div class="fc-card" id="fcCard">
      <div class="fc-emoji">${emoji}</div>
      <div class="fc-en">${escapeHtml(item.en)}</div>
      ${item.pos ? `<span class="fc-pos">${escapeHtml(item.pos)}</span>` : ''}
      ${
        fcFlipped
          ? `<div class="fc-zh">${escapeHtml(item.zh)}</div>${item.sentence ? `<div class="fc-sentence">${escapeHtml(item.sentence)}</div>` : ''}`
          : `<div class="fc-tap-hint">👆 点击卡片翻看中文，点喇叭重听</div>`
      }
      <button class="circle-btn" id="fcSpeakBtn" type="button" style="margin-top:6px;">🔊</button>
    </div>
  </div>`;

  document.getElementById('fcCard').addEventListener('click', (e) => {
    if (e.target.closest('#fcSpeakBtn')) return;
    fcFlipped = !fcFlipped;
    renderFlashcard();
  });
  document.getElementById('fcSpeakBtn').addEventListener('click', () => {
    unlockAudio({ skipMediaElement: true });
    speakWord(item.en);
  });

  if (!fcFlipped) {
    setTimeout(() => speakWord(item.en), 220);
  }
}

// ================================================================
// 9. Game Engine Core (Timers, Progression, Answer Handlers)
// ================================================================
function startTimer(seconds) {
  if (isEndlessMode) {
    updateTimeUI(endlessTimeLeft, Math.max(endlessTotalTime, endlessTimeLeft));
    return;
  }
  if (getActiveProfile()?.untimedMode) {
    updateTimeUI(1, 1);
    return;
  }
  timerTotal = seconds;
  timerLeft = seconds;
  updateTimeUI(timerLeft, timerTotal);
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    if (isPaused || !isPlaying) return;
    timerLeft--;
    updateTimeUI(timerLeft, timerTotal);
    if (timerLeft <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;
      isPlaying = false;
      clearPendingAsync();
      openModal({
        icon: '⏰',
        title: '时间到啦！',
        desc: '再快一点点就能过关啦，也可以在首页开启「不限时模式」噢',
        rowActions: true,
        actions: [
          { label: '🏠 回首页', cls: 'soft', onClick: () => { closeModal(); goHome(); } },
          { label: '🔄 再试一次', cls: 'primary', onClick: () => { closeModal(); restartCurrentLevel(); } },
        ],
      });
    }
  }, 1000);
}

function stopTimer() {
  clearPendingAsync();
  if (!isEndlessMode && timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function stopEndlessTimer() {
  if (endlessTimer) {
    clearInterval(endlessTimer);
    endlessTimer = null;
  }
}

function scheduleAdvance(fn, delay = 400) {
  if (advanceTimer) { clearTimeout(advanceTimer); advanceTimer = null; }
  isPlaying = false;
  advanceTimer = setTimeout(() => {
    advanceTimer = null;
    if (levelCompleted || isPaused || isEndlessMode) return;
    isPlaying = true;
    fn();
  }, delay);
}

function onAnswerRight(wordObj = null, customMsg = null) {
  streak++;
  playCorrectSound(streak);
  if (streak >= 3) {
    showFeedback(`🔥 ${streak} 连击！太棒啦`, 'streak');
  } else {
    const cheers = ['✨ 答对啦！', '🌟 真棒！', '💖 好聪明！', '🎉 完美！'];
    showFeedback(customMsg || cheers[Math.floor(Math.random() * cheers.length)], 'good');
  }
  recordDailyCheckInAndProgress({ learnedDelta: 1, newBestStreak: streak }).catch(() => {});
  if (isMistakeMode && wordObj) {
    recordWordCorrectInReview(wordObj).catch(() => {});
  }
}

function onAnswerWrong(wordObj = null, hintMsg = null) {
  streak = 0;
  playWrongSound();
  showFeedback(hintMsg || '💪 差一点点，再试试～', 'oops', 2200);
  if (wordObj && wordObj.en && wordObj.zh) {
    recordWordMistake(wordObj).catch(() => {});
  }
}

function getNextAllowedLevel(cur) {
  const allowed = getActiveStage().allowedLevels;
  const next = allowed.find((id) => id > cur);
  return next || null;
}

function completeCurrentLevel() {
  levelCompleted = true;
  isPlaying = false;
  stopTimer();
  if (isEndlessMode) {
    addEndlessTime(3, false);
    return;
  }

  const nextLv = getNextAllowedLevel(level);
  const isFinal = !nextLv;
  const reward = isFinal ? 5 : 3;
  playWinSound();
  launchConfetti(isFinal ? 40 : 26);
  speakPraise();
  recordDailyCheckInAndProgress({ addStarCount: reward }).catch(() => {});
  if (!isMistakeMode) {
    patchActiveProfile({
      currentLevel: isFinal ? getActiveStage().allowedLevels[0] : nextLv,
      lastMode: 'campaign',
    }).catch(() => {});
  }

  if (isFinal) {
    openModal({
      icon: '👑',
      title: isMistakeMode ? '错题复习完成！' : '全部通关啦！',
      sparkles: true,
      reward: `⭐ +${reward} 颗星`,
      desc: '今天的努力超级棒，快去星星商店看看吧！',
      actions: [
        { label: '🔄 再玩一轮', cls: 'primary', onClick: () => { closeModal(); isMistakeMode ? startMistakeReview() : startGame(getActiveStage().allowedLevels[0]); } },
        { label: '🏠 返回首页', cls: 'soft', onClick: () => { closeModal(); goHome(); } },
      ],
    });
  } else {
    const nextMeta = getLevelMeta(nextLv);
    openModal({
      icon: '🎉',
      title: '过关啦！',
      sparkles: true,
      reward: `⭐ +${reward} 颗星`,
      desc: `下一关：${nextMeta.icon} ${nextMeta.name}`,
      actions: [
        {
          label: '➡️ 玩下一关',
          cls: 'primary',
          onClick: () => {
            closeModal();
            unlockAudio();
            level = nextLv;
            if (!isMistakeMode) {
              patchActiveProfile({ currentLevel: level, lastMode: 'campaign' }).catch(() => {});
            }
            loadLevel();
          },
        },
      ],
    });
  }
}

function startGame(startLevel = null) {
  unlockAudio();
  const words = getWordsBySelectedTags();
  if (words.length < 4) return;
  closeModal();
  stopEndlessTimer();
  isEndlessMode = false;
  isMistakeMode = false;
  gameWords = shuffle(words).slice(0, Math.min(20, words.length));
  const savedLv = getProfileResumeLevel(getActiveProfile());
  level = startLevel || savedLv || getActiveStage().allowedLevels[0];
  streak = 0;
  isPaused = false;
  restartLevelBtn.style.visibility = 'visible';
  patchActiveProfile({ currentLevel: level, lastMode: 'campaign' }).catch(() => {});
  switchView('play');
  loadLevel();
}

function startMistakeReview() {
  unlockAudio();
  const mistakes = getProfileMistakes();
  if (mistakes.length === 0) return;
  closeModal();
  stopEndlessTimer();
  isEndlessMode = false;
  isMistakeMode = true;
  gameWords = shuffle(mistakes).map((m) => ({
    en: m.en,
    zh: m.zh,
    pos: m.pos || '',
    emoji: EMOJI_MAP[m.en] || guessEmoji(m.en),
    sentence: '',
  }));
  level = gameWords.length >= 2 ? 1 : 2;
  streak = 0;
  isPaused = false;
  restartLevelBtn.style.visibility = 'visible';
  patchActiveProfile({ lastMode: 'mistake' }).catch(() => {});
  switchView('play');
  loadLevel();
}

function restartCurrentLevel() {
  unlockAudio();
  closeModal();
  stopTimer();
  isPaused = false;
  streak = 0;
  if (!isMistakeMode) {
    const words = getWordsBySelectedTags();
    if (words.length >= 4) gameWords = shuffle(words).slice(0, Math.min(20, words.length));
  }
  loadLevel();
  showFeedback(`🔄 重玩第 ${level} 关`, 'hint', 1300);
}

function goHome() {
  closeModal();
  stopTimer();
  stopEndlessTimer();
  isPlaying = false;
  isPaused = false;
  isEndlessMode = false;
  isMistakeMode = false;
  levelCompleted = false;
  hideFeedback();
  switchView('home');
}

function loadLevel() {
  stopTimer();
  hideFeedback();
  isPaused = false;
  levelCompleted = false;
  isPlaying = true;

  const meta = getLevelMeta(level);
  playLevelTitle.textContent = `${isMistakeMode ? '📕 错题 · ' : `第 ${level} 关 · `}${meta.icon} ${meta.name}`;

  const loaders = {
    1: loadLevel1, 2: loadLevel2, 3: loadLevel3, 4: loadLevel4,
    5: loadLevel5, 6: loadLevel6, 7: loadLevel7, 8: loadLevel8,
    9: loadLevel9, 10: loadLevel10, 11: loadLevel11, 12: loadLevel12,
  };
  (loaders[level] || loadLevel1)();
}

// ================================================================
// 10. All 12 Game Modes
// ================================================================
function loadLevel1() {
  const shuffled = shuffle(gameWords);
  if (isEndlessMode) {
    pairRounds = [shuffled.slice(0, Math.min(4, shuffled.length))];
  } else {
    const picked = shuffled.slice(0, Math.min(8, shuffled.length));
    pairRounds = picked.length > 4 ? [picked.slice(0, 4), picked.slice(4)] : [picked];
  }
  pairRoundIdx = 0;
  renderPairRound();
  startTimer(getScaledLevelTime(1));
}

function renderPairRound() {
  pairWords = pairRounds[pairRoundIdx] || [];
  matchedPairs = new Set();
  selectedPair = null;
  if (!isEndlessMode) {
    updateStepProgress(pairRoundIdx + 1, pairRounds.length, `第${pairRoundIdx + 1}/${pairRounds.length}组`);
  }

  const enItems = shuffle(pairWords.map((w, idx) => ({ idx, text: w.en, pos: w.pos || '' })));
  const zhItems = shuffle(pairWords.map((w, idx) => ({ idx, text: w.zh })));

  let gridHtml = '';
  for (let i = 0; i < pairWords.length; i++) {
    const en = enItems[i];
    const zh = zhItems[i];
    gridHtml += `<div class="pair-tile type-en" data-pairidx="${en.idx}" data-type="en">
      <span>${escapeHtml(en.text)}</span>
      ${en.pos ? `<span class="pair-pos">${escapeHtml(en.pos)}</span>` : ''}
    </div>`;
    gridHtml += `<div class="pair-tile type-zh" data-pairidx="${zh.idx}" data-type="zh">
      <span>${escapeHtml(zh.text)}</span>
    </div>`;
  }

  stageCanvas.innerHTML = `<div class="stage-inner">
    <div class="stage-hint-label">👆 点一个英文，再点对应的中文</div>
    <div class="pair-cols-head"><span class="en-h">📖 英文</span><span class="zh-h">🀄 中文</span></div>
    <div class="pair-grid">${gridHtml}</div>
  </div>`;

  stageCanvas.querySelectorAll('.pair-tile').forEach((el) => {
    el.addEventListener('click', handlePairClick);
  });
}

function handlePairClick(e) {
  const el = e.currentTarget;
  if (!isPlaying || el.classList.contains('matched')) return;
  const pairIdx = parseInt(el.dataset.pairidx, 10);
  const type = el.dataset.type;
  if (matchedPairs.has(pairIdx)) return;

  if (!selectedPair) {
    selectedPair = { pairIdx, type, el };
    updatePairStyles();
    return;
  }
  if (selectedPair.pairIdx === pairIdx && selectedPair.type === type) {
    selectedPair = null;
    updatePairStyles();
    return;
  }
  if (selectedPair.type === type) {
    selectedPair = { pairIdx, type, el };
    updatePairStyles();
    return;
  }

  const first = selectedPair;
  if (first.pairIdx === pairIdx && first.type !== type) {
    matchedPairs.add(pairIdx);
    selectedPair = null;
    updatePairStyles();
    onAnswerRight(pairWords[pairIdx], `✔️ 配对成功 (${matchedPairs.size}/${pairWords.length})`);

    if (matchedPairs.size === pairWords.length) {
      if (isEndlessMode) addEndlessTime(3, false);
      else if (pairRoundIdx + 1 < pairRounds.length) {
        scheduleAdvance(() => { pairRoundIdx++; renderPairRound(); }, 460);
      } else {
        scheduleAdvance(() => completeCurrentLevel(), 360);
      }
    } else if (isEndlessMode) {
      addEndlessTime(3, true);
    }
  } else {
    const prevEl = first.el;
    selectedPair = null;
    updatePairStyles();
    [prevEl, el].forEach((node) => {
      if (!node) return;
      node.classList.remove('shake');
      void node.offsetWidth;
      node.classList.add('shake');
    });
    const wrongWord = first.type === 'en' ? pairWords[first.pairIdx] : pairWords[pairIdx];
    onAnswerWrong(wrongWord, '💡 这两个不是一对哦，再找找～');
    if (isEndlessMode) addEndlessTime(-5);
  }
}

function updatePairStyles() {
  stageCanvas.querySelectorAll('.pair-tile').forEach((el) => {
    const idx = parseInt(el.dataset.pairidx, 10);
    const type = el.dataset.type;
    el.classList.toggle('matched', matchedPairs.has(idx));
    el.classList.toggle('selected', Boolean(selectedPair && selectedPair.pairIdx === idx && selectedPair.type === type && !matchedPairs.has(idx)));
  });
}

function loadLevel2() {
  const shuffled = shuffle(gameWords);
  const count = Math.min(8, shuffled.length);
  const pool = getCurrentPool();
  choiceList = [];
  choiceIdx = 0;
  for (let i = 0; i < count; i++) {
    const w = shuffled[i];
    const en2zh = Math.random() < 0.5;
    const correct = en2zh ? w.zh : w.en;
    const distractors = shuffle(pool.filter((x) => (en2zh ? x.zh : x.en) !== correct))
      .slice(0, 3)
      .map((x) => (en2zh ? x.zh : x.en));
    choiceList.push({
      wordObj: w,
      prompt: en2zh ? w.en : w.zh,
      kicker: en2zh ? '选出对应的中文' : `选出对应的英文 ${w.pos ? `(${w.pos})` : ''}`,
      correct,
      options: shuffle([correct, ...distractors]),
    });
  }
  renderChoiceQuestion();
  startTimer(getScaledLevelTime(2));
}

function renderChoiceQuestion() {
  if (choiceIdx >= choiceList.length) { completeCurrentLevel(); return; }
  const item = choiceList[choiceIdx];
  if (!isEndlessMode) updateStepProgress(choiceIdx + 1, choiceList.length);

  stageCanvas.innerHTML = `<div class="stage-inner">
    <div class="prompt-card">
      <div class="prompt-kicker">${escapeHtml(item.kicker)}</div>
      <div class="prompt-main">${escapeHtml(item.prompt)}</div>
    </div>
    <div class="choice-stack">
      ${item.options.map((o) => `<button class="choice-btn" type="button" data-val="${escapeHtml(o)}">${escapeHtml(o)}</button>`).join('')}
    </div>
  </div>`;

  stageCanvas.querySelectorAll('.choice-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!isPlaying) return;
      stageCanvas.querySelectorAll('.choice-btn').forEach((b) => b.classList.remove('correct', 'wrong'));
      if (btn.dataset.val === item.correct) {
        btn.classList.add('correct');
        onAnswerRight(item.wordObj);
        if (isEndlessMode) addEndlessTime(3);
        else scheduleAdvance(() => { choiceIdx++; renderChoiceQuestion(); }, 380);
      } else {
        btn.classList.add('wrong');
        onAnswerWrong(item.wordObj, '💪 差一点点，再选一次！');
        if (isEndlessMode) addEndlessTime(-5);
      }
    });
  });
}

function loadLevel3() {
  listenList = shuffle(gameWords).slice(0, Math.min(8, gameWords.length));
  listenIdx = 0;
  renderListenQuestion();
  startTimer(getScaledLevelTime(3));
}

function renderListenQuestion() {
  if (listenIdx >= listenList.length) { completeCurrentLevel(); return; }
  const item = listenList[listenIdx];
  if (!isEndlessMode) updateStepProgress(listenIdx + 1, listenList.length);

  const en2zh = Math.random() < 0.5;
  const pool = getCurrentPool();
  const correct = en2zh ? item.zh : item.en;
  const distractors = shuffle(pool.filter((x) => (en2zh ? x.zh : x.en) !== correct))
    .slice(0, 3)
    .map((x) => (en2zh ? x.zh : x.en));
  const options = shuffle([correct, ...distractors]);

  stageCanvas.innerHTML = `<div class="stage-inner">
    <button class="speaker-orb" id="speakerBtn" type="button" aria-label="播放发音">
      <span>🔊</span>
      <span class="sound-bars"><i></i><i></i><i></i></span>
    </button>
    <div class="stage-hint-label">${en2zh ? '🎧 听发音，选出正确中文（点喇叭重听）' : '🎧 听发音，选出正确英文（点喇叭重听）'}</div>
    <div class="choice-stack">
      ${options.map((o) => `<button class="choice-btn" type="button" data-val="${escapeHtml(o)}">${escapeHtml(o)}</button>`).join('')}
    </div>
  </div>`;

  document.getElementById('speakerBtn').addEventListener('click', () => {
    unlockAudio({ skipMediaElement: true });
    speakWord(item.en);
  });

  stageCanvas.querySelectorAll('.choice-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!isPlaying) return;
      stageCanvas.querySelectorAll('.choice-btn').forEach((b) => b.classList.remove('correct', 'wrong'));
      if (btn.dataset.val === correct) {
        btn.classList.add('correct');
        onAnswerRight(item);
        if (isEndlessMode) addEndlessTime(3);
        else scheduleAdvance(() => { listenIdx++; renderListenQuestion(); }, 380);
      } else {
        btn.classList.add('wrong');
        onAnswerWrong(item, '🎧 再听一次试试～');
        if (isEndlessMode) addEndlessTime(-5);
        setTimeout(() => { if (isPlaying && !isPaused && !levelCompleted) speakWord(item.en); }, 260);
      }
    });
  });

  if (delayedSpeakTimer) clearTimeout(delayedSpeakTimer);
  delayedSpeakTimer = setTimeout(() => {
    delayedSpeakTimer = null;
    if (isPlaying && !isPaused && !levelCompleted) {
      speakWord(item.en, null, () => showFeedback('👆 点一下大喇叭听发音', 'hint'));
    }
  }, 300);
}

function loadLevel4() {
  const valid = shuffle(gameWords).filter((w) => !w.en.includes(' ') && w.en.length >= 2);
  fillLetterList = valid.slice(0, Math.min(8, valid.length));
  fillLetterIdx = 0;
  fillLetterBlanks = [];
  fillLetterFilled = [];
  if (fillLetterList.length === 0) {
    if (isEndlessMode) { nextEndlessQuestion(); return; }
    completeCurrentLevel();
    return;
  }
  renderFillLetterQuestion();
  startTimer(getScaledLevelTime(4));
}

function renderFillLetterQuestion() {
  if (fillLetterIdx >= fillLetterList.length) { completeCurrentLevel(); return; }
  const item = fillLetterList[fillLetterIdx];
  if (!isEndlessMode) updateStepProgress(fillLetterIdx + 1, fillLetterList.length);
  const letters = item.en.split('');

  if (fillLetterBlanks.length === 0) {
    const blankCount = Math.min(letters.length - 1, Math.max(1, Math.floor(letters.length / 3)));
    fillLetterBlanks = shuffle(letters.map((_, i) => i)).slice(0, blankCount).sort((a, b) => a - b);
    fillLetterFilled = new Array(letters.length).fill(null);
  }
  const activeIdx = fillLetterBlanks.find((i) => fillLetterFilled[i] === null);

  const trayHtml = letters
    .map((ch, i) => {
      if (!fillLetterBlanks.includes(i)) return `<span class="slot-chip is-done">${escapeHtml(ch)}</span>`;
      if (fillLetterFilled[i] !== null) return `<span class="slot-chip is-done">${escapeHtml(fillLetterFilled[i])}</span>`;
      return `<span class="slot-chip ${i === activeIdx ? 'is-active' : 'is-empty'}">_</span>`;
    })
    .join('');

  let options = [];
  if (activeIdx !== undefined) {
    const correctCh = letters[activeIdx];
    const others = shuffle('abcdefghijklmnopqrstuvwxyz'.split('').filter((c) => c !== correctCh.toLowerCase())).slice(0, 3);
    options = shuffle([correctCh, ...others]);
  }

  stageCanvas.innerHTML = `<div class="stage-inner">
    <div class="prompt-card" style="padding:16px 20px;margin-bottom:14px;">
      <div class="prompt-kicker">选出正确的字母补全单词</div>
      <div class="prompt-main">${escapeHtml(item.zh)}</div>
    </div>
    <div class="build-tray" id="fillLetterTray">${trayHtml}</div>
    <div class="tile-pool">
      ${options.map((o) => `<button class="keycap-btn" type="button" data-ch="${escapeHtml(o)}">${escapeHtml(o)}</button>`).join('')}
    </div>
  </div>`;

  stageCanvas.querySelectorAll('.keycap-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!isPlaying || activeIdx === undefined) return;
      const chosen = btn.dataset.ch;
      const target = letters[activeIdx];
      if (chosen.toLowerCase() === target.toLowerCase()) {
        fillLetterFilled[activeIdx] = target;
        const allDone = fillLetterBlanks.every((i) => fillLetterFilled[i] !== null);
        if (allDone) {
          onAnswerRight(item, `✨ ${item.en} 拼好啦！`);
          const tray = document.getElementById('fillLetterTray');
          if (tray) tray.innerHTML = letters.map((c) => `<span class="slot-chip is-done">${escapeHtml(c)}</span>`).join('');
          if (isEndlessMode) addEndlessTime(3);
          else {
            scheduleAdvance(() => {
              fillLetterIdx++;
              fillLetterBlanks = [];
              fillLetterFilled = [];
              renderFillLetterQuestion();
            }, 720);
          }
        } else {
          playCorrectSound(streak + 1);
          scheduleAdvance(() => renderFillLetterQuestion(), 220);
        }
      } else {
        btn.classList.add('wrong');
        onAnswerWrong(item, '💡 不是这个字母哦，再试试～');
        if (isEndlessMode) addEndlessTime(-5);
        setTimeout(() => btn.classList.remove('wrong'), 420);
      }
    });
  });
}

function loadLevel5() {
  fillList = shuffle(gameWords).slice(0, Math.min(6, gameWords.length));
  fillIdx = 0;
  fillHintCount = 0;
  renderFillQuestion();
  startTimer(getScaledLevelTime(5));
}

function renderFillQuestion() {
  if (fillIdx >= fillList.length) { completeCurrentLevel(); return; }
  const item = fillList[fillIdx];
  fillHintCount = 0;
  const allowHints = getActiveStage().allowHints;
  if (!isEndlessMode) updateStepProgress(fillIdx + 1, fillList.length);

  stageCanvas.innerHTML = `<div class="stage-inner">
    <div class="prompt-card" style="margin-bottom:12px;">
      <div class="prompt-kicker">看中文写出英文 ${item.pos ? `(${escapeHtml(item.pos)})` : ''}</div>
      <div class="prompt-main">${escapeHtml(item.zh)}</div>
    </div>
    <div class="spell-meta-row">
      <span class="length-tag">共 ${item.en.length} 个字符</span>
      ${allowHints ? `<button class="hint-pill-btn" id="fillHintBtn" type="button">💡 给个提示</button>` : ''}
    </div>
    <div class="input-bar">
      <input class="text-input" id="fillInput" type="text" placeholder="输入英文..." autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" />
      <button class="candy-btn primary" id="fillSubmitBtn" type="button">确认</button>
    </div>
  </div>`;

  const input = document.getElementById('fillInput');
  document.getElementById('fillSubmitBtn').addEventListener('click', handleFillSubmit);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleFillSubmit(); });
  const hintBtn = document.getElementById('fillHintBtn');
  if (hintBtn) {
    hintBtn.addEventListener('click', () => {
      fillHintCount = Math.min(item.en.length, fillHintCount + 1);
      showFeedback(`💡 开头是：${item.en.slice(0, fillHintCount)}...`, 'hint', 2400);
      input.focus();
    });
  }
}

function handleFillSubmit() {
  if (!isPlaying) return;
  const input = document.getElementById('fillInput');
  if (!input) return;
  const val = input.value.trim();
  if (!val) return;
  const item = fillList[fillIdx];
  if (val.toLowerCase() === item.en.toLowerCase()) {
    onAnswerRight(item);
    if (isEndlessMode) addEndlessTime(3);
    else scheduleAdvance(() => { fillIdx++; renderFillQuestion(); }, 380);
  } else {
    onAnswerWrong(item, `💡 正确答案是 ${item.en}，照着打一遍试试`);
    if (isEndlessMode) addEndlessTime(-5);
    input.value = '';
    input.focus();
  }
}

function loadLevel6() {
  const shuffled = shuffle(gameWords).slice(0, Math.min(10, gameWords.length));
  const pool = getCurrentPool();
  judgeList = shuffled.map((w) => {
    const isCorrect = Math.random() < 0.5;
    let zh = w.zh;
    if (!isCorrect) {
      const others = shuffle(pool.filter((x) => x.zh !== w.zh));
      if (others.length > 0) zh = others[0].zh;
    }
    return { wordObj: w, en: w.en, zh, isCorrect: zh === w.zh };
  });
  judgeIdx = 0;
  renderJudgeQuestion();
  startTimer(getScaledLevelTime(6));
}

function renderJudgeQuestion() {
  if (judgeIdx >= judgeList.length) { completeCurrentLevel(); return; }
  const item = judgeList[judgeIdx];
  if (!isEndlessMode) updateStepProgress(judgeIdx + 1, judgeList.length);

  stageCanvas.innerHTML = `<div class="stage-inner">
    <div class="prompt-card">
      <div class="prompt-kicker">这个翻译对不对？</div>
      <div class="prompt-main">${escapeHtml(item.en)}</div>
      <div class="prompt-sub">${escapeHtml(item.zh)}</div>
    </div>
    <div class="judge-row">
      <button class="candy-btn primary" id="judgeYes" type="button">✅ 对</button>
      <button class="candy-btn coral" id="judgeNo" type="button">❌ 错</button>
    </div>
  </div>`;

  const answer = (choice) => {
    if (!isPlaying) return;
    if (choice === item.isCorrect) {
      onAnswerRight(item.wordObj);
      if (isEndlessMode) addEndlessTime(3);
      else scheduleAdvance(() => { judgeIdx++; renderJudgeQuestion(); }, 340);
    } else {
      onAnswerWrong(item.wordObj, `💡 应该是「${item.isCorrect ? '对' : '错'}」哦`);
      if (isEndlessMode) addEndlessTime(-5);
    }
  };
  document.getElementById('judgeYes').addEventListener('click', () => answer(true));
  document.getElementById('judgeNo').addEventListener('click', () => answer(false));
}

function loadLevel7() {
  spellList = shuffle(gameWords).slice(0, Math.min(6, gameWords.length));
  spellIdx = 0;
  spellHintCount = 0;
  renderSpellQuestion();
  startTimer(getScaledLevelTime(7));
}

function renderSpellQuestion() {
  if (spellIdx >= spellList.length) { completeCurrentLevel(); return; }
  const item = spellList[spellIdx];
  spellHintCount = 0;
  const allowHints = getActiveStage().allowHints;
  if (!isEndlessMode) updateStepProgress(spellIdx + 1, spellList.length);

  stageCanvas.innerHTML = `<div class="stage-inner">
    <button class="speaker-orb" id="spellSpeakerBtn" type="button" aria-label="播放发音">
      <span>🔊</span>
      <span class="sound-bars"><i></i><i></i><i></i></span>
    </button>
    <div class="stage-hint-label">🎧 听发音拼出单词（点喇叭重听）</div>
    <div class="spell-meta-row">
      <span class="length-tag">共 ${item.en.length} 个字符</span>
      ${allowHints ? `<button class="hint-pill-btn" id="spellHintBtn" type="button">💡 给个提示</button>` : ''}
    </div>
    <div class="input-bar">
      <input class="text-input" id="spellInput" type="text" placeholder="输入拼写..." autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" />
      <button class="candy-btn primary" id="spellSubmitBtn" type="button">确认</button>
    </div>
  </div>`;

  const input = document.getElementById('spellInput');
  document.getElementById('spellSpeakerBtn').addEventListener('click', () => {
    unlockAudio({ skipMediaElement: true });
    speakWord(item.en);
  });
  document.getElementById('spellSubmitBtn').addEventListener('click', handleSpellSubmit);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleSpellSubmit(); });
  const hintBtn = document.getElementById('spellHintBtn');
  if (hintBtn) {
    hintBtn.addEventListener('click', () => {
      spellHintCount = Math.min(item.en.length, spellHintCount + 1);
      showFeedback(`💡 中文：${item.zh} · 开头：${item.en.slice(0, spellHintCount)}...`, 'hint', 2600);
      input.focus();
    });
  }

  if (delayedSpeakTimer) clearTimeout(delayedSpeakTimer);
  delayedSpeakTimer = setTimeout(() => {
    delayedSpeakTimer = null;
    if (isPlaying && !isPaused && !levelCompleted) {
      speakWord(item.en, null, () => showFeedback('👆 点一下大喇叭听发音', 'hint'));
    }
  }, 300);
}

function handleSpellSubmit() {
  if (!isPlaying) return;
  const input = document.getElementById('spellInput');
  if (!input) return;
  const val = input.value.trim();
  if (!val) return;
  const item = spellList[spellIdx];
  if (val.toLowerCase() === item.en.toLowerCase()) {
    onAnswerRight(item);
    if (isEndlessMode) addEndlessTime(3);
    else scheduleAdvance(() => { spellIdx++; renderSpellQuestion(); }, 380);
  } else {
    onAnswerWrong(item, `💡 正确答案是 ${item.en}，再听一遍试试`);
    if (isEndlessMode) addEndlessTime(-5);
    input.value = '';
    input.focus();
    setTimeout(() => { if (isPlaying && !isPaused && !levelCompleted) speakWord(item.en); }, 260);
  }
}

function loadLevel8() {
  // Auto-generate cloze items from custom wordbooks that provide example sentences
  const customCloze = [];
  const pool = getCurrentPool();
  for (const w of gameWords) {
    if (w.sentence && w.sentence.toLowerCase().includes(w.en.toLowerCase())) {
      const re = new RegExp(w.en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      const masked = w.sentence.replace(re, '_____');
      const distract = shuffle(pool.filter((x) => x.en.toLowerCase() !== w.en.toLowerCase())).slice(0, 3).map((x) => x.en);
      if (distract.length >= 3) {
        customCloze.push({ sentence: masked, answer: w.en, options: [w.en, ...distract], wordObj: w });
      }
    }
  }
  const builtInMatched = CLOZE_SENTENCES.filter((s) => s.tags.some((t) => selectedTags.includes(t)));
  let combined = [...customCloze, ...builtInMatched];
  if (combined.length < 4) combined = [...customCloze, ...CLOZE_SENTENCES];
  clozeList = shuffle(combined).slice(0, Math.min(isEndlessMode ? 1 : 6, combined.length));
  clozeIdx = 0;
  renderClozeQuestion();
  startTimer(getScaledLevelTime(8));
}

function renderClozeQuestion() {
  if (clozeIdx >= clozeList.length) { completeCurrentLevel(); return; }
  const item = clozeList[clozeIdx];
  if (!isEndlessMode) updateStepProgress(clozeIdx + 1, clozeList.length);
  const options = shuffle(item.options);
  const sentenceHtml = escapeHtml(item.sentence).replace('_____', '<span class="cloze-pill">&nbsp;&nbsp;&nbsp;&nbsp;</span>');

  stageCanvas.innerHTML = `<div class="stage-inner">
    <div class="prompt-card">
      <div class="prompt-kicker">选词把句子补充完整</div>
      <div class="cloze-text">${sentenceHtml}</div>
    </div>
    <div class="choice-stack">
      ${options.map((o) => `<button class="choice-btn" type="button" data-val="${escapeHtml(o)}">${escapeHtml(o)}</button>`).join('')}
    </div>
  </div>`;

  stageCanvas.querySelectorAll('.choice-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!isPlaying) return;
      stageCanvas.querySelectorAll('.choice-btn').forEach((b) => b.classList.remove('correct', 'wrong'));
      if (btn.dataset.val === item.answer) {
        btn.classList.add('correct');
        onAnswerRight(item.wordObj || null);
        if (isEndlessMode) addEndlessTime(3);
        else scheduleAdvance(() => { clozeIdx++; renderClozeQuestion(); }, 380);
      } else {
        btn.classList.add('wrong');
        onAnswerWrong(item.wordObj || null, `💡 这里填 "${item.answer}" 更通顺哦`);
        if (isEndlessMode) addEndlessTime(-5);
      }
    });
  });
}

function loadLevel9() {
  const shuffled = shuffle(gameWords);
  const count = Math.min(isEndlessMode ? 1 : 4, Math.floor(shuffled.length / 4));
  orderList = [];
  for (let i = 0; i < count; i++) {
    const group = shuffled.slice(i * 4, i * 4 + 4);
    orderList.push({ words: group, displayOrder: shuffle(group) });
  }
  orderIdx = 0;
  orderSelected = [];
  if (orderList.length === 0) {
    if (isEndlessMode) { nextEndlessQuestion(); return; }
    completeCurrentLevel();
    return;
  }
  renderOrderQuestion(true);
  startTimer(getScaledLevelTime(9));
}

function renderOrderQuestion(autoPlay = false) {
  if (orderIdx >= orderList.length) { completeCurrentLevel(); return; }
  const item = orderList[orderIdx];
  if (!isEndlessMode) updateStepProgress(orderIdx + 1, orderList.length);

  const slotsHtml = item.words
    .map((_, i) => {
      const val = orderSelected[i] || '';
      return `<div class="order-slot ${val ? 'filled' : ''}">
        <span class="order-slot-num">${i + 1}</span>
        <span class="order-slot-val">${val ? escapeHtml(val) : '···'}</span>
      </div>`;
    })
    .join('');

  const chipsHtml = item.displayOrder
    .map((w) => {
      const used = orderSelected.includes(w.en);
      return `<button class="keycap-btn ${used ? 'used' : ''}" type="button" data-en="${escapeHtml(w.en)}" style="font-size:0.96rem;min-height:46px;padding:8px 14px;">${escapeHtml(w.en)}</button>`;
    })
    .join('');

  stageCanvas.innerHTML = `<div class="stage-inner">
    <button class="speaker-orb" id="orderSpeakerBtn" type="button" aria-label="播报单词顺序" style="width:78px;height:78px;font-size:2.1rem;">
      <span>🔊</span>
      <span class="sound-bars"><i></i><i></i><i></i></span>
    </button>
    <div class="stage-hint-label">🎧 按听到的顺序依次点击 4 个词</div>
    <div class="order-slots" id="orderSlots">${slotsHtml}</div>
    <div class="tile-pool" id="orderOptionsArea">${chipsHtml}</div>
    <button class="undo-pill" id="orderUndoBtn" type="button" ${orderSelected.length === 0 ? 'disabled' : ''}>↩️ 撤销上一个</button>
  </div>`;

  const playAll = () => {
    if (!isPlaying || isPaused || levelCompleted) return;
    unlockAudio({ skipMediaElement: true });
    const mySession = ++orderPlaySession;
    if (orderSafetyTimer) { clearTimeout(orderSafetyTimer); orderSafetyTimer = null; }
    isOrderPlaying = true;
    const area = document.getElementById('orderOptionsArea');
    if (area) { area.style.pointerEvents = 'none'; area.style.opacity = '0.45'; }
    const undo = document.getElementById('orderUndoBtn');
    if (undo) undo.disabled = true;
    showFeedback('🔊 仔细听，播完再点哦…', 'hint', 0);

    let i = 0;
    const unlockUI = () => {
      const a2 = document.getElementById('orderOptionsArea');
      if (a2) { a2.style.pointerEvents = 'auto'; a2.style.opacity = '1'; }
      const u2 = document.getElementById('orderUndoBtn');
      if (u2) u2.disabled = orderSelected.length === 0;
      isOrderPlaying = false;
    };
    const playNext = () => {
      if (mySession !== orderPlaySession || !isPlaying || isPaused || levelCompleted) {
        unlockUI();
        return;
      }
      if (i >= item.words.length) {
        unlockUI();
        showFeedback('👆 请按听到的顺序点词', 'hint', 1800);
        return;
      }
      if (getMuted()) { unlockUI(); return; }
      let stepped = false;
      const stepDone = () => {
        if (stepped || mySession !== orderPlaySession) return;
        stepped = true;
        if (orderSafetyTimer) { clearTimeout(orderSafetyTimer); orderSafetyTimer = null; }
        i++;
        orderSafetyTimer = setTimeout(playNext, 320);
      };
      speakWord(item.words[i].en, stepDone);
      orderSafetyTimer = setTimeout(stepDone, 4000);
    };
    playNext();
  };

  document.getElementById('orderSpeakerBtn').addEventListener('click', playAll);

  stageCanvas.querySelectorAll('#orderOptionsArea .keycap-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!isPlaying || isOrderPlaying) return;
      const en = btn.dataset.en;
      if (orderSelected.includes(en)) return;
      orderSelected.push(en);
      if (orderSelected.length === item.words.length) {
        const target = item.words.map((w) => w.en).join('|');
        if (orderSelected.join('|') === target) {
          updateOrderUI(item);
          onAnswerRight();
          if (isEndlessMode) addEndlessTime(3);
          else scheduleAdvance(() => { orderIdx++; orderSelected = []; renderOrderQuestion(true); }, 450);
        } else {
          onAnswerWrong(null, '🎧 顺序不对哦，点喇叭再听一次');
          if (isEndlessMode) addEndlessTime(-5);
          scheduleAdvance(() => { orderSelected = []; renderOrderQuestion(false); }, 420);
        }
      } else {
        updateOrderUI(item);
      }
    });
  });

  document.getElementById('orderUndoBtn').addEventListener('click', () => {
    if (isOrderPlaying || orderSelected.length === 0) return;
    orderSelected.pop();
    updateOrderUI(item);
  });

  if (autoPlay) {
    if (delayedSpeakTimer) clearTimeout(delayedSpeakTimer);
    delayedSpeakTimer = setTimeout(() => {
      delayedSpeakTimer = null;
      if (isPlaying && !isPaused && !levelCompleted) playAll();
    }, 360);
  }
}

function updateOrderUI(item) {
  const slots = document.getElementById('orderSlots');
  if (slots) {
    slots.innerHTML = item.words
      .map((_, i) => {
        const val = orderSelected[i] || '';
        return `<div class="order-slot ${val ? 'filled' : ''}">
          <span class="order-slot-num">${i + 1}</span>
          <span class="order-slot-val">${val ? escapeHtml(val) : '···'}</span>
        </div>`;
      })
      .join('');
  }
  stageCanvas.querySelectorAll('#orderOptionsArea .keycap-btn').forEach((b) => {
    b.classList.toggle('used', orderSelected.includes(b.dataset.en));
  });
  const undo = document.getElementById('orderUndoBtn');
  if (undo) undo.disabled = orderSelected.length === 0;
}

function loadLevel10() {
  const valid = shuffle(gameWords).filter((w) => w.emoji || EMOJI_MAP[w.en] || guessEmoji(w.en));
  emojiList = valid.slice(0, Math.min(8, valid.length));
  emojiIdx = 0;
  if (emojiList.length === 0) {
    if (isEndlessMode) { nextEndlessQuestion(); return; }
    completeCurrentLevel();
    return;
  }
  renderEmojiQuestion();
  startTimer(getScaledLevelTime(10));
}

function renderEmojiQuestion() {
  if (emojiIdx >= emojiList.length) { completeCurrentLevel(); return; }
  const item = emojiList[emojiIdx];
  if (!isEndlessMode) updateStepProgress(emojiIdx + 1, emojiList.length);
  const pool = getCurrentPool();
  const distractors = shuffle(pool.filter((w) => w.en !== item.en)).slice(0, 3).map((w) => w.en);
  const options = shuffle([item.en, ...distractors]);
  const icon = item.emoji || EMOJI_MAP[item.en] || guessEmoji(item.en) || '✨';

  stageCanvas.innerHTML = `<div class="stage-inner">
    <div class="emoji-medallion">${icon}</div>
    <div class="stage-hint-label">🖼️ 看看图画，选出正确的英文</div>
    <div class="choice-stack">
      ${options.map((o) => `<button class="choice-btn" type="button" data-val="${escapeHtml(o)}">${escapeHtml(o)}</button>`).join('')}
    </div>
  </div>`;

  stageCanvas.querySelectorAll('.choice-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!isPlaying) return;
      stageCanvas.querySelectorAll('.choice-btn').forEach((b) => b.classList.remove('correct', 'wrong'));
      if (btn.dataset.val === item.en) {
        btn.classList.add('correct');
        onAnswerRight(item);
        if (isEndlessMode) addEndlessTime(3);
        else scheduleAdvance(() => { emojiIdx++; renderEmojiQuestion(); }, 380);
      } else {
        btn.classList.add('wrong');
        onAnswerWrong(item, `💡 这是 "${item.en}" 哦`);
        if (isEndlessMode) addEndlessTime(-5);
      }
    });
  });
}

function loadLevel11() {
  const customSents = gameWords
    .filter((w) => w.sentence && w.sentence.trim().split(/\s+/).length >= 3)
    .map((w) => {
      const clean = w.sentence.replace(/[.!?]+$/, '').trim();
      return { words: clean.split(/\s+/), correct: w.sentence };
    });
  let avail = [...customSents, ...SENTENCE_ORDER].filter((s) => !playedSentences.includes(s.correct));
  if (avail.length < 5) {
    playedSentences = [];
    avail = [...customSents, ...SENTENCE_ORDER];
  }
  sentenceList = shuffle(avail).slice(0, isEndlessMode ? 1 : 5);
  sentenceList.forEach((s) => playedSentences.push(s.correct));
  sentenceIdx = 0;
  sentenceSelected = [];
  sentenceDisplayWords = [];
  renderSentenceQuestion();
  startTimer(getScaledLevelTime(11));
}

function renderSentenceQuestion() {
  if (sentenceIdx >= sentenceList.length) { completeCurrentLevel(); return; }
  const item = sentenceList[sentenceIdx];
  if (!isEndlessMode) updateStepProgress(sentenceIdx + 1, sentenceList.length);
  if (sentenceDisplayWords.length === 0) {
    sentenceDisplayWords = shuffle(item.words);
    let tries = 0;
    while (sentenceDisplayWords.join('|') === item.words.join('|') && tries < 10) {
      sentenceDisplayWords = shuffle(item.words);
      tries++;
    }
  }

  stageCanvas.innerHTML = `<div class="stage-inner">
    <div class="stage-hint-label">🪄 按正确语序点词，把句子变出来</div>
    <div class="build-tray" id="sentenceTray"></div>
    <div class="tile-pool" id="sentencePool"></div>
    <button class="undo-pill" id="sentenceUndoBtn" type="button">↩️ 撤销上一个</button>
  </div>`;

  const syncUI = () => {
    const tray = document.getElementById('sentenceTray');
    const pool = document.getElementById('sentencePool');
    const undo = document.getElementById('sentenceUndoBtn');
    if (tray) {
      tray.innerHTML = item.words
        .map((_, i) => {
          const s = sentenceSelected[i];
          return `<span class="slot-chip ${s ? 'is-done' : 'is-empty'}" style="font-size:0.95rem;min-height:38px;padding:4px 10px;">${s ? escapeHtml(s.word) : '___'}</span>`;
        })
        .join('');
    }
    if (pool) {
      const usedIdxs = sentenceSelected.map((s) => s.idx);
      pool.innerHTML = sentenceDisplayWords
        .map(
          (w, idx) =>
            `<button class="keycap-btn ${usedIdxs.includes(idx) ? 'used' : ''}" type="button" data-idx="${idx}" style="font-size:0.96rem;min-height:44px;padding:7px 13px;">${escapeHtml(w)}</button>`
        )
        .join('');
      pool.querySelectorAll('.keycap-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (!isPlaying) return;
          const idx = parseInt(btn.dataset.idx, 10);
          if (sentenceSelected.some((s) => s.idx === idx)) return;
          sentenceSelected.push({ word: sentenceDisplayWords[idx], idx });
          syncUI();
          if (sentenceSelected.length === item.words.length) {
            if (sentenceSelected.map((s) => s.word).join('|') === item.words.join('|')) {
              onAnswerRight(null, '🪄 句子拼对啦！');
              if (isEndlessMode) addEndlessTime(3);
              else {
                scheduleAdvance(() => {
                  sentenceIdx++;
                  sentenceSelected = [];
                  sentenceDisplayWords = [];
                  renderSentenceQuestion();
                }, 500);
              }
            } else {
              onAnswerWrong(null, '💡 语序不太对，再调整一下～');
              if (isEndlessMode) addEndlessTime(-5);
              scheduleAdvance(() => { sentenceSelected = []; syncUI(); }, 460);
            }
          }
        });
      });
    }
    if (undo) undo.disabled = sentenceSelected.length === 0;
  };

  document.getElementById('sentenceUndoBtn').addEventListener('click', () => {
    if (sentenceSelected.length > 0) { sentenceSelected.pop(); syncUI(); }
  });
  syncUI();
}

function loadLevel12() {
  const valid = shuffle(gameWords).filter((w) => !w.en.includes(' ') && w.en.length >= 2);
  puzzleList = valid.slice(0, Math.min(6, valid.length));
  puzzleIdx = 0;
  puzzleShuffled = [];
  puzzleSelected = [];
  if (puzzleList.length === 0) {
    if (isEndlessMode) { nextEndlessQuestion(); return; }
    completeCurrentLevel();
    return;
  }
  renderPuzzleQuestion();
  startTimer(getScaledLevelTime(12));
}

function renderPuzzleQuestion() {
  if (puzzleIdx >= puzzleList.length) { completeCurrentLevel(); return; }
  const item = puzzleList[puzzleIdx];
  if (!isEndlessMode) updateStepProgress(puzzleIdx + 1, puzzleList.length);
  const letters = item.en.split('');

  if (puzzleShuffled.length === 0) {
    puzzleShuffled = shuffle(letters);
    let tries = 0;
    while (puzzleShuffled.join('') === item.en && tries < 15) {
      puzzleShuffled = shuffle(letters);
      tries++;
    }
    puzzleSelected = [];
  }

  stageCanvas.innerHTML = `<div class="stage-inner">
    <div class="prompt-card" style="padding:16px 20px;margin-bottom:14px;">
      <div class="prompt-kicker">按顺序点字母拼出单词</div>
      <div class="prompt-main">${escapeHtml(item.zh)} ${item.emoji || EMOJI_MAP[item.en] || '✨'}</div>
    </div>
    <div class="build-tray" id="puzzleTray"></div>
    <div class="tile-pool" id="puzzlePool"></div>
    <button class="undo-pill" id="puzzleUndoBtn" type="button">↩️ 撤销上一个</button>
  </div>`;

  const syncUI = () => {
    const tray = document.getElementById('puzzleTray');
    const pool = document.getElementById('puzzlePool');
    const undo = document.getElementById('puzzleUndoBtn');
    const chosen = puzzleSelected.map((i) => puzzleShuffled[i]);
    if (tray) {
      tray.innerHTML = letters
        .map((ch, i) => {
          const val = chosen[i];
          const ok = val && val === ch;
          return `<span class="slot-chip ${val ? (ok ? 'is-done' : '') : 'is-empty'}">${val ? escapeHtml(val) : '_'}</span>`;
        })
        .join('');
    }
    if (pool) {
      pool.innerHTML = puzzleShuffled
        .map((ch, idx) => `<button class="keycap-btn ${puzzleSelected.includes(idx) ? 'used' : ''}" type="button" data-idx="${idx}">${escapeHtml(ch)}</button>`)
        .join('');
      pool.querySelectorAll('.keycap-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (!isPlaying) return;
          const idx = parseInt(btn.dataset.idx, 10);
          if (puzzleSelected.includes(idx)) return;
          puzzleSelected.push(idx);
          syncUI();
          if (puzzleSelected.length === letters.length) {
            if (puzzleSelected.map((i) => puzzleShuffled[i]).join('') === item.en) {
              onAnswerRight(item, `🎲 ${item.en} 拼对啦！`);
              if (isEndlessMode) addEndlessTime(3);
              else {
                scheduleAdvance(() => {
                  puzzleIdx++;
                  puzzleShuffled = [];
                  puzzleSelected = [];
                  renderPuzzleQuestion();
                }, 650);
              }
            } else {
              onAnswerWrong(item, '💡 顺序不对哦，重新拼一下～');
              if (isEndlessMode) addEndlessTime(-5);
              scheduleAdvance(() => { puzzleSelected = []; syncUI(); }, 420);
            }
          }
        });
      });
    }
    if (undo) undo.disabled = puzzleSelected.length === 0;
  };

  document.getElementById('puzzleUndoBtn').addEventListener('click', () => {
    if (puzzleSelected.length > 0) { puzzleSelected.pop(); syncUI(); }
  });
  syncUI();
}

// ================================================================
// 11. Endless Mode
// ================================================================
function startEndlessMode() {
  unlockAudio();
  const words = getWordsBySelectedTags();
  if (words.length < 4) return;
  closeModal();
  stopTimer();
  stopEndlessTimer();

  isEndlessMode = true;
  isMistakeMode = false;
  endlessScore = 0;
  endlessTimeLeft = endlessTotalTime;
  endlessUsed = new Set();
  endlessPool = [...words];
  isEndlessFirst = true;
  streak = 0;
  isPaused = false;
  isPlaying = true;
  restartLevelBtn.style.visibility = 'hidden';
  patchActiveProfile({ lastMode: 'endless' }).catch(() => {});

  switchView('play');
  playLevelTitle.textContent = '♾️ 无尽挑战 · 答对+3s 答错-5s';
  updateStepProgress(0, 10, '答对 0 题');
  updateTimeUI(endlessTimeLeft, endlessTotalTime);
  showFeedback('♾️ 60秒极限挑战开始！', 'hint', 1600);

  endlessTimer = setInterval(() => {
    if (isPaused || !isEndlessMode) return;
    endlessTimeLeft--;
    updateTimeUI(endlessTimeLeft, Math.max(endlessTotalTime, endlessTimeLeft));
    if (endlessTimeLeft <= 0) endEndlessMode();
  }, 1000);

  nextEndlessQuestion();
}

function nextEndlessQuestion() {
  if (!isEndlessMode || endlessTimeLeft <= 0) return;
  clearPendingAsync();
  levelCompleted = false;
  isPlaying = true;

  const allowed = new Set(getActiveStage().allowedLevels);
  const singleWords = endlessPool.filter((w) => !w.en.includes(' ') && w.en.length >= 2);
  const emojiPool = endlessPool.filter((w) => w.emoji || EMOJI_MAP[w.en] || guessEmoji(w.en));

  const modes = [2, 3, 6].filter((m) => allowed.has(m));
  if (!isEndlessFirst && endlessPool.length >= 4) {
    if (allowed.has(1)) modes.push(1);
    if (allowed.has(9)) modes.push(9);
  }
  if (singleWords.length > 0) {
    if (allowed.has(4)) modes.push(4);
    if (allowed.has(12)) modes.push(12);
  }
  if (allowed.has(5)) modes.push(5);
  if (allowed.has(7)) modes.push(7);
  if (allowed.has(8)) modes.push(8);
  if (allowed.has(11)) modes.push(11);
  if (emojiPool.length > 0 && allowed.has(10)) modes.push(10);

  let mode = 2;
  let word = endlessPool[0];
  let key = '';
  let tries = 0;
  while (tries < 40) {
    mode = modes[Math.floor(Math.random() * modes.length)] || 2;
    const src = mode === 4 || mode === 12 ? singleWords : mode === 10 ? emojiPool : endlessPool;
    word = src[Math.floor(Math.random() * src.length)] || endlessPool[0];
    key = mode === 8 || mode === 9 || mode === 11 ? `${mode}::g` : `${mode}::${word.en}`;
    if (!endlessUsed.has(key)) break;
    tries++;
  }
  if (tries >= 40) endlessUsed = new Set();
  endlessUsed.add(key);
  isEndlessFirst = false;

  const meta = getLevelMeta(mode);
  playLevelTitle.textContent = `♾️ 无尽 · ${meta.icon} ${meta.name}`;
  updateStepProgress(endlessScore % 10, 10, `答对 ${endlessScore} 题`);

  gameWords = mode === 1 || mode === 9 ? shuffle(endlessPool).slice(0, 4) : [word];

  const loaders = {
    1: loadLevel1, 2: loadLevel2, 3: loadLevel3, 4: loadLevel4,
    5: loadLevel5, 6: loadLevel6, 7: loadLevel7, 8: loadLevel8,
    9: loadLevel9, 10: loadLevel10, 11: loadLevel11, 12: loadLevel12,
  };
  (loaders[mode] || loadLevel2)();
}

function addEndlessTime(delta, skipNext = false) {
  if (!isEndlessMode) return;
  endlessTimeLeft = Math.max(1, endlessTimeLeft + delta);
  updateTimeUI(endlessTimeLeft, Math.max(endlessTotalTime, endlessTimeLeft));
  if (delta > 0) {
    endlessScore++;
    updateStepProgress(endlessScore % 10 || 10, 10, `答对 ${endlessScore} 题`);
    if (!skipNext) {
      isPlaying = false;
      advanceTimer = setTimeout(() => {
        advanceTimer = null;
        if (isEndlessMode && endlessTimeLeft > 0) nextEndlessQuestion();
      }, 460);
    }
  }
}

function endEndlessMode() {
  isEndlessMode = false;
  isPlaying = false;
  stopEndlessTimer();
  clearPendingAsync();

  const p = getActiveProfile();
  const prevBest = p?.endlessBest || 0;
  const isNewRecord = endlessScore > prevBest;
  const earnedStars = Math.min(10, Math.floor(endlessScore / 2));

  recordDailyCheckInAndProgress({ addStarCount: earnedStars, newEndless: endlessScore }).catch(() => {});
  playWinSound();
  if (isNewRecord) launchConfetti(34);

  openModal({
    icon: isNewRecord ? '🏆' : '🎊',
    title: isNewRecord ? '破纪录啦！' : '挑战结束！',
    sparkles: isNewRecord,
    reward: `答对 ${endlessScore} 题${earnedStars > 0 ? ` · ⭐ +${earnedStars}` : ''}`,
    desc: isNewRecord ? '创造了全新的个人最高纪录！' : `历史最高纪录：答对 ${prevBest} 题`,
    rowActions: true,
    actions: [
      { label: '🏠 回首页', cls: 'soft', onClick: () => { closeModal(); goHome(); } },
      { label: '🔄 再挑战', cls: 'pink', onClick: () => { closeModal(); startEndlessMode(); } },
    ],
  });
}

// ================================================================
// 12. Viewport Adaptation & Bootstrap
// ================================================================
function setupViewportAdaptation() {
  let baseHeight = window.innerHeight;
  const updateHeight = () => {
    const vv = window.visualViewport;
    const h = vv ? vv.height : window.innerHeight;
    if (h > baseHeight) baseHeight = h;
    document.documentElement.style.setProperty('--app-h', `${Math.round(h)}px`);
    const kbOpen = vv ? h < baseHeight * 0.74 : false;
    document.body.classList.toggle('is-keyboard-open', kbOpen);
  };
  updateHeight();
  if (window.visualViewport) window.visualViewport.addEventListener('resize', updateHeight);
  window.addEventListener('resize', updateHeight);
  window.addEventListener('orientationchange', () => {
    baseHeight = window.innerHeight;
    setTimeout(updateHeight, 200);
  });
}

function setAuthMode(mode) {
  authMode = mode === 'register' ? 'register' : 'login';
  const isReg = authMode === 'register';
  authTabLogin.classList.toggle('is-active', !isReg);
  authTabLogin.setAttribute('aria-selected', String(!isReg));
  authTabRegister.classList.toggle('is-active', isReg);
  authTabRegister.setAttribute('aria-selected', String(isReg));
  authConfirmWrap.style.display = isReg ? 'flex' : 'none';
  authPasswordInput.autocomplete = isReg ? 'new-password' : 'current-password';
  authSubmitBtn.textContent = isReg ? '✨ 免费注册并进入乐园' : '🚀 立即登录';
  authHintLine.textContent = isReg
    ? '用户名支持 3–24 位字母/数字，免短信验证'
    : '免短信验证 · 注册后即可为多个孩子建档';
  loginStatus.textContent = '';
}

function init() {
  if (backend.supportsGoogleAuth && ensureLocalhostOrigin()) return;
  setupViewportAdaptation();

  const standaloneUrl = getStandaloneUrl().toString();
  openInBrowserLink.href = standaloneUrl;
  if (backend.supportsGoogleAuth && isEmbeddedPreview()) {
    openInBrowserLink.style.display = 'inline-flex';
  }

  // Configure Login View based on active backend
  if (backend.supportsPasswordAuth) {
    passwordAuthCard.style.display = 'flex';
    loginFeaturesBox.style.display = 'none';
    setAuthMode('login');
    if (!backend.isConfigured) {
      loginStatus.textContent = '⚠️ 请先在 memfire-config.json 填入 MemFire 应用 URL 与 anonKey';
    }
  } else {
    passwordAuthCard.style.display = 'none';
    loginFeaturesBox.style.display = 'grid';
  }
  googleSignInBtn.style.display = backend.supportsGoogleAuth ? 'inline-flex' : 'none';

  authTabLogin.addEventListener('click', () => setAuthMode('login'));
  authTabRegister.addEventListener('click', () => setAuthMode('register'));

  togglePwdEyeBtn.addEventListener('click', () => {
    const show = authPasswordInput.type === 'password';
    authPasswordInput.type = show ? 'text' : 'password';
    authConfirmInput.type = show ? 'text' : 'password';
    togglePwdEyeBtn.textContent = show ? '🙈' : '👁️';
  });

  passwordAuthForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    unlockAudio();
    const username = authUsernameInput.value.trim();
    const password = authPasswordInput.value;
    const confirmPwd = authConfirmInput.value;

    if (!username) {
      loginStatus.textContent = '请输入用户名或邮箱';
      authUsernameInput.focus();
      return;
    }
    if (!password || password.length < 6) {
      loginStatus.textContent = '密码至少需要 6 位噢';
      authPasswordInput.focus();
      return;
    }
    if (authMode === 'register' && password !== confirmPwd) {
      loginStatus.textContent = '两次输入的密码不一致，请再核对一下';
      authConfirmInput.focus();
      return;
    }

    authSubmitBtn.disabled = true;
    loginStatus.textContent = authMode === 'register' ? '正在创建专属家庭账号…' : '正在登录…';
    try {
      if (authMode === 'register') {
        await backend.signUpWithPassword(username, password);
      } else {
        await backend.signInWithPassword(username, password);
      }
      authPasswordInput.value = '';
      authConfirmInput.value = '';
      loginStatus.textContent = '';
    } catch (err) {
      loginStatus.textContent = err?.message || '操作失败，请稍后重试';
    } finally {
      authSubmitBtn.disabled = false;
    }
  });

  // Google Login button (when Google Auth backend is active)
  googleSignInBtn.addEventListener('click', async () => {
    unlockAudio();
    loginStatus.textContent = '正在打开 Google 登录窗口…';
    googleSignInBtn.disabled = true;
    try {
      await backend.signInWithGoogle();
      loginStatus.textContent = '';
    } catch (err) {
      const code = err?.code || '';
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request' ||
        code === 'auth/unauthorized-domain'
      ) {
        openInBrowserLink.style.display = 'inline-flex';
        loginStatus.textContent = '当前内置窗口拦截了弹窗，请点下方链接在浏览器中登录';
      } else {
        loginStatus.textContent = `登录未完成：${err?.message || '请稍后重试'}`;
      }
    } finally {
      googleSignInBtn.disabled = false;
    }
  });

  // Auth observer (strictly gates all database reads/writes!)
  backend.onAuthChange((user) => {
    currentUser = user;
    if (user) {
      loginStatus.textContent = '';
      attachListeners(user);
    } else {
      detachListeners();
      profiles = [];
      wordbooks = [];
      allMistakes = [];
      activeProfileId = null;
      lastSyncedProfileId = null;
      selectedTags = ['unit1'];
      stopTimer();
      stopEndlessTimer();
      closeModal();
      switchView('login');
    }
  });

  // Sound toggles
  document.querySelectorAll('.sound-toggle-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = !getMuted();
      setMuted(next);
      document.querySelectorAll('.sound-toggle-btn').forEach((b) => {
        b.textContent = next ? '🔇' : '🔊';
        b.classList.toggle('is-muted', next);
      });
    });
  });

  // Home triggers
  profileSwitchBtn.addEventListener('click', openProfileSheet);
  openShopBtn.addEventListener('click', () => openShopSheet('pets'));
  openReportBtn.addEventListener('click', openReportSheet);
  mistakeEntryBtn.addEventListener('click', openMistakeSheet);
  openSettingsBtn.addEventListener('click', openSettingsSheet);
  openWordbookBtn.addEventListener('click', () => openWordbookStudio('list'));
  flashcardEntryBtn.addEventListener('click', startFlashcards);
  selectAllTagsBtn.addEventListener('click', () => {
    const all = getAllSelectableTags();
    selectedTags = selectedTags.length === all.length ? ['unit1'] : [...all];
    renderUnits();
    persistSelectedTags();
  });
  startGameBtn.addEventListener('click', () => startGame());
  endlessBtn.addEventListener('click', startEndlessMode);
  openLevelPickerBtn.addEventListener('click', openLevelPickerSheet);

  // Flashcard triggers
  fcBackBtn.addEventListener('click', goHome);
  fcPrevBtn.addEventListener('click', () => {
    if (fcIndex > 0) { fcIndex--; fcFlipped = false; renderFlashcard(); }
  });
  fcNextBtn.addEventListener('click', () => {
    if (fcIndex < fcWords.length - 1) { fcIndex++; fcFlipped = false; renderFlashcard(); }
    else startGame();
  });

  // Play triggers
  playMascotBtn.addEventListener('click', triggerMascotCheer);
  pauseBtn.addEventListener('click', () => {
    if (levelCompleted || !isPlaying) return;
    isPaused = true;
    clearPendingAsync();
    openModal({
      icon: '☕',
      title: '休息一下',
      desc: '计时已暂停，喝口水随时继续！',
      actions: [
        { label: '▶️ 继续游戏', cls: 'primary', onClick: () => { closeModal(); unlockAudio(); isPaused = false; } },
        { label: '🏠 回首页', cls: 'soft', onClick: () => { closeModal(); goHome(); } },
      ],
    });
  });
  restartLevelBtn.addEventListener('click', () => {
    if (isEndlessMode) return;
    isPaused = true;
    clearPendingAsync();
    openModal({
      icon: '🔄',
      title: '重玩这一关？',
      desc: '会重新抽取单词并重置倒计时噢',
      rowActions: true,
      actions: [
        { label: '继续玩', cls: 'soft', onClick: () => { closeModal(); isPaused = false; } },
        { label: '重玩', cls: 'primary', onClick: () => { closeModal(); restartCurrentLevel(); } },
      ],
    });
  });
  exitGameBtn.addEventListener('click', () => {
    isPaused = true;
    clearPendingAsync();
    openModal({
      icon: '🏠',
      title: '回首页换单元？',
      desc: '所有星星、打卡与错题都已自动保存到云端！',
      rowActions: true,
      actions: [
        { label: '继续玩', cls: 'soft', onClick: () => { closeModal(); isPaused = false; } },
        { label: '回首页', cls: 'pink', onClick: () => { closeModal(); goHome(); } },
      ],
    });
  });

  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop && modalBackdrop.classList.contains('is-sheet')) {
      closeModal();
    }
  });

  // Unlock audio on first gesture
  const gestureUnlock = () => unlockAudio();
  document.addEventListener('pointerdown', gestureUnlock, { passive: true, once: true });
  document.addEventListener('touchstart', gestureUnlock, { passive: true, once: true });
}

init();
