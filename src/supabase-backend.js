import { createClient } from '@supabase/supabase-js';
import memfireConfig from '../memfire-config.json';

const USERNAME_DOMAIN = 'monajoy.cn';

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || memfireConfig.url || '').trim().replace(/\/+$/, '');
const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY || memfireConfig.anonKey || '').trim();
const USE_EDGE_PROXY = import.meta.env.VITE_USE_PROXY === 'true';

export const isSupabaseConfigured = Boolean(
  SUPABASE_URL &&
  SUPABASE_ANON_KEY &&
  /^https?:\/\//i.test(SUPABASE_URL) &&
  !SUPABASE_URL.includes('YOUR_') &&
  !SUPABASE_ANON_KEY.includes('YOUR_')
);

const effectiveSupabaseUrl =
  USE_EDGE_PROXY && typeof window !== 'undefined' && /^https?:$/i.test(window.location.protocol)
    ? `${window.location.origin}/sb`
    : SUPABASE_URL;

export const supabase = isSupabaseConfigured
  ? createClient(effectiveSupabaseUrl, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;

function generateId(prefix = '') {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let out = '';
  const bytes = new Uint8Array(18);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
    for (const b of bytes) out += chars[b % chars.length];
  } else {
    for (let i = 0; i < 18; i++) out += chars[Math.floor(Math.random() * chars.length)];
  }
  return prefix ? `${prefix}${out}` : out;
}

export function normalizeIdentifierToEmail(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) {
    throw new Error('请输入用户名或邮箱');
  }
  if (trimmed.includes('@')) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      throw new Error('邮箱格式不正确，请检查后再试');
    }
    return trimmed.toLowerCase();
  }
  if (!/^[a-zA-Z0-9_-]{3,24}$/.test(trimmed)) {
    throw new Error('用户名需为 3–24 位英文字母、数字、下划线或短横线');
  }
  return `${trimmed.toLowerCase()}@${USERNAME_DOMAIN}`;
}

export function formatAccountLabel(user) {
  const email = user?.email || '';
  if (email.endsWith(`@${USERNAME_DOMAIN}`)) {
    return email.slice(0, -(`@${USERNAME_DOMAIN}`.length));
  }
  return email || '家庭账号';
}

function mapAuthError(err) {
  const msg = String(err?.message || err || '');
  const lower = msg.toLowerCase();
  if (lower.includes('invalid login credentials') || lower.includes('invalid_credentials')) {
    return new Error('用户名或密码不正确，请检查后重试');
  }
  if (lower.includes('user already registered') || lower.includes('already exists')) {
    return new Error('这个用户名已被注册，请换一个或直接去登录');
  }
  if (lower.includes('email not confirmed')) {
    return new Error('账号需要邮箱确认：请在 Supabase 控制台「Authentication → Providers → Email」关闭「Confirm email」');
  }
  if (lower.includes('password should be at least') || lower.includes('weak_password')) {
    return new Error('密码长度至少需要 6 位');
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return new Error('操作太频繁啦，请稍等几秒再试');
  }
  if (lower.includes('failed to fetch') || lower.includes('network')) {
    return new Error('网络连接失败，请稍后重试或检查云端配置');
  }
  return new Error(msg || '操作失败，请稍后重试');
}

function ensureClient() {
  if (!supabase) {
    throw new Error('尚未填入 MemFire Cloud 的服务地址（URL）与公开密钥（anonKey）');
  }
  return supabase;
}

function normalizeUser(rawUser) {
  if (!rawUser) return null;
  return {
    uid: rawUser.id,
    email: rawUser.email || '',
    displayName: formatAccountLabel(rawUser),
  };
}

// ---------- Row Mappers (snake_case <-> camelCase) ----------
function rowToProfile(r) {
  return {
    id: r.id,
    ownerId: r.owner_id,
    name: r.name,
    avatar: r.avatar || '🐰',
    ageStage: r.age_stage || 'lower',
    stars: Number(r.stars || 0),
    totalLearned: Number(r.total_learned || 0),
    endlessBest: Number(r.endless_best || 0),
    bestStreak: Number(r.best_streak || 0),
    speechRate: Number(r.speech_rate || 0.95),
    untimedMode: Boolean(r.untimed_mode),
    activePet: r.active_pet || 'bunny',
    unlockedPets: Array.isArray(r.unlocked_pets) ? r.unlocked_pets : ['bunny'],
    activeTheme: r.active_theme || 'pink',
    unlockedThemes: Array.isArray(r.unlocked_themes) ? r.unlocked_themes : ['pink'],
    checkInDates: Array.isArray(r.check_in_dates) ? r.check_in_dates : [],
    medals: Array.isArray(r.medals) ? r.medals : [],
    selectedTags: Array.isArray(r.selected_tags) && r.selected_tags.length ? r.selected_tags : ['unit1'],
    currentLevel: Number(r.current_level || 0),
    lastMode: r.last_mode || 'campaign',
    createdAt: r.created_at || new Date().toISOString(),
    updatedAt: r.updated_at || new Date().toISOString(),
  };
}

function profilePatchToRow(patch) {
  const row = {};
  if ('ownerId' in patch) row.owner_id = patch.ownerId;
  if ('name' in patch) row.name = patch.name;
  if ('avatar' in patch) row.avatar = patch.avatar;
  if ('ageStage' in patch) row.age_stage = patch.ageStage;
  if ('stars' in patch) row.stars = patch.stars;
  if ('totalLearned' in patch) row.total_learned = patch.totalLearned;
  if ('endlessBest' in patch) row.endless_best = patch.endlessBest;
  if ('bestStreak' in patch) row.best_streak = patch.bestStreak;
  if ('speechRate' in patch) row.speech_rate = patch.speechRate;
  if ('untimedMode' in patch) row.untimed_mode = patch.untimedMode;
  if ('activePet' in patch) row.active_pet = patch.activePet;
  if ('unlockedPets' in patch) row.unlocked_pets = patch.unlockedPets;
  if ('activeTheme' in patch) row.active_theme = patch.activeTheme;
  if ('unlockedThemes' in patch) row.unlocked_themes = patch.unlockedThemes;
  if ('checkInDates' in patch) row.check_in_dates = patch.checkInDates;
  if ('medals' in patch) row.medals = patch.medals;
  if ('selectedTags' in patch) row.selected_tags = patch.selectedTags;
  if ('currentLevel' in patch) row.current_level = patch.currentLevel;
  if ('lastMode' in patch) row.last_mode = patch.lastMode;
  if ('createdAt' in patch) row.created_at = patch.createdAt;
  if ('updatedAt' in patch) row.updated_at = patch.updatedAt;
  return row;
}

function rowToWordbook(r) {
  return {
    id: r.id,
    ownerId: r.owner_id,
    profileId: r.profile_id || 'shared',
    title: r.title,
    icon: r.icon || '📘',
    words: Array.isArray(r.words) ? r.words : [],
    createdAt: r.created_at || new Date().toISOString(),
    updatedAt: r.updated_at || new Date().toISOString(),
  };
}

function wordbookToRow(wb) {
  const row = {
    owner_id: wb.ownerId,
    profile_id: wb.profileId || 'shared',
    title: wb.title,
    icon: wb.icon || '📘',
    words: wb.words || [],
    updated_at: wb.updatedAt || new Date().toISOString(),
  };
  if (wb.id) row.id = wb.id;
  if (wb.createdAt) row.created_at = wb.createdAt;
  return row;
}

function rowToMistake(r) {
  return {
    id: r.id,
    ownerId: r.owner_id,
    profileId: r.profile_id,
    en: r.en,
    zh: r.zh,
    pos: r.pos || '',
    wrongCount: Number(r.wrong_count || 1),
    correctStreak: Number(r.correct_streak || 0),
    updatedAt: r.updated_at || new Date().toISOString(),
  };
}

function mistakeToRow(m) {
  const row = {};
  if ('id' in m) row.id = m.id;
  if ('ownerId' in m) row.owner_id = m.ownerId;
  if ('profileId' in m) row.profile_id = m.profileId;
  if ('en' in m) row.en = m.en;
  if ('zh' in m) row.zh = m.zh;
  if ('pos' in m) row.pos = m.pos;
  if ('wrongCount' in m) row.wrong_count = m.wrongCount;
  if ('correctStreak' in m) row.correct_streak = m.correctStreak;
  if ('updatedAt' in m) row.updated_at = m.updatedAt;
  return row;
}

// ---------- Auth + DB Adapter Implementation ----------
let cachedUser = null;

export const supabaseBackend = {
  kind: 'supabase',
  supportsPasswordAuth: true,
  supportsGoogleAuth: false,
  isConfigured: isSupabaseConfigured,

  getCurrentUser() {
    return cachedUser;
  },

  formatAccountLabel,
  generateId,

  onAuthChange(cb) {
    if (!supabase) {
      cachedUser = null;
      cb(null);
      return () => {};
    }
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      cachedUser = normalizeUser(data?.session?.user || null);
      cb(cachedUser);
    }).catch(() => {
      if (!active) return;
      cachedUser = null;
      cb(null);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      cachedUser = normalizeUser(session?.user || null);
      cb(cachedUser);
    });

    return () => {
      active = false;
      sub?.subscription?.unsubscribe();
    };
  },

  async signUpWithPassword(identifier, password) {
    const client = ensureClient();
    const email = normalizeIdentifierToEmail(identifier);
    if (!password || String(password).length < 6) {
      throw new Error('密码长度至少需要 6 位');
    }
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: { data: { username: String(identifier).trim() } },
    });
    if (error) throw mapAuthError(error);
    if (data?.session?.user) {
      cachedUser = normalizeUser(data.session.user);
      return cachedUser;
    }
    // If project auto-confirms or session wasn't immediately attached, try signing in once
    const { data: loginData, error: loginErr } = await client.auth.signInWithPassword({ email, password });
    if (loginErr) throw mapAuthError(loginErr);
    cachedUser = normalizeUser(loginData?.user || null);
    return cachedUser;
  },

  async signInWithPassword(identifier, password) {
    const client = ensureClient();
    const email = normalizeIdentifierToEmail(identifier);
    if (!password) throw new Error('请输入密码');
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw mapAuthError(error);
    cachedUser = normalizeUser(data?.user || null);
    return cachedUser;
  },

  async signInWithGoogle() {
    throw new Error('当前国内版采用用户名与密码登录');
  },

  async signOut() {
    cachedUser = null;
    if (!supabase) return;
    await supabase.auth.signOut();
  },

  subscribeUserData(user, { onProfiles, onWordbooks, onMistakes, onError }) {
    const client = ensureClient();
    let cancelled = false;

    const refreshProfiles = async () => {
      const { data, error } = await client
        .from('profiles')
        .select('*')
        .eq('owner_id', user.uid)
        .order('created_at', { ascending: true });
      if (cancelled) return;
      if (error) { onError?.('profiles', error); return; }
      onProfiles((data || []).map(rowToProfile));
    };

    const refreshWordbooks = async () => {
      const { data, error } = await client
        .from('wordbooks')
        .select('*')
        .eq('owner_id', user.uid)
        .order('updated_at', { ascending: false });
      if (cancelled) return;
      if (error) { onError?.('wordbooks', error); return; }
      onWordbooks((data || []).map(rowToWordbook));
    };

    const refreshMistakes = async () => {
      const { data, error } = await client
        .from('mistakes')
        .select('*')
        .eq('owner_id', user.uid)
        .order('wrong_count', { ascending: false });
      if (cancelled) return;
      if (error) { onError?.('mistakes', error); return; }
      onMistakes((data || []).map(rowToMistake));
    };

    // Store refresh hooks for immediate post-write UI refresh
    this._refreshers = { refreshProfiles, refreshWordbooks, refreshMistakes };

    Promise.all([refreshProfiles(), refreshWordbooks(), refreshMistakes()]).catch((err) => {
      onError?.('sync', err);
    });

    // Optional Realtime subscription (skip when using HTTP edge proxy; REST refresh keeps UI instant)
    let channel = null;
    if (!USE_EDGE_PROXY) {
      try {
        channel = client
          .channel(`monajoy-${user.uid}`)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles', filter: `owner_id=eq.${user.uid}` }, () => refreshProfiles())
          .on('postgres_changes', { event: '*', schema: 'public', table: 'wordbooks', filter: `owner_id=eq.${user.uid}` }, () => refreshWordbooks())
          .on('postgres_changes', { event: '*', schema: 'public', table: 'mistakes', filter: `owner_id=eq.${user.uid}` }, () => refreshMistakes())
          .subscribe();
      } catch {}
    }

    return () => {
      cancelled = true;
      this._refreshers = null;
      if (channel) {
        try { client.removeChannel(channel); } catch {}
      }
    };
  },

  async createProfile(id, payload) {
    const client = ensureClient();
    const row = { id, ...profilePatchToRow(payload) };
    const { error } = await client.from('profiles').insert(row);
    if (error) throw error;
    this._refreshers?.refreshProfiles();
  },

  async updateProfile(id, updates) {
    const client = ensureClient();
    const row = profilePatchToRow(updates);
    const { error } = await client.from('profiles').update(row).eq('id', id);
    if (error) throw error;
  },

  async deleteProfile(id) {
    const client = ensureClient();
    const { error } = await client.from('profiles').delete().eq('id', id);
    if (error) throw error;
    this._refreshers?.refreshProfiles();
    this._refreshers?.refreshMistakes();
  },

  async createWordbook(payload) {
    const client = ensureClient();
    const id = generateId('wb_');
    const row = wordbookToRow({ id, ...payload });
    const { error } = await client.from('wordbooks').insert(row);
    if (error) throw error;
    this._refreshers?.refreshWordbooks();
    return id;
  },

  async updateWordbook(id, payload) {
    const client = ensureClient();
    const row = wordbookToRow(payload);
    delete row.created_at;
    const { error } = await client.from('wordbooks').update(row).eq('id', id);
    if (error) throw error;
    this._refreshers?.refreshWordbooks();
  },

  async deleteWordbook(id) {
    const client = ensureClient();
    const { error } = await client.from('wordbooks').delete().eq('id', id);
    if (error) throw error;
    this._refreshers?.refreshWordbooks();
  },

  async upsertMistake(id, payload) {
    const client = ensureClient();
    const row = mistakeToRow({ id, ...payload });
    const { error } = await client.from('mistakes').upsert(row, { onConflict: 'id' });
    if (error) throw error;
    this._refreshers?.refreshMistakes();
  },

  async updateMistake(id, updates) {
    const client = ensureClient();
    const row = mistakeToRow(updates);
    const { error } = await client.from('mistakes').update(row).eq('id', id);
    if (error) throw error;
    this._refreshers?.refreshMistakes();
  },

  async deleteMistake(id) {
    const client = ensureClient();
    const { error } = await client.from('mistakes').delete().eq('id', id);
    if (error) throw error;
    this._refreshers?.refreshMistakes();
  },
};
