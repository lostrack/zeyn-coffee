// ============================================================
// ZEYN COFFEE — Live Realtime App Engine (Universal Mobile + Cloud)
// ============================================================
(function () {
  function cloneData(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function safeGet(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function safeSet(key, val) {
    try { localStorage.setItem(key, val); } catch {}
  }

  function safeRemove(key) {
    try { localStorage.removeItem(key); } catch {}
  }

  function spring(el, keyframes, opts = {}) {
    if (!el || typeof el.animate !== 'function') return;
    try {
      const kf = {};
      if (keyframes.opacity) kf.opacity = keyframes.opacity;
      const len = Math.max(
        (keyframes.x || []).length,
        (keyframes.y || []).length,
        (keyframes.scale || []).length,
        (keyframes.rotate || []).length
      );
      if (len > 0) {
        kf.transform = [];
        for (let i = 0; i < len; i++) {
          const parts = [];
          if (keyframes.x) parts.push(`translateX(${keyframes.x[Math.min(i, keyframes.x.length - 1)]}px)`);
          if (keyframes.y) parts.push(`translateY(${keyframes.y[Math.min(i, keyframes.y.length - 1)]}px)`);
          if (keyframes.scale) parts.push(`scale(${keyframes.scale[Math.min(i, keyframes.scale.length - 1)]})`);
          if (keyframes.rotate) parts.push(`rotate(${keyframes.rotate[Math.min(i, keyframes.rotate.length - 1)]}deg)`);
          kf.transform.push(parts.join(' '));
        }
      }
      el.animate(kf, {
        duration: Math.round((opts.duration || 0.3) * 1000),
        easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        fill: 'none'
      });
    } catch {}
  }

// ============================================================
// CONSTANTS & SEED DATA (All 26 Zeyn Coffee Tasks)
// ============================================================
const LS_DATA_KEY = 'zeyn_coffee_data_v1';
const LS_CLOUD_KEY = 'zeyn_coffee_cloud_v1';
const LS_SESSION_KEY = 'zeyn_coffee_session_v1';
const LS_THEME_KEY = 'zeyn_coffee_theme_v1';

const CATEGORIES = {
  coffee: { id: 'coffee', icon: '☕', name: 'Kahve, Çay & Tost Alanı' },
  kitchen: { id: 'kitchen', icon: '🍽️', name: 'Mutfak, Bar, Tezgah & Soğutucular' },
  garden: { id: 'garden', icon: '🌿', name: 'Bahçe, Masa & Ortak Alanlar' }
};

const FREQ_META = {
  daily: { label: 'Günlük', cls: 'daily' },
  weekly12: { label: 'Haftada 1–2', cls: 'weekly12' },
  weekly1: { label: 'Haftada 1', cls: 'weekly1' },
  bimonthly: { label: '2 Ayda 1', cls: 'bimonthly' },
  custom: { label: 'Ek Görev', cls: '' }
};

const AVATAR_COLORS = ['#A85D2F', '#2D6A4F', '#7C5A3C', '#4A5D6E', '#8F4F5A', '#5E6B3C'];

const DEFAULT_STAFF = [
  { id: 'u-admin', name: 'Zeyn Admin', role_title: 'Kafe Yöneticisi', is_admin: true, pin: '1234', avatar_color: '#A85D2F' },
  { id: 'u-selin', name: 'Selin', role_title: 'Baş Barista', is_admin: false, pin: '1111', avatar_color: '#2D6A4F' },
  { id: 'u-mert', name: 'Mert', role_title: 'Servis & Bar', is_admin: false, pin: '2222', avatar_color: '#7C5A3C' },
  { id: 'u-can', name: 'Can', role_title: 'Mutfak', is_admin: false, pin: '3333', avatar_color: '#4A5D6E' }
];

const DEFAULT_TASKS = [
  // ☕ Kahve, Çay & Tost Alanı
  { id: 't1', category: 'coffee', title: 'Espresso makine parçaları', description: 'Her gün yıkanacak.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
  { id: 't2', category: 'coffee', title: 'Espresso posa kutusu', description: 'Haftada 1–2 kez yıkanacak.', frequency: 'weekly12', urgent: false, created_by: 'Zeyn Admin' },
  { id: 't3', category: 'coffee', title: "Süt pitcher'ları", description: 'Yıkanacak ve altları silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
  { id: 't4', category: 'coffee', title: 'Çay ocağı', description: 'Her gün yıkanacak.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
  { id: 't5', category: 'coffee', title: 'Çay demlikleri', description: 'İçinde çay posası bırakılmayacak ve haftada 1 kez kaynar/temiz suyla yıkanacak.', frequency: 'weekly1', urgent: false, created_by: 'Zeyn Admin' },
  { id: 't6', category: 'coffee', title: 'Filtre kahve tepsileri', description: 'Filtre kahve altındaki tepsiler yıkanacak.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
  { id: 't7', category: 'coffee', title: 'Türk kahvesi cezveleri', description: 'Yıkanacak ve altları silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
  { id: 't8', category: 'coffee', title: 'Makine tozları', description: 'Kullanılan makinelerin (filtre kahve makinesi, küçük espresso makinesi, değirmen) tozları alınacak.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
  { id: 't9', category: 'coffee', title: 'Tost alanı', description: 'Temizlenecek, ekmek kırıntısı bırakılmayacak; tosta kullanılan aletler her kullanımda temizlenecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },

  // 🍽️ Mutfak, Bar, Tezgah & Soğutucular
  { id: 't10', category: 'kitchen', title: 'Bar (iç ve dış)', description: 'Her gün süpürülüp silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
  { id: 't11', category: 'kitchen', title: 'Tezgahlar', description: 'Tüm tezgahlar silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
  { id: 't12', category: 'kitchen', title: 'Tatlı dolabı', description: 'Üstü silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
  { id: 't13', category: 'kitchen', title: 'Mini buzdolapları', description: 'İç ve dış yüzeyleri silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
  { id: 't14', category: 'kitchen', title: 'Bulaşık makinesi', description: 'Suyu her gün yenilenecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
  { id: 't15', category: 'kitchen', title: 'Mutfak lavabosu', description: 'İçi haftada 1–2 kez domestoslanacak.', frequency: 'weekly12', urgent: false, created_by: 'Zeyn Admin' },
  { id: 't16', category: 'kitchen', title: 'Sunum tepsileri', description: 'Silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
  { id: 't17', category: 'kitchen', title: '"Monin" yazılı mop ve çevresi', description: 'Servis bırakılan mop ve çevresi silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
  { id: 't18', category: 'kitchen', title: 'Fare zehri uygulaması', description: '2 ayda bir atılacak ve kontrol edilecek.', frequency: 'bimonthly', urgent: true, created_by: 'Zeyn Admin' },

  // 🌿 Bahçe, Masa & Ortak Alanlar
  { id: 't19', category: 'garden', title: 'Bahçe', description: 'Her gün silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
  { id: 't20', category: 'garden', title: 'Bahçe çöp kovaları', description: 'Her gün silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
  { id: 't21', category: 'garden', title: 'Bahçedeki bar masaları', description: 'Her gün silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
  { id: 't22', category: 'garden', title: 'Bahçedeki iç cam pervazları', description: 'Her gün silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
  { id: 't23', category: 'garden', title: 'Masa üstlerindeki QR standlar', description: 'Her gün silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
  { id: 't24', category: 'garden', title: 'Merdivenler', description: 'Her gün süpürülüp silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
  { id: 't25', category: 'garden', title: 'Köşe taraftaki branda', description: 'İçi su ile doluysa boşaltılacak.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
  { id: 't26', category: 'garden', title: 'Örümcek ağları kontrolü', description: 'Örümcek ağları günlük kontrol edilip temizlenecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' }
];

const DEFAULT_MESSAGES = [
  { id: 'm1', sender_name: 'Zeyn Admin', sender_role: 'Kafe Yöneticisi', content: 'Zeyn Coffee canlı takip sistemine hoş geldiniz ☕ Görevleri tamamladıkça buradan anlık takip edebiliriz.', created_at: new Date(Date.now() - 3600000).toISOString() },
  { id: 'm2', sender_name: 'Selin', sender_role: 'Baş Barista', content: 'Günaydın! Espresso barını açtım, rutinlere başlıyorum 🙌', created_at: new Date(Date.now() - 1800000).toISOString() }
];

// ============================================================
// DATE & PERIOD HELPERS (Auto-resets daily/weekly/bi-monthly!)
// ============================================================
function getPeriodKey(freq, date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  if (freq === 'daily' || freq === 'custom') return `${y}-${m}-${d}`;
  if (freq === 'weekly1' || freq === 'weekly12') {
    const tmp = new Date(Date.UTC(y, date.getMonth(), date.getDate()));
    const dayNum = tmp.getUTCDay() || 7;
    tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil((((tmp - yearStart) / 86400000) + 1) / 7);
    return `${tmp.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
  }
  if (freq === 'bimonthly') {
    const bi = Math.floor(date.getMonth() / 2) + 1;
    return `${y}-B${bi}`;
  }
  return `${y}-${m}-${d}`;
}

function fmtTime(iso) {
  try {
    return new Date(iso).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

function initials(name) {
  return String(name || '?').trim().split(/\s+/).map(p => p[0]).join('').slice(0, 2).toUpperCase();
}

function playTone(type = 'check') {
  if (!appState.notificationsEnabled) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    if (type === 'check') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.09);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
      osc.start();
      osc.stop(ctx.currentTime + 0.17);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime);
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.07, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
      osc.start();
      osc.stop(ctx.currentTime + 0.23);
    }
  } catch {}
}

// ============================================================
// DATA STORE (Supports BOTH Supabase Realtime & Local Live Sync)
// ============================================================
let bc = null;
try {
  bc = 'BroadcastChannel' in window ? new BroadcastChannel('zeyn_coffee_live') : null;
} catch {}
let supabase = null;
let realtimeChannel = null;

const appState = {
  mode: 'local', // 'local' | 'cloud'
  staff: [],
  tasks: [],
  completions: [], // { id, task_id, period_key, completed_by, completed_at }
  messages: [],
  currentUser: null,
  activeView: 'tasks',
  filter: 'all',
  search: '',
  unreadChat: 0,
  notificationsEnabled: true,
  calYear: new Date().getFullYear(),
  calMonth: new Date().getMonth(),
  selectedDate: new Date(),
  selectedLoginStaffId: null,
  enteredPin: ''
};

function getCloudCredentials() {
  try {
    const saved = JSON.parse(localStorage.getItem(LS_CLOUD_KEY) || 'null');
    if (saved?.url && saved?.key) return saved;
  } catch {}
  if (window.ZEYN_CONFIG?.SUPABASE_URL && window.ZEYN_CONFIG?.SUPABASE_ANON_KEY) {
    return { url: window.ZEYN_CONFIG.SUPABASE_URL, key: window.ZEYN_CONFIG.SUPABASE_ANON_KEY };
  }
  return null;
}

function loadLocalData() {
  try {
    const raw = safeGet(LS_DATA_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      appState.staff = parsed.staff?.length ? parsed.staff : cloneData(DEFAULT_STAFF);
      appState.tasks = parsed.tasks || cloneData(DEFAULT_TASKS);
      appState.completions = parsed.completions || [];
      appState.messages = parsed.messages || cloneData(DEFAULT_MESSAGES);
      return;
    }
  } catch {}
  appState.staff = cloneData(DEFAULT_STAFF);
  appState.tasks = cloneData(DEFAULT_TASKS);
  appState.completions = [];
  appState.messages = cloneData(DEFAULT_MESSAGES);
  persistLocalData(false);
}

function persistLocalData(broadcast = true) {
  try {
    localStorage.setItem(LS_DATA_KEY, JSON.stringify({
      staff: appState.staff,
      tasks: appState.tasks,
      completions: appState.completions,
      messages: appState.messages
    }));
  } catch {}
  if (broadcast && bc) {
    bc.postMessage({ type: 'sync' });
  }
}

async function initBackend() {
  const creds = getCloudCredentials();
  if (creds && window.supabase && typeof window.supabase.createClient === 'function') {
    try {
      supabase = window.supabase.createClient(creds.url, creds.key);
      await Promise.race([
        fetchCloudData(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 7000))
      ]);
      subscribeCloudRealtime();
      appState.mode = 'cloud';
      updateSyncBadge();
      return;
    } catch (err) {
      console.error('Supabase connection failed, falling back to local mode:', err);
      showToast('Bulut bağlantısı kurulamadı', 'Yerel canlı modda devam ediliyor.', 'danger');
    }
  }
  appState.mode = 'local';
  loadLocalData();
  updateSyncBadge();
}

async function fetchCloudData() {
  const [staffRes, tasksRes, compRes, msgRes] = await Promise.all([
    supabase.from('zeyn_staff').select('*').order('created_at', { ascending: true }),
    supabase.from('zeyn_tasks').select('*').order('created_at', { ascending: true }),
    supabase.from('zeyn_completions').select('*'),
    supabase.from('zeyn_messages').select('*').order('created_at', { ascending: true }).limit(120)
  ]);
  if (staffRes.error) throw staffRes.error;
  appState.staff = staffRes.data || [];
  appState.tasks = tasksRes.data || [];
  appState.completions = compRes.data || [];
  appState.messages = msgRes.data || [];
}

function subscribeCloudRealtime() {
  if (!supabase) return;
  if (realtimeChannel) supabase.removeChannel(realtimeChannel);
  realtimeChannel = supabase
    .channel('zeyn-coffee-realtime')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'zeyn_tasks' }, async () => {
      const { data } = await supabase.from('zeyn_tasks').select('*').order('created_at', { ascending: true });
      if (data) { appState.tasks = data; renderAll(); }
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'zeyn_completions' }, async (payload) => {
      const { data } = await supabase.from('zeyn_completions').select('*');
      if (data) { appState.completions = data; renderAll(); }
      if (payload.eventType === 'INSERT' && payload.new?.completed_by !== appState.currentUser?.name) {
        const t = appState.tasks.find(x => x.id === payload.new.task_id);
        if (t) {
          playTone('check');
          showToast(`✅ ${payload.new.completed_by}`, `"${t.title}" tamamlandı`, 'success');
        }
      }
    })
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'zeyn_messages' }, (payload) => {
      const msg = payload.new;
      if (!appState.messages.some(m => m.id === msg.id)) {
        appState.messages.push(msg);
        if (msg.sender_name !== appState.currentUser?.name) {
          if (appState.activeView !== 'chat') appState.unreadChat++;
          playTone('msg');
          showToast(`💬 ${msg.sender_name}`, msg.content);
          sendBrowserNotification(`Zeyn Coffee • ${msg.sender_name}`, msg.content);
        }
        renderChat();
      }
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'zeyn_staff' }, async () => {
      const { data } = await supabase.from('zeyn_staff').select('*').order('created_at', { ascending: true });
      if (data) { appState.staff = data; renderTeam(); renderLoginStaff(); }
    })
    .subscribe();
}

if (bc) {
  bc.onmessage = (e) => {
    if (appState.mode !== 'local') return;
    if (e.data?.type === 'sync') {
      const prevMsgCount = appState.messages.length;
      loadLocalData();
      if (appState.messages.length > prevMsgCount) {
        const last = appState.messages[appState.messages.length - 1];
        if (last && last.sender_name !== appState.currentUser?.name) {
          if (appState.activeView !== 'chat') appState.unreadChat++;
          playTone('msg');
          showToast(`💬 ${last.sender_name}`, last.content);
          sendBrowserNotification(`Zeyn Coffee • ${last.sender_name}`, last.content);
        }
      }
      renderAll();
      renderLoginStaff();
    }
  };
}

// ============================================================
// NOTIFICATIONS & TOASTS
// ============================================================
function sendBrowserNotification(title, body) {
  if (!appState.notificationsEnabled) return;
  if ('Notification' in window && Notification.permission === 'granted') {
    try { new Notification(title, { body, icon: './icon.svg' }); } catch {}
  }
}

function showToast(title, body, variant = 'info', undoCallback = null) {
  const stack = document.getElementById('toast-stack');
  const el = document.createElement('div');
  el.className = `toast-item ${variant === 'success' ? 'success' : variant === 'danger' ? 'danger' : ''}`;
  el.innerHTML = `
    <div style="min-width:0;">
      <p style="font-size:0.8rem; font-weight:800;">${escapeHtml(title)}</p>
      <p style="font-size:0.75rem; color:var(--text-muted); margin-top:1px;">${escapeHtml(body)}</p>
    </div>
    <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
      ${undoCallback ? '<button type="button" class="btn-secondary toast-undo" style="padding:5px 9px; font-size:0.74rem;">Geri Al</button>' : ''}
      <button type="button" class="toast-close" style="font-size:0.8rem; color:var(--text-muted); padding:2px 4px;">✕</button>
    </div>
  `;
  stack.appendChild(el);
  spring(el, { opacity: [0, 1], y: [-12, 0], scale: [0.96, 1] }, { duration: 0.25 });

  const remove = () => el.remove();
  el.querySelector('.toast-close').onclick = remove;
  if (undoCallback) {
    el.querySelector('.toast-undo').onclick = () => {
      undoCallback();
      remove();
    };
  }
  setTimeout(remove, undoCallback ? 5200 : 3800);
}

function updateSyncBadge() {
  const pill = document.getElementById('sync-pill');
  const label = document.getElementById('sync-label');
  if (appState.mode === 'cloud') {
    pill.classList.remove('local');
    label.textContent = 'Bulut Canlı';
  } else {
    pill.classList.add('local');
    label.textContent = 'Yerel Canlı';
  }
}

// ============================================================
// THEME
// ============================================================
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(LS_THEME_KEY, theme);
  const icon = theme === 'dark' ? '☀️' : '🌙';
  document.getElementById('btn-theme').textContent = icon;
  document.getElementById('login-theme-btn').textContent = icon;
}

function toggleTheme() {
  const cur = document.documentElement.getAttribute('data-theme') || 'light';
  applyTheme(cur === 'dark' ? 'light' : 'dark');
}

// ============================================================
// LOGIN FLOW (Staff Picker + 4-Digit PIN)
// ============================================================
function renderLoginStaff() {
  const grid = document.getElementById('login-staff-grid');
  grid.innerHTML = appState.staff.map(u => `
    <button type="button" class="staff-pick ${appState.selectedLoginStaffId === u.id ? 'selected' : ''}" data-uid="${u.id}" data-uname="${escapeHtml(u.name)}">
      <div class="avatar-circle" style="background:${escapeHtml(u.avatar_color || '#A85D2F')};">${initials(u.name)}</div>
      <div class="staff-pick-info">
        <div class="staff-pick-name">${escapeHtml(u.name)}</div>
        <div class="staff-pick-role">
          ${u.is_admin ? '<span>👑</span>' : ''}
          <span>${escapeHtml(u.role_title)}</span>
        </div>
      </div>
    </button>
  `).join('');

  grid.querySelectorAll('.staff-pick').forEach(btn => {
    btn.onclick = () => {
      const user = appState.staff.find(u => u.id === btn.dataset.uid)
        || appState.staff.find(u => u.name === btn.dataset.uname);
      if (!user) { renderLoginStaff(); return; }
      appState.selectedLoginStaffId = user.id;
      appState.enteredPin = '';
      document.getElementById('pin-error').textContent = '';
      renderLoginStaff();
      const pinBox = document.getElementById('pin-box');
      pinBox.classList.remove('hidden');
      document.getElementById('pin-prompt').textContent = `${user.name} için 4 haneli PIN girin`;
      updatePinDots();
      spring(pinBox, { opacity: [0, 1], y: [8, 0] }, { duration: 0.25 });
    };
  });
}

function updatePinDots() {
  const dots = document.querySelectorAll('#pin-dots .pin-dot');
  dots.forEach((d, idx) => d.classList.toggle('filled', idx < appState.enteredPin.length));
}

function handlePinInput(digit) {
  if (!appState.selectedLoginStaffId || appState.enteredPin.length >= 4) return;
  appState.enteredPin += digit;
  updatePinDots();
  document.getElementById('pin-error').textContent = '';

  if (appState.enteredPin.length === 4) {
    const user = appState.staff.find(u => u.id === appState.selectedLoginStaffId);
    if (user && String(user.pin) === appState.enteredPin) {
      loginUser(user);
    } else {
      document.getElementById('pin-error').textContent = 'Hatalı PIN, tekrar deneyin.';
      spring(document.getElementById('pin-dots'), { x: [0, -8, 8, -6, 6, 0] }, { duration: 0.35 });
      setTimeout(() => {
        appState.enteredPin = '';
        updatePinDots();
      }, 360);
    }
  }
}

function loginUser(user) {
  appState.currentUser = user;
  try { localStorage.setItem(LS_SESSION_KEY, user.id); } catch {}
  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('app-shell').classList.remove('hidden');
  spring(document.getElementById('app-shell'), { opacity: [0, 1] }, { duration: 0.28 });
  renderAll();
}

function logoutUser() {
  appState.currentUser = null;
  appState.selectedLoginStaffId = null;
  appState.enteredPin = '';
  localStorage.removeItem(LS_SESSION_KEY);
  document.getElementById('pin-box').classList.add('hidden');
  document.getElementById('app-shell').classList.add('hidden');
  document.getElementById('login-screen').classList.remove('hidden');
  renderLoginStaff();
  spring(document.getElementById('login-card'), { opacity: [0, 1], scale: [0.97, 1] }, { duration: 0.26 });
}

// ============================================================
// TASK COMPLETION HELPERS
// ============================================================
function getCompletion(task, date = new Date()) {
  const key = getPeriodKey(task.frequency, date);
  return appState.completions.find(c => c.task_id === task.id && c.period_key === key) || null;
}

async function toggleTask(taskId, btnEl = null) {
  const task = appState.tasks.find(t => t.id === taskId);
  if (!task || !appState.currentUser) return;

  const period_key = getPeriodKey(task.frequency);
  const existing = appState.completions.find(c => c.task_id === taskId && c.period_key === period_key);

  if (existing) {
    appState.completions = appState.completions.filter(c => c !== existing);
    if (appState.mode === 'cloud') {
      await supabase.from('zeyn_completions').delete().eq('task_id', taskId).eq('period_key', period_key);
    } else {
      persistLocalData();
    }
  } else {
    const newComp = {
      id: 'c-' + Date.now(),
      task_id: taskId,
      period_key,
      completed_by: appState.currentUser.name,
      completed_at: new Date().toISOString()
    };
    appState.completions.push(newComp);
    playTone('check');
    if (btnEl) {
      spring(btnEl, { scale: [1, 1.28, 0.94, 1], rotate: [0, -6, 4, 0] }, { duration: 0.36 });
    }
    if (appState.mode === 'cloud') {
      await supabase.from('zeyn_completions').upsert({
        task_id: taskId,
        period_key,
        completed_by: appState.currentUser.name
      }, { onConflict: 'task_id,period_key' });
    } else {
      persistLocalData();
    }
  }
  renderHero();
  renderTasks();
  if (appState.activeView === 'calendar') renderCalendar();
}

async function addTask({ title, description, category, frequency, urgent }) {
  const taskObj = {
    id: crypto.randomUUID ? crypto.randomUUID() : 't-' + Date.now(),
    category,
    title: title.trim(),
    description: description.trim() || 'Ekip tarafından eklendi.',
    frequency,
    urgent: !!urgent,
    created_by: appState.currentUser.name,
    created_at: new Date().toISOString()
  };

  if (appState.mode === 'cloud') {
    const { data, error } = await supabase.from('zeyn_tasks').insert({
      category: taskObj.category,
      title: taskObj.title,
      description: taskObj.description,
      frequency: taskObj.frequency,
      urgent: taskObj.urgent,
      created_by: taskObj.created_by
    }).select().single();
    if (error) { showToast('Görev eklenemedi', error.message, 'danger'); return; }
    if (data && !appState.tasks.some(t => t.id === data.id)) appState.tasks.unshift(data);
  } else {
    appState.tasks.unshift(taskObj);
    persistLocalData();
  }

  if (urgent) {
    await sendChatMessage(`🚨 Acil Görev Eklendi: "${taskObj.title}" — ${taskObj.description}`);
  }
  showToast('Görev Eklendi ✨', taskObj.title, 'success');
  renderAll();
}

async function deleteTask(taskId) {
  const idx = appState.tasks.findIndex(t => t.id === taskId);
  if (idx === -1) return;
  const removed = appState.tasks[idx];
  const removedComps = appState.completions.filter(c => c.task_id === taskId);

  appState.tasks.splice(idx, 1);
  appState.completions = appState.completions.filter(c => c.task_id !== taskId);

  if (appState.mode === 'cloud') {
    await supabase.from('zeyn_tasks').delete().eq('id', taskId);
  } else {
    persistLocalData();
  }

  renderAll();
  showToast('Görev Silindi', `"${removed.title}" listeden kaldırıldı.`, 'danger', async () => {
    // Undo deletion
    if (appState.mode === 'cloud') {
      const { data } = await supabase.from('zeyn_tasks').insert({
        category: removed.category,
        title: removed.title,
        description: removed.description,
        frequency: removed.frequency,
        urgent: removed.urgent,
        created_by: removed.created_by
      }).select().single();
      if (data) appState.tasks.splice(idx, 0, data);
    } else {
      appState.tasks.splice(idx, 0, removed);
      appState.completions.push(...removedComps);
      persistLocalData();
    }
    renderAll();
  });
}

// ============================================================
// CHAT ENGINE
// ============================================================
async function sendChatMessage(text) {
  const clean = text.trim();
  if (!clean || !appState.currentUser) return;

  const msg = {
    id: crypto.randomUUID ? crypto.randomUUID() : 'm-' + Date.now(),
    sender_name: appState.currentUser.name,
    sender_role: appState.currentUser.role_title,
    content: clean,
    created_at: new Date().toISOString()
  };

  if (appState.mode === 'cloud') {
    const { data, error } = await supabase.from('zeyn_messages').insert({
      sender_name: msg.sender_name,
      sender_role: msg.sender_role,
      content: msg.content
    }).select().single();
    if (!error && data && !appState.messages.some(m => m.id === data.id)) {
      appState.messages.push(data);
    }
  } else {
    appState.messages.push(msg);
    persistLocalData();
  }
  renderChat();
}

// ============================================================
// ADMIN STAFF MANAGEMENT (Add / Delete / Reset PIN)
// ============================================================
async function addStaffMember({ name, role_title, pin, is_admin }) {
  if (!appState.currentUser?.is_admin) return;
  const color = AVATAR_COLORS[appState.staff.length % AVATAR_COLORS.length];
  const userObj = {
    id: crypto.randomUUID ? crypto.randomUUID() : 'u-' + Date.now(),
    name: name.trim(),
    role_title: role_title.trim() || 'Barista',
    pin: String(pin).trim(),
    is_admin: !!is_admin,
    avatar_color: color
  };

  if (appState.mode === 'cloud') {
    const { data, error } = await supabase.from('zeyn_staff').insert({
      name: userObj.name,
      role_title: userObj.role_title,
      pin: userObj.pin,
      is_admin: userObj.is_admin,
      avatar_color: userObj.avatar_color
    }).select().single();
    if (error) { showToast('Eklenemedi', error.message, 'danger'); return; }
    if (data && !appState.staff.some(s => s.id === data.id)) appState.staff.push(data);
  } else {
    appState.staff.push(userObj);
    persistLocalData();
  }
  showToast('Çalışan Eklendi 👤', `${userObj.name} (PIN: ${userObj.pin})`, 'success');
  renderTeam();
}

async function deleteStaffMember(uid) {
  if (!appState.currentUser?.is_admin) return;
  const target = appState.staff.find(u => u.id === uid);
  if (!target) return;
  if (target.id === appState.currentUser.id) {
    showToast('İşlem Engellendi', 'Aktif oturumdaki kendi hesabınızı silemezsiniz.', 'danger');
    return;
  }
  const adminCount = appState.staff.filter(u => u.is_admin).length;
  if (target.is_admin && adminCount <= 1) {
    showToast('İşlem Engellendi', 'Sistemde en az 1 Kafe Admini kalmalıdır.', 'danger');
    return;
  }

  const targetIndex = appState.staff.findIndex(u => u.id === uid);
  appState.staff = appState.staff.filter(u => u.id !== uid);
  if (appState.mode === 'cloud') {
    await supabase.from('zeyn_staff').delete().eq('id', uid);
  } else {
    persistLocalData();
  }
  renderTeam();
  showToast('Kullanıcı Silindi', `${target.name} ekipten çıkarıldı.`, 'danger', async () => {
    if (appState.mode === 'cloud') {
      const { data } = await supabase.from('zeyn_staff').insert({
        name: target.name,
        role_title: target.role_title,
        pin: target.pin,
        is_admin: target.is_admin,
        avatar_color: target.avatar_color
      }).select().single();
      if (data) appState.staff.splice(targetIndex, 0, data);
    } else {
      appState.staff.splice(targetIndex, 0, target);
      persistLocalData();
    }
    renderTeam();
  });
}

// ============================================================
// RENDERING
// ============================================================
function renderHero() {
  if (!appState.currentUser) return;
  const total = appState.tasks.length;
  const doneCount = appState.tasks.filter(t => !!getCompletion(t)).length;
  const left = Math.max(0, total - doneCount);
  const pct = total ? Math.round((doneCount / total) * 100) : 0;

  const circ = 163.36;
  document.getElementById('progress-ring-fg').style.strokeDashoffset = circ - (circ * pct) / 100;
  document.getElementById('hero-percent').textContent = `${pct}%`;

  const hr = new Date().getHours();
  const greet = hr < 12 ? 'Günaydın' : hr < 18 ? 'İyi vardiyalar' : 'İyi akşamlar';
  document.getElementById('hero-greeting').textContent = `${greet}, ${appState.currentUser.name} ☕`;
  document.getElementById('hero-sub').textContent = new Date().toLocaleDateString('tr-TR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  document.getElementById('header-user-line').textContent =
    `${appState.currentUser.name} • ${appState.currentUser.is_admin ? '👑 Kafe Admini' : appState.currentUser.role_title}`;

  document.getElementById('stat-done').textContent = `${doneCount} / ${total}`;
  document.getElementById('stat-left').textContent = left;

  const bmTask = appState.tasks.find(t => t.frequency === 'bimonthly');
  const bmDone = bmTask && !!getCompletion(bmTask);
  const bmEl = document.getElementById('stat-bimonthly');
  bmEl.textContent = bmDone ? 'Tamam ✅' : 'Bekliyor';
  bmEl.style.color = bmDone ? 'var(--sage)' : 'var(--danger)';
}

function renderTasks() {
  const container = document.getElementById('task-list-container');
  const q = appState.search.trim().toLowerCase();

  const filtered = appState.tasks.filter(t => {
    const isDone = !!getCompletion(t);
    if (appState.filter === 'pending' && isDone) return false;
    if (['coffee', 'kitchen', 'garden'].includes(appState.filter) && t.category !== appState.filter) return false;
    if (appState.filter === 'periodic' && !['weekly12', 'weekly1', 'bimonthly'].includes(t.frequency)) return false;
    if (q && !t.title.toLowerCase().includes(q) && !t.description.toLowerCase().includes(q)) return false;
    return true;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="panel-card" style="text-align:center; padding:36px 20px;">
        <p style="font-size:1.5rem; margin-bottom:6px;">☕</p>
        <p style="font-weight:800;">Bu görünümde bekleyen görev yok</p>
        <p style="font-size:0.8rem; color:var(--text-muted); margin-top:4px;">Filtreyi değiştirin veya yeni bir görev ekleyin.</p>
      </div>
    `;
    return;
  }

  const catKeys = ['coffee', 'kitchen', 'garden'];
  let html = '';

  for (const ck of catKeys) {
    // Keep pending tasks first for maximum operational efficiency!
    const items = filtered
      .filter(t => t.category === ck)
      .sort((a, b) => Number(!!getCompletion(a)) - Number(!!getCompletion(b)));

    if (!items.length) continue;
    const cat = CATEGORIES[ck];
    const doneCnt = items.filter(t => !!getCompletion(t)).length;
    const pct = Math.round((doneCnt / items.length) * 100);

    html += `
      <div class="cat-section">
        <div class="cat-header">
          <div class="cat-title-wrap">
            <span>${cat.icon}</span>
            <h3 class="cat-title">${cat.name}</h3>
          </div>
          <div class="cat-progress">
            <span class="tabular" style="font-size:0.76rem; font-weight:700; color:var(--text-muted);">${doneCnt}/${items.length}</span>
            <div class="cat-bar"><div class="cat-bar-fill" style="width:${pct}%"></div></div>
          </div>
        </div>
        <div>
          ${items.map(t => {
            const comp = getCompletion(t);
            const done = !!comp;
            const fm = FREQ_META[t.frequency] || FREQ_META.custom;
            return `
              <div class="task-row ${done ? 'done' : ''}" data-task-id="${t.id}">
                <button type="button" class="check-btn ${done ? 'checked' : ''}" data-toggle="${t.id}" aria-label="${escapeHtml(t.title)} tamamla">
                  <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>
                </button>
                <div class="task-body" data-toggle-body="${t.id}">
                  <div class="task-top">
                    <span class="task-title">${escapeHtml(t.title)}</span>
                    <span class="freq-badge ${fm.cls}">${fm.label}</span>
                    ${t.urgent ? '<span class="urgent-badge">Acil</span>' : ''}
                  </div>
                  <p class="task-desc">${escapeHtml(t.description)}</p>
                  ${done ? `<div class="task-meta">✓ ${escapeHtml(comp.completed_by)} • ${fmtTime(comp.completed_at)}</div>` : ''}
                </div>
                <div class="task-actions">
                  <button type="button" class="task-mini-btn" data-mention="${t.id}" title="Sohbette paylaş">💬</button>
                  <button type="button" class="task-mini-btn del" data-delete="${t.id}" title="Görevi sil">🗑️</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  container.innerHTML = html;

  container.querySelectorAll('[data-toggle]').forEach(btn => {
    btn.onclick = () => toggleTask(btn.dataset.toggle, btn);
  });
  container.querySelectorAll('[data-toggle-body]').forEach(body => {
    body.onclick = () => {
      const btn = container.querySelector(`[data-toggle="${body.dataset.toggleBody}"]`);
      toggleTask(body.dataset.toggleBody, btn);
    };
  });
  container.querySelectorAll('[data-delete]').forEach(btn => {
    btn.onclick = () => deleteTask(btn.dataset.delete);
  });
  container.querySelectorAll('[data-mention]').forEach(btn => {
    btn.onclick = () => {
      const t = appState.tasks.find(x => x.id === btn.dataset.mention);
      if (!t) return;
      const done = !!getCompletion(t);
      sendChatMessage(`📌 Görev notu: "${t.title}" (${done ? 'Tamamlandı ✅' : 'Yapılacak ⏳'})`);
      showToast('Sohbete Gönderildi 💬', t.title);
    };
  });
}

function renderChat() {
  const me = appState.currentUser?.name;
  const html = appState.messages.map(m => {
    const mine = m.sender_name === me;
    return `
      <div class="msg-wrap ${mine ? 'mine' : 'other'}">
        <div class="msg-head">
          <strong style="color:var(--text);">${escapeHtml(m.sender_name)}</strong>
          <span>${fmtTime(m.created_at)}</span>
        </div>
        <div class="msg-bubble">${escapeHtml(m.content)}</div>
      </div>
    `;
  }).join('');

  ['dock-chat-messages', 'full-chat-messages'].forEach(id => {
    const el = document.getElementById(id);
    el.innerHTML = html;
    el.scrollTop = el.scrollHeight;
  });

  ['nav-chat-badge', 'dock-chat-badge'].forEach(id => {
    const b = document.getElementById(id);
    if (appState.unreadChat > 0) {
      b.textContent = appState.unreadChat;
      b.classList.remove('hidden');
    } else {
      b.classList.add('hidden');
    }
  });
}

function getRoutineTasksForDate(date) {
  const dow = date.getDay(); // 0 Sun, 1 Mon, 4 Thu
  const dom = date.getDate();
  const month = date.getMonth();
  const todayStr = new Date().toDateString();

  return appState.tasks.filter(t => {
    if (t.frequency === 'daily') return true;
    if (t.frequency === 'weekly12') return dow === 1 || dow === 4;
    if (t.frequency === 'weekly1') return dow === 0;
    if (t.frequency === 'bimonthly') return dom === 15 && month % 2 === 1;
    if (t.frequency === 'custom') return date.toDateString() === todayStr;
    return false;
  });
}

function renderCalendar() {
  const months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  document.getElementById('cal-title').textContent = `${months[appState.calMonth]} ${appState.calYear}`;

  const first = new Date(appState.calYear, appState.calMonth, 1);
  const last = new Date(appState.calYear, appState.calMonth + 1, 0);
  const offset = (first.getDay() + 6) % 7;
  const todayStr = new Date().toDateString();
  const selStr = appState.selectedDate.toDateString();

  let html = '';
  for (let i = 0; i < offset; i++) html += `<div class="cal-cell empty"></div>`;

  for (let d = 1; d <= last.getDate(); d++) {
    const dt = new Date(appState.calYear, appState.calMonth, d);
    const list = getRoutineTasksForDate(dt);
    const hasW12 = list.some(t => t.frequency === 'weekly12');
    const hasW1 = list.some(t => t.frequency === 'weekly1');
    const hasBi = list.some(t => t.frequency === 'bimonthly');
    const isToday = dt.toDateString() === todayStr;
    const isSel = dt.toDateString() === selStr;

    html += `
      <button type="button" class="cal-cell ${isToday ? 'today' : ''} ${isSel ? 'selected' : ''}" data-day="${d}">
        <span class="tabular" style="font-size:0.82rem; font-weight:800;">${d}</span>
        <div class="cal-dots">
          <span class="cal-dot" style="background:var(--sage);"></span>
          ${hasW12 ? '<span class="cal-dot" style="background:var(--brand);"></span>' : ''}
          ${hasW1 ? '<span class="cal-dot" style="background:var(--amber);"></span>' : ''}
          ${hasBi ? '<span class="cal-dot" style="background:var(--danger);"></span>' : ''}
        </div>
      </button>
    `;
  }

  const daysEl = document.getElementById('cal-days');
  daysEl.innerHTML = html;
  daysEl.querySelectorAll('[data-day]').forEach(btn => {
    btn.onclick = () => {
      appState.selectedDate = new Date(appState.calYear, appState.calMonth, Number(btn.dataset.day));
      renderCalendar();
    };
  });

  // Render agenda
  const tasks = getRoutineTasksForDate(appState.selectedDate);
  const priority = { bimonthly: 0, weekly1: 1, weekly12: 2, custom: 3, daily: 4 };
  tasks.sort((a, b) => (priority[a.frequency] ?? 9) - (priority[b.frequency] ?? 9));

  document.getElementById('cal-agenda-title').textContent = appState.selectedDate.toLocaleDateString('tr-TR', {
    weekday: 'long', day: 'numeric', month: 'long'
  });
  document.getElementById('cal-agenda-sub').textContent = `${tasks.length} planlı rutin görev`;

  document.getElementById('cal-agenda-list').innerHTML = tasks.map(t => {
    const fm = FREQ_META[t.frequency] || FREQ_META.custom;
    const comp = getCompletion(t, appState.selectedDate);
    return `
      <div style="padding:10px 12px; border-radius:13px; background:var(--bg); border:1px solid var(--border); display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
        <div style="min-width:0;">
          <div style="font-size:0.84rem; font-weight:700;">${CATEGORIES[t.category]?.icon || ''} ${escapeHtml(t.title)} ${comp ? '✅' : ''}</div>
          <div style="font-size:0.75rem; color:var(--text-muted); margin-top:2px;">${escapeHtml(t.description)}</div>
        </div>
        <span class="freq-badge ${fm.cls}" style="flex-shrink:0;">${fm.label}</span>
      </div>
    `;
  }).join('');
}

function renderTeam() {
  const isAdmin = !!appState.currentUser?.is_admin;
  document.getElementById('team-subtitle').textContent = isAdmin
    ? 'Kafe Admini olarak yeni çalışan ekleyebilir veya silebilirsiniz.'
    : `${appState.staff.length} kayıtlı çalışan`;

  document.getElementById('btn-open-add-user').classList.toggle('hidden', !isAdmin);
  document.getElementById('admin-cloud-card').classList.toggle('hidden', !isAdmin);
  document.getElementById('admin-ops-card').classList.toggle('hidden', !isAdmin);
  document.getElementById('non-admin-notice').classList.toggle('hidden', isAdmin);

  if (isAdmin) {
    const creds = getCloudCredentials();
    document.getElementById('sb-url').value = creds?.url || '';
    document.getElementById('sb-key').value = creds?.key || '';
  }

  const listEl = document.getElementById('staff-list');
  listEl.innerHTML = appState.staff.map(u => `
    <div class="user-row">
      <div style="display:flex; align-items:center; gap:11px; min-width:0;">
        <div class="avatar-circle" style="background:${escapeHtml(u.avatar_color || '#A85D2F')};">${initials(u.name)}</div>
        <div style="min-width:0;">
          <div style="font-size:0.88rem; font-weight:800; display:flex; align-items:center; gap:6px;">
            <span>${escapeHtml(u.name)}</span>
            ${u.is_admin ? '<span class="freq-badge weekly12">👑 Admin</span>' : ''}
          </div>
          <div style="font-size:0.76rem; color:var(--text-muted);">
            ${escapeHtml(u.role_title)}${isAdmin ? ` • PIN: <strong class="tabular">${escapeHtml(u.pin)}</strong>` : ''}
          </div>
        </div>
      </div>
      ${isAdmin && u.id !== appState.currentUser.id ? `
        <button type="button" class="btn-danger-soft" data-del-user="${u.id}">Sil</button>
      ` : ''}
    </div>
  `).join('');

  listEl.querySelectorAll('[data-del-user]').forEach(btn => {
    btn.onclick = () => deleteStaffMember(btn.dataset.delUser);
  });
}

function setActiveView(view) {
  appState.activeView = view;
  const hero = document.getElementById('hero-card');
  if (hero) hero.classList.toggle('hidden', view !== 'tasks');

  ['tasks', 'calendar', 'chat', 'team'].forEach(v => {
    const el = document.getElementById('view-' + v);
    el.classList.toggle('hidden', v !== view);
    if (v === view) spring(el, { opacity: [0, 1], y: [8, 0] }, { duration: 0.24 });
  });

  document.querySelectorAll('[data-nav]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.nav === view);
  });

  if (view === 'chat') {
    appState.unreadChat = 0;
    renderChat();
  }
  if (view === 'calendar') renderCalendar();
  if (view === 'team') renderTeam();
}

function renderAll() {
  if (!appState.currentUser) return;
  renderHero();
  renderTasks();
  renderChat();
  renderTeam();
  if (appState.activeView === 'calendar') renderCalendar();
}

// ============================================================
// MODALS & EVENT WIRING
// ============================================================
function openModal(id) {
  const m = document.getElementById(id);
  m.classList.remove('hidden');
  spring(m.querySelector('.modal-sheet'), { opacity: [0, 1], y: [24, 0], scale: [0.97, 1] }, { duration: 0.26 });
}

function closeModal(id) {
  document.getElementById(id).classList.add('hidden');
}

function wireEvents() {
  // Theme toggles
  document.getElementById('btn-theme').onclick = toggleTheme;
  document.getElementById('login-theme-btn').onclick = toggleTheme;

  // PIN keypad
  document.querySelectorAll('#pin-pad [data-digit]').forEach(btn => {
    btn.onclick = () => handlePinInput(btn.dataset.digit);
  });
  document.getElementById('pin-clear').onclick = () => { appState.enteredPin = ''; updatePinDots(); };
  document.getElementById('pin-back').onclick = () => { appState.enteredPin = appState.enteredPin.slice(0, -1); updatePinDots(); };
  document.addEventListener('keydown', (e) => {
    if (!appState.currentUser && appState.selectedLoginStaffId) {
      if (/^[0-9]$/.test(e.key)) handlePinInput(e.key);
      if (e.key === 'Backspace') { appState.enteredPin = appState.enteredPin.slice(0, -1); updatePinDots(); }
    }
  });

  // Navigation
  document.querySelectorAll('[data-nav]').forEach(btn => {
    btn.onclick = () => setActiveView(btn.dataset.nav);
  });

  // Logout
  document.getElementById('btn-logout').onclick = logoutUser;

  // Notifications
  document.getElementById('btn-notif').onclick = async () => {
    appState.notificationsEnabled = !appState.notificationsEnabled;
    document.getElementById('notif-icon').textContent = appState.notificationsEnabled ? '🔔' : '🔕';
    if (appState.notificationsEnabled && 'Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
    showToast(
      appState.notificationsEnabled ? 'Bildirimler Açık 🔔' : 'Bildirimler Sessiz 🔕',
      appState.notificationsEnabled ? 'Canlı mesaj ve görev uyarıları aktif.' : 'Bildirim sesi ve uyarılar kapatıldı.'
    );
  };

  document.getElementById('btn-enable-push').onclick = async () => {
    if (!('Notification' in window)) {
      showToast('Bilgi', 'Bu tarayıcı masaüstü bildirimini desteklemiyor.');
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      sendBrowserNotification('Zeyn Coffee ☕', 'Canlı ekip bildirimleri başarıyla açıldı!');
      showToast('Bildirimler Aktif 🔔', 'Artık yeni mesajlar telefon/ekran bildirimi olarak düşecek.', 'success');
    } else {
      showToast('İzin Verilmedi', 'Tarayıcı ayarlarından bildirim izni verebilirsiniz.', 'danger');
    }
  };

  // Filters & Search
  document.getElementById('task-search').oninput = (e) => {
    appState.search = e.target.value;
    renderTasks();
  };
  document.querySelectorAll('#filter-pills .filter-pill').forEach(pill => {
    pill.onclick = () => {
      appState.filter = pill.dataset.filter;
      document.querySelectorAll('#filter-pills .filter-pill').forEach(p => p.classList.toggle('active', p === pill));
      renderTasks();
    };
  });

  // Modals
  document.getElementById('btn-add-task').onclick = () => { openModal('modal-task'); document.getElementById('task-title-in').focus(); };
  document.getElementById('btn-open-add-user').onclick = () => { openModal('modal-user'); document.getElementById('user-name-in').focus(); };

  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.onclick = () => closeModal(btn.dataset.closeModal);
  });
  document.querySelectorAll('.modal-backdrop').forEach(bg => {
    bg.onclick = (e) => { if (e.target === bg) bg.classList.add('hidden'); };
  });

  // Add Task Form
  document.getElementById('form-add-task').onsubmit = async (e) => {
    e.preventDefault();
    await addTask({
      title: document.getElementById('task-title-in').value,
      description: document.getElementById('task-desc-in').value,
      category: document.getElementById('task-cat-in').value,
      frequency: document.getElementById('task-freq-in').value,
      urgent: document.getElementById('task-urgent-in').checked
    });
    e.target.reset();
    closeModal('modal-task');
  };

  // Add User Form (Admin)
  document.getElementById('form-add-user').onsubmit = async (e) => {
    e.preventDefault();
    await addStaffMember({
      name: document.getElementById('user-name-in').value,
      role_title: document.getElementById('user-role-in').value,
      pin: document.getElementById('user-pin-in').value,
      is_admin: document.getElementById('user-admin-in').checked
    });
    e.target.reset();
    closeModal('modal-user');
  };

  // Chat Forms & Quick Chips
  ['dock-chat-form', 'full-chat-form'].forEach(fid => {
    document.getElementById(fid).onsubmit = async (e) => {
      e.preventDefault();
      const inp = e.target.querySelector('input');
      const val = inp.value;
      inp.value = '';
      await sendChatMessage(val);
    };
  });
  document.querySelectorAll('.quick-chip').forEach(chip => {
    chip.onclick = () => sendChatMessage(chip.dataset.quick);
  });

  // Calendar Controls
  document.getElementById('cal-prev').onclick = () => {
    appState.calMonth--;
    if (appState.calMonth < 0) { appState.calMonth = 11; appState.calYear--; }
    renderCalendar();
  };
  document.getElementById('cal-next').onclick = () => {
    appState.calMonth++;
    if (appState.calMonth > 11) { appState.calMonth = 0; appState.calYear++; }
    renderCalendar();
  };
  document.getElementById('cal-today').onclick = () => {
    const now = new Date();
    appState.calYear = now.getFullYear();
    appState.calMonth = now.getMonth();
    appState.selectedDate = now;
    renderCalendar();
  };

  // Cloud Config Form (Admin)
  document.getElementById('cloud-config-form').onsubmit = async (e) => {
    e.preventDefault();
    const url = document.getElementById('sb-url').value.trim();
    const key = document.getElementById('sb-key').value.trim();
    if (!url || !key) return;
    localStorage.setItem(LS_CLOUD_KEY, JSON.stringify({ url, key }));
    showToast('Bağlanıyor...', 'Supabase canlı bağlantısı kuruluyor.');
    await initBackend();
    renderAll();
    if (appState.mode === 'cloud') {
      showToast('Bulut Bağlantısı Aktif ☁️', 'Artık tüm cihazlar anlık senkronize!', 'success');
    }
  };

  document.getElementById('btn-clear-cloud').onclick = async () => {
    localStorage.removeItem(LS_CLOUD_KEY);
    if (realtimeChannel && supabase) supabase.removeChannel(realtimeChannel);
    supabase = null;
    await initBackend();
    renderAll();
    showToast('Yerel Mod', 'Yerel canlı senkronizasyon moduna dönüldü.');
  };

  // Admin Ops
  document.getElementById('btn-reset-today').onclick = async () => {
    const todayKey = getPeriodKey('daily');
    appState.completions = appState.completions.filter(c => c.period_key !== todayKey);
    if (appState.mode === 'cloud') {
      await supabase.from('zeyn_completions').delete().eq('period_key', todayKey);
    } else {
      persistLocalData();
    }
    renderAll();
    showToast('Günlükler Sıfırlandı ↺', 'Bugünkü tüm günlük görevler temizlendi.');
  };

  document.getElementById('btn-restore-defaults').onclick = async () => {
    const existingTitles = new Set(appState.tasks.map(t => t.title));
    const missing = DEFAULT_TASKS.filter(t => !existingTitles.has(t.title));
    if (!missing.length) {
      showToast('Liste Tam', 'Sabit 26 görevin tamamı zaten listede mevcut.');
      return;
    }
    if (appState.mode === 'cloud') {
      await supabase.from('zeyn_tasks').insert(missing.map(({ id, ...rest }) => rest));
      await fetchCloudData();
    } else {
      appState.tasks.push(...cloneData(missing));
      persistLocalData();
    }
    renderAll();
    showToast('Görevler Geri Yüklendi', `${missing.length} eksik sabit görev eklendi.`, 'success');
  };
}

// ============================================================
// BOOTSTRAP (Instant first paint — never hangs on white screen)
// ============================================================
async function boot() {
  applyTheme(safeGet(LS_THEME_KEY) || 'light');
  wireEvents();

  // Render immediately from cached/default data so mobile never shows a blank screen
  loadLocalData();
  const savedUid = safeGet(LS_SESSION_KEY);
  const cachedUser = appState.staff.find(u => u.id === savedUid);
  if (cachedUser) {
    loginUser(cachedUser);
  } else {
    renderLoginStaff();
    spring(document.getElementById('login-card'), { opacity: [0, 1], y: [18, 0] }, { duration: 0.34 });
  }

  // Register PWA Service Worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  // Connect to live Supabase Cloud in background and hydrate live data
  await initBackend();
  const liveUser = appState.staff.find(u => u.id === safeGet(LS_SESSION_KEY));
  if (liveUser) {
    appState.currentUser = liveUser;
    renderAll();
  } else if (!appState.currentUser) {
    renderLoginStaff();
  } else {
    renderAll();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
})();
