// ============================================================
// ZEYN COFFEE — Live Realtime Operations, Shifts & Chat Engine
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

  // Native Web Animations API with tactile spring easing (zero CDN dependency)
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
        duration: Math.round((opts.duration || 0.32) * 1000),
        delay: Math.round((opts.delay || 0) * 1000),
        easing: opts.easing || 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        fill: opts.delay ? 'backwards' : 'none'
      });
    } catch {}
  }

  function staggerIn(nodes, step = 0.035) {
    Array.from(nodes || []).slice(0, 10).forEach((el, idx) => {
      spring(el, { opacity: [0, 1], y: [10, 0] }, { duration: 0.3, delay: idx * step, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    });
  }

  // ============================================================
  // BESPOKE SVG ICON LIBRARY (Zero Emojis)
  // ============================================================
  const ICONS = {
    coffee: `<svg class="ic" viewBox="0 0 24 24"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><path d="M6 2v2M10 2v2M14 2v2"/></svg>`,
    kitchen: `<svg class="ic" viewBox="0 0 24 24"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>`,
    garden: `<svg class="ic" viewBox="0 0 24 24"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
    pin: `<svg class="ic ic-sm" viewBox="0 0 24 24"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>`,
    bell: `<svg class="ic" viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
    bellOff: `<svg class="ic" viewBox="0 0 24 24"><path d="M13.73 21a2 2 0 0 1-3.46 0"/><path d="M18.63 13A17.89 17.89 0 0 1 18 8"/><path d="M6.26 6.26A5.86 5.86 0 0 0 6 8c0 7-3 9-3 9h14"/><path d="M18 8a6 6 0 0 0-9.33-5"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`,
    sun: `<svg class="ic ic-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
    moon: `<svg class="ic ic-sm" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
    trash: `<svg class="ic ic-sm" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`,
    chat: `<svg class="ic ic-sm" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
    check: `<svg class="ic ic-sm" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>`,
    shield: `<svg class="ic ic-sm" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    rotate: `<svg class="ic ic-sm" viewBox="0 0 24 24"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>`,
    chevLeft: `<svg class="ic ic-sm" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>`,
    chevRight: `<svg class="ic ic-sm" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>`,
    chevUp: `<svg class="ic ic-sm" viewBox="0 0 24 24"><polyline points="18 15 12 9 6 15"/></svg>`,
    chevDown: `<svg class="ic ic-sm" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>`,
    layers: `<svg class="ic" viewBox="0 0 24 24"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
    grip: `<svg class="ic ic-sm" viewBox="0 0 24 24"><circle cx="9" cy="5" r="1.3" fill="currentColor" stroke="none"/><circle cx="15" cy="5" r="1.3" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="9" cy="19" r="1.3" fill="currentColor" stroke="none"/><circle cx="15" cy="19" r="1.3" fill="currentColor" stroke="none"/></svg>`,
    edit: `<svg class="ic ic-sm" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
    sliders: `<svg class="ic ic-sm" viewBox="0 0 24 24"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>`,
    swap: `<svg class="ic ic-sm" viewBox="0 0 24 24"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
    box: `<svg class="ic" viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`,
    minus: `<svg class="ic ic-sm" viewBox="0 0 24 24"><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    plus: `<svg class="ic ic-sm" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    alertTri: `<svg class="ic" viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    x: `<svg class="ic ic-sm" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`
  };

  // ============================================================
  // CONSTANTS & SEED DATA
  // ============================================================
  const LS_DATA_KEY = 'zeyn_coffee_data_v2';
  const LS_CLOUD_KEY = 'zeyn_coffee_cloud_v1';
  const LS_SESSION_KEY = 'zeyn_coffee_session_v1';
  const LS_THEME_KEY = 'zeyn_coffee_theme_v1';

  const DEFAULT_CATEGORIES = [
    { id: 'bahce', name: 'Bahçe', icon: 'garden' },
    { id: 'bar', name: 'Bar', icon: 'coffee' },
    { id: 'ust_kat', name: 'Üst Kat', icon: 'layers' }
  ];

  function getCategories() {
    const saved = appState.settings?.task_categories;
    if (Array.isArray(saved) && saved.length > 0) return saved;
    return DEFAULT_CATEGORIES;
  }

  function normalizeCategoryId(catId) {
    if (catId === 'garden') return 'bahce';
    if (catId === 'coffee' || catId === 'kitchen') return 'bar';
    const cats = getCategories();
    if (cats.some(c => c.id === catId)) return catId;
    return cats[0]?.id || 'bahce';
  }

  function getCategoryMeta(catId) {
    const norm = normalizeCategoryId(catId);
    const found = getCategories().find(c => c.id === norm) || getCategories()[0];
    return {
      id: found.id,
      name: found.name,
      iconKey: found.icon || 'coffee',
      icon: ICONS[found.icon] || ICONS.coffee
    };
  }

  const WEEKDAY_NAMES_JS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  const WEEKDAY_SHORT_JS = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

  function getTaskScheduleDays(task) {
    if (Array.isArray(task.schedule_days) && task.schedule_days.length > 0) {
      return task.schedule_days.map(Number).filter(n => n >= 0 && n <= 6);
    }
    if (task.frequency === 'weekly12') return [1, 4]; // Pzt, Per
    if (task.frequency === 'weekly1') return [0]; // Pazar
    return [];
  }

  function isTaskDueOnDate(task, bizDate) {
    const f = task.frequency;
    if (f === 'daily') return true;
    if (f === 'custom') {
      if (!task.created_at) return true;
      const createdBiz = getTaskBusinessDate(new Date(task.created_at));
      return toISODate(createdBiz) === toISODate(bizDate);
    }
    if (f === 'bimonthly') {
      return bizDate.getDate() === 15 && bizDate.getMonth() % 2 === 1;
    }
    const days = getTaskScheduleDays(task);
    if (days.length > 0) {
      return days.includes(bizDate.getDay());
    }
    return true;
  }

  function formatTaskFreqBadge(task) {
    const f = task.frequency;
    if (f === 'daily') return { label: 'Günlük', cls: 'daily' };
    if (f === 'custom') return { label: 'Tek Seferlik', cls: '' };
    if (f === 'bimonthly') return { label: '2 Ayda 1', cls: 'bimonthly' };
    const days = getTaskScheduleDays(task);
    if (days.length === 1) {
      return { label: `Her ${WEEKDAY_NAMES_JS[days[0]]}`, cls: 'weekly1' };
    }
    if (days.length > 1) {
      const order = [1, 2, 3, 4, 5, 6, 0];
      const sorted = [...days].sort((a, b) => order.indexOf(a) - order.indexOf(b));
      return { label: sorted.map(d => WEEKDAY_SHORT_JS[d]).join(', '), cls: 'weekly12' };
    }
    return { label: 'Rutin', cls: 'weekly12' };
  }

  const AVATAR_COLORS = ['#A85328', '#2A5E45', '#7C5A3C', '#4A5D6E', '#8F4F5A', '#5E6B3C'];
  const SHIFT_PALETTE = [
    { name: 'Terracotta', hex: '#A85328' },
    { name: 'Adaçayı', hex: '#2A5E45' },
    { name: 'Arduvaz', hex: '#3F5C73' },
    { name: 'Mürdüm', hex: '#7D4255' },
    { name: 'Kehribar', hex: '#B27316' },
    { name: 'Kömür', hex: '#3A3532' }
  ];

  const DAY_SHORT = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
  const DAY_FULL = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];

  const DEFAULT_STAFF = [
    { id: 'u-admin', name: 'Zeyn Admin', role_title: 'Kafe Yöneticisi', is_admin: true, pin: '1234', avatar_color: '#A85328' },
    { id: 'u-selin', name: 'Selin', role_title: 'Baş Barista', is_admin: false, pin: '1111', avatar_color: '#2A5E45' },
    { id: 'u-mert', name: 'Mert', role_title: 'Servis & Bar', is_admin: false, pin: '2222', avatar_color: '#7C5A3C' },
    { id: 'u-can', name: 'Can', role_title: 'Mutfak', is_admin: false, pin: '3333', avatar_color: '#4A5D6E' }
  ];

  const DEFAULT_TASKS = [
    // 1. Bahçe
    { id: 't19', category: 'bahce', sort_order: 1, title: 'Bahçe', description: 'Her gün silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
    { id: 't20', category: 'bahce', sort_order: 2, title: 'Bahçe çöp kovaları', description: 'Her gün silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
    { id: 't21', category: 'bahce', sort_order: 3, title: 'Bahçedeki bar masaları', description: 'Her gün silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
    { id: 't22', category: 'bahce', sort_order: 4, title: 'Bahçedeki iç cam pervazları', description: 'Her gün silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
    { id: 't25', category: 'bahce', sort_order: 5, title: 'Köşe taraftaki branda', description: 'İçi su ile doluysa boşaltılacak.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
    { id: 't26', category: 'bahce', sort_order: 6, title: 'Örümcek ağları kontrolü', description: 'Örümcek ağları günlük kontrol edilip temizlenecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },

    // 2. Bar
    { id: 't1', category: 'bar', sort_order: 1, title: 'Espresso makine parçaları', description: 'Her gün yıkanacak.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
    { id: 't2', category: 'bar', sort_order: 2, title: 'Espresso posa kutusu', description: 'Haftada 1–2 kez yıkanacak.', frequency: 'weekly12', schedule_days: [1, 4], urgent: false, created_by: 'Zeyn Admin' },
    { id: 't3', category: 'bar', sort_order: 3, title: "Süt pitcher'ları", description: 'Yıkanacak ve altları silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
    { id: 't4', category: 'bar', sort_order: 4, title: 'Çay ocağı', description: 'Her gün yıkanacak.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
    { id: 't5', category: 'bar', sort_order: 5, title: 'Çay demlikleri', description: 'İçinde çay posası bırakılmayacak ve haftada 1 kez kaynar/temiz suyla yıkanacak.', frequency: 'weekly1', schedule_days: [0], urgent: false, created_by: 'Zeyn Admin' },
    { id: 't6', category: 'bar', sort_order: 6, title: 'Filtre kahve tepsileri', description: 'Filtre kahve altındaki tepsiler yıkanacak.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
    { id: 't7', category: 'bar', sort_order: 7, title: 'Türk kahvesi cezveleri', description: 'Yıkanacak ve altları silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
    { id: 't8', category: 'bar', sort_order: 8, title: 'Makine tozları', description: 'Kullanılan makinelerin (filtre kahve makinesi, küçük espresso makinesi, değirmen) tozları alınacak.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
    { id: 't9', category: 'bar', sort_order: 9, title: 'Tost alanı', description: 'Temizlenecek, ekmek kırıntısı bırakılmayacak; tosta kullanılan aletler her kullanımda temizlenecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
    { id: 't10', category: 'bar', sort_order: 10, title: 'Bar (iç ve dış)', description: 'Her gün süpürülüp silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
    { id: 't11', category: 'bar', sort_order: 11, title: 'Tezgahlar', description: 'Tüm tezgahlar silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
    { id: 't12', category: 'bar', sort_order: 12, title: 'Tatlı dolabı', description: 'Üstü silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
    { id: 't13', category: 'bar', sort_order: 13, title: 'Mini buzdolapları', description: 'İç ve dış yüzeyleri silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
    { id: 't14', category: 'bar', sort_order: 14, title: 'Bulaşık makinesi', description: 'Suyu her gün yenilenecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
    { id: 't15', category: 'bar', sort_order: 15, title: 'Mutfak lavabosu', description: 'İçi haftada 1–2 kez domestoslanacak.', frequency: 'weekly12', schedule_days: [1, 4], urgent: false, created_by: 'Zeyn Admin' },
    { id: 't16', category: 'bar', sort_order: 16, title: 'Sunum tepsileri', description: 'Silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
    { id: 't17', category: 'bar', sort_order: 17, title: '"Monin" yazılı mop ve çevresi', description: 'Servis bırakılan mop ve çevresi silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
    { id: 't18', category: 'bar', sort_order: 18, title: 'Fare zehri uygulaması', description: '2 ayda bir atılacak ve kontrol edilecek.', frequency: 'bimonthly', urgent: true, created_by: 'Zeyn Admin' },

    // 3. Üst Kat
    { id: 't23', category: 'ust_kat', sort_order: 1, title: 'Masa üstlerindeki QR standlar', description: 'Her gün silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' },
    { id: 't24', category: 'ust_kat', sort_order: 2, title: 'Merdivenler', description: 'Her gün süpürülüp silinecek.', frequency: 'daily', urgent: false, created_by: 'Zeyn Admin' }
  ];

  const DEFAULT_MESSAGES = [
    { id: 'm1', sender_name: 'Zeyn Admin', sender_role: 'Kafe Yöneticisi', content: 'Zeyn Coffee operasyon paneli aktif. Vardiya çizelgesi ve günlük görevleri buradan canlı takip edebilirsiniz.', created_at: new Date(Date.now() - 3600000).toISOString() }
  ];

  const DEFAULT_INVENTORY = [
    { id: 'inv-1', name: 'Su Kolisi', case_label: 'Koli', units_per_case: 24, unit_label: 'adet', quantity: 3, low_threshold: 1, sort_order: 1, updated_by: 'Zeyn Admin', updated_at: new Date().toISOString() },
    { id: 'inv-2', name: 'Süt Kolisi', case_label: 'Koli', units_per_case: 12, unit_label: 'litre', quantity: 3, low_threshold: 1, sort_order: 2, updated_by: 'Zeyn Admin', updated_at: new Date().toISOString() },
    { id: 'inv-3', name: 'Maden Suyu Kolisi', case_label: 'Koli', units_per_case: 24, unit_label: 'şişe', quantity: 3, low_threshold: 1, sort_order: 3, updated_by: 'Zeyn Admin', updated_at: new Date().toISOString() },
    { id: 'inv-4', name: 'Hammer Espresso Çekirdeği', case_label: 'Koli', units_per_case: 6, unit_label: 'kg', quantity: 2, low_threshold: 1, sort_order: 4, updated_by: 'Zeyn Admin', updated_at: new Date().toISOString() },
    { id: 'inv-5', name: 'Filter Blend Çekirdeği', case_label: 'Koli', units_per_case: 6, unit_label: 'kg', quantity: 2, low_threshold: 1, sort_order: 5, updated_by: 'Zeyn Admin', updated_at: new Date().toISOString() },
    { id: 'inv-6', name: 'Ekmek', case_label: 'Koli', units_per_case: 20, unit_label: 'adet', quantity: 2, low_threshold: 1, sort_order: 6, updated_by: 'Zeyn Admin', updated_at: new Date().toISOString() },
    { id: 'inv-7', name: 'Sucuk', case_label: 'Koli', units_per_case: 10, unit_label: 'paket', quantity: 2, low_threshold: 1, sort_order: 7, updated_by: 'Zeyn Admin', updated_at: new Date().toISOString() }
  ];

  // Default 2-week rotating 4.5 / 2.5 days shift standard
  function getMondayOfDate(d = new Date()) {
    const dt = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const diff = (dt.getDay() + 6) % 7; // Mon = 0
    dt.setDate(dt.getDate() - diff);
    return dt;
  }

  function toISODate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function parseISODate(str) {
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function createDefaultShiftStandard() {
    // Pazartesi yarım (Sabah A / Akşam B), Salı A, Çarşamba B, Perşembe B, Cuma A, Cumartesi B, Pazar B
    // Hafta A: A = 2.5 gün, B = 4.5 gün | Hafta B (tam tersi): A = 4.5 gün, B = 2.5 gün
    const weekA = [
      { am: 'A', pm: 'B' }, // Pzt: Yarım (0.5 A, 0.5 B)
      { am: 'A', pm: 'A' }, // Sal: A (1.0)
      { am: 'B', pm: 'B' }, // Çar: B (1.0)
      { am: 'B', pm: 'B' }, // Per: B (1.0)
      { am: 'A', pm: 'A' }, // Cum: A (1.0)
      { am: 'B', pm: 'B' }, // Cmt: B (1.0)
      { am: 'B', pm: 'B' }  // Paz: B (1.0)
    ];
    const weekB = weekA.map(d => ({
      am: d.am === 'A' ? 'B' : d.am === 'B' ? 'A' : null,
      pm: d.pm === 'A' ? 'B' : d.pm === 'B' ? 'A' : null
    }));
    const staffNames = (typeof appState !== 'undefined' && appState.staff?.length)
      ? appState.staff.map(s => s.name)
      : [];
    return {
      personAName: staffNames[0] || 'Çalışan 1',
      personBName: staffNames[1] || 'Çalışan 2',
      colorA: '#A85328',
      colorB: '#2A5E45',
      anchorWeekStart: toISODate(getMondayOfDate(new Date())),
      weekA,
      weekB
    };
  }

  // ============================================================
  // DATE, NOON (12:00) TASK RESET & 02:00 CHAT DIVIDER HELPERS
  // ============================================================
  // Tasks reset every day at 12:00 noon (new operational day starts at 12:00!)
  function getTaskBusinessDate(date = new Date()) {
    const shifted = new Date(date.getTime() - 12 * 3600 * 1000);
    return new Date(shifted.getFullYear(), shifted.getMonth(), shifted.getDate());
  }

  function getPeriodKey(freq, date = new Date(), useRawCalendarDate = false) {
    const ref = useRawCalendarDate
      ? new Date(date.getFullYear(), date.getMonth(), date.getDate())
      : getTaskBusinessDate(date);
    const y = ref.getFullYear();
    const m = String(ref.getMonth() + 1).padStart(2, '0');
    const d = String(ref.getDate()).padStart(2, '0');
    if (freq === 'daily' || freq === 'custom' || freq === 'weekly_day') return `${y}-${m}-${d}`;
    if (freq === 'weekly1' || freq === 'weekly12') {
      const tmp = new Date(Date.UTC(y, ref.getMonth(), ref.getDate()));
      const dayNum = tmp.getUTCDay() || 7;
      tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
      const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
      const weekNo = Math.ceil((((tmp - yearStart) / 86400000) + 1) / 7);
      return `${tmp.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
    }
    if (freq === 'bimonthly') {
      const bi = Math.floor(ref.getMonth() / 2) + 1;
      return `${y}-B${bi}`;
    }
    return `${y}-${m}-${d}`;
  }

  // Chat new-day divider boundary: every day after 02:00 AM
  function getCafeDayKey(iso) {
    const dt = new Date(iso);
    const shifted = new Date(dt.getTime() - 2 * 3600 * 1000);
    return toISODate(shifted);
  }

  function formatCafeDayLabel(dayKey) {
    const todayKey = getCafeDayKey(new Date().toISOString());
    const yestDate = new Date(Date.now() - 86400000);
    const yestKey = getCafeDayKey(yestDate.toISOString());
    const dt = parseISODate(dayKey);
    const full = dt.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
    if (dayKey === todayKey) return `Bugün · ${full}`;
    if (dayKey === yestKey) return `Dün · ${full}`;
    return full;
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

  function firstLetter(name) {
    return String(name || '?').trim().charAt(0).toUpperCase();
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
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
        osc.start();
        osc.stop(ctx.currentTime + 0.16);
      } else {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
        osc.start();
        osc.stop(ctx.currentTime + 0.21);
      }
    } catch {}
  }

  // ============================================================
  // DATA STORE (Supabase Realtime + Local Instant Cache)
  // ============================================================
  let bc = null;
  try {
    bc = 'BroadcastChannel' in window ? new BroadcastChannel('zeyn_coffee_live_v2') : null;
  } catch {}
  let supabase = null;
  let realtimeChannel = null;

  const appState = {
    mode: 'local',
    staff: [],
    tasks: [],
    completions: [],
    messages: [],
    inventory: [],
    settings: {}, // key -> value (pinned_notice, shift_standard, shift_override_YYYY-MM-DD, task_categories, telegram_config)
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
    enteredPin: '',
    // Shift UI state
    shiftWeekOffset: 0,      // 0 = current week, 1 = next week, -1 = previous week
    shiftEditStandard: false, // true when Admin is editing the general standard
    shiftStandardTab: 'A'     // 'A' (4.5/2.5) | 'B' (2.5/4.5)
  };

  function getCloudCredentials() {
    try {
      const saved = JSON.parse(safeGet(LS_CLOUD_KEY) || 'null');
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
        appState.inventory = parsed.inventory?.length ? parsed.inventory : cloneData(DEFAULT_INVENTORY);
        appState.settings = parsed.settings || {};
        if (!appState.settings.shift_standard) {
          appState.settings.shift_standard = createDefaultShiftStandard();
        }
        return;
      }
    } catch {}
    appState.staff = cloneData(DEFAULT_STAFF);
    appState.tasks = cloneData(DEFAULT_TASKS);
    appState.completions = [];
    appState.messages = cloneData(DEFAULT_MESSAGES);
    appState.inventory = cloneData(DEFAULT_INVENTORY);
    appState.settings = {
      shift_standard: createDefaultShiftStandard()
    };
    persistLocalData(false);
  }

  function persistLocalData(broadcast = true) {
    safeSet(LS_DATA_KEY, JSON.stringify({
      staff: appState.staff,
      tasks: appState.tasks,
      completions: appState.completions,
      messages: appState.messages,
      inventory: appState.inventory,
      settings: appState.settings
    }));
    if (broadcast && bc) {
      try { bc.postMessage({ type: 'sync' }); } catch {}
    }
  }

  async function saveSetting(key, value) {
    if (value === null) {
      delete appState.settings[key];
      if (appState.mode === 'cloud' && supabase) {
        await supabase.from('zeyn_settings').delete().eq('key', key);
      } else {
        persistLocalData();
      }
      return;
    }
    appState.settings[key] = value;
    if (appState.mode === 'cloud' && supabase) {
      await supabase.from('zeyn_settings').upsert({
        key,
        value,
        updated_by: appState.currentUser?.name || 'Zeyn Admin',
        updated_at: new Date().toISOString()
      }, { onConflict: 'key' });
    } else {
      persistLocalData();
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
    const [staffRes, tasksRes, compRes, msgRes, setRes, invRes] = await Promise.all([
      supabase.from('zeyn_staff').select('*').order('created_at', { ascending: true }),
      supabase.from('zeyn_tasks').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
      supabase.from('zeyn_completions').select('*'),
      supabase.from('zeyn_messages').select('*').order('created_at', { ascending: true }).limit(150),
      supabase.from('zeyn_settings').select('*'),
      supabase.from('zeyn_inventory').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true })
    ]);
    if (staffRes.error) throw staffRes.error;
    appState.staff = staffRes.data || [];
    appState.tasks = tasksRes.data || [];
    appState.completions = compRes.data || [];
    appState.messages = msgRes.data || [];
    appState.inventory = (!invRes.error && Array.isArray(invRes.data)) ? invRes.data : cloneData(DEFAULT_INVENTORY);

    const map = {};
    if (!setRes.error && Array.isArray(setRes.data)) {
      setRes.data.forEach(row => { map[row.key] = row.value; });
    }
    if (!map.shift_standard) {
      map.shift_standard = createDefaultShiftStandard();
    }
    appState.settings = map;
  }

  function subscribeCloudRealtime() {
    if (!supabase) return;
    if (realtimeChannel) supabase.removeChannel(realtimeChannel);
    realtimeChannel = supabase
      .channel('zeyn-coffee-realtime-v2')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'zeyn_tasks' }, async () => {
        const { data } = await supabase.from('zeyn_tasks').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true });
        if (data) { appState.tasks = data; renderAll(); }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'zeyn_completions' }, async () => {
        // Silent live sync for tasks — NO notification or sound when tasks are completed
        const { data } = await supabase.from('zeyn_completions').select('*');
        if (data) { appState.completions = data; renderAll(); }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'zeyn_messages' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          const msg = payload.new;
          if (!appState.messages.some(m => m.id === msg.id)) {
            appState.messages.push(msg);
            if (msg.sender_name !== appState.currentUser?.name) {
              if (appState.activeView !== 'chat') appState.unreadChat++;
              playTone('msg');
              showToast(msg.sender_name, msg.content);
              sendBrowserNotification(`Zeyn Coffee · ${msg.sender_name}`, msg.content);
            }
            renderChat(true);
          }
        } else if (payload.eventType === 'DELETE') {
          const oldId = payload.old?.id;
          if (oldId) {
            appState.messages = appState.messages.filter(m => m.id !== oldId);
            renderChat();
          }
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'zeyn_staff' }, async () => {
        const { data } = await supabase.from('zeyn_staff').select('*').order('created_at', { ascending: true });
        if (data) {
          appState.staff = data;
          if (appState.currentUser) {
            const refreshed = data.find(u => u.id === appState.currentUser.id);
            if (refreshed) appState.currentUser = refreshed;
          }
          renderHero();
          renderTeam();
          renderLoginStaff();
          renderShiftSchedule();
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'zeyn_inventory' }, async () => {
        const { data } = await supabase.from('zeyn_inventory').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true });
        if (data) { appState.inventory = data; renderStock(); }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'zeyn_settings' }, async (payload) => {
        const { data } = await supabase.from('zeyn_settings').select('*');
        if (data) {
          const map = {};
          data.forEach(r => { map[r.key] = r.value; });
          if (!map.shift_standard) map.shift_standard = createDefaultShiftStandard();
          appState.settings = map;
          renderPinnedBanner();
          renderShiftSchedule();
          renderFilterPills();
          renderTasks();
          renderTelegramCard();
          if (payload.new?.key === 'pinned_notice' && payload.new?.updated_by !== appState.currentUser?.name) {
            playTone('msg');
            const list = getPinnedItems();
            const newest = list[list.length - 1];
            showToast('Sabit Duyuru Güncellendi', newest?.text || 'Duyuru panosu güncellendi.');
          }
        }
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
            showToast(last.sender_name, last.content);
            sendBrowserNotification(`Zeyn Coffee · ${last.sender_name}`, last.content);
          }
        }
        renderAll();
        renderLoginStaff();
      }
    };
  }

  // ============================================================
  // PWA INSTALL + TRUE CLOSED-APP BACKGROUND WEB PUSH
  // ============================================================
  let deferredInstallPrompt = null;
  let swRegistration = null;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    updateInstallButtonState();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    updateInstallButtonState();
    showToast('Uygulama Yüklendi', 'Zeyn Coffee ana ekranınıza eklendi.', 'success');
  });

  function isStandalonePWA() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }

  function updateInstallButtonState() {
    const btn = document.getElementById('btn-install-app');
    if (!btn) return;
    const span = btn.querySelector('span');
    if (isStandalonePWA()) {
      if (span) span.textContent = 'Uygulama Ana Ekrana Yüklü';
    } else if (deferredInstallPrompt) {
      if (span) span.textContent = 'Ana Ekrana Uygulama Olarak Yükle';
    } else {
      if (span) span.textContent = 'Ana Ekrana Nasıl Yüklenir?';
    }
  }

  async function handleInstallClick() {
    if (isStandalonePWA()) {
      showToast('Zaten Yüklü', 'Zeyn Coffee şu an uygulama modunda çalışıyor.', 'success');
      return;
    }
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      try { await deferredInstallPrompt.userChoice; } catch {}
      deferredInstallPrompt = null;
      updateInstallButtonState();
      return;
    }
    openModal('modal-install');
  }

  function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = atob(base64);
    const out = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) out[i] = rawData.charCodeAt(i);
    return out;
  }

  function arrayBufferToBase64(buf) {
    const bytes = new Uint8Array(buf);
    let bin = '';
    for (let i = 0; i < bytes.byteLength; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  async function updatePushStatePill() {
    const pill = document.getElementById('push-state-pill');
    if (!pill) return;
    if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) {
      pill.textContent = 'Ana ekrandan açın';
      pill.className = 'freq-badge weekly1';
      return;
    }
    if (Notification.permission === 'denied') {
      pill.textContent = 'İzin Kapalı';
      pill.className = 'freq-badge bimonthly';
      return;
    }
    try {
      const reg = swRegistration || await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub && Notification.permission === 'granted') {
        pill.textContent = 'Kapalıyken Aktif';
        pill.className = 'freq-badge daily';
        return;
      }
    } catch {}
    pill.textContent = 'Kapalı';
    pill.className = 'freq-badge';
  }

  async function subscribeBackgroundPush(silent = false) {
    if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) {
      if (!silent) {
        openModal('modal-install');
        showToast('Ana Ekrana Ekleyin', 'iPhone\'da arka plan bildirimi için önce Ana Ekrana Ekle yapıp oradan açmalısınız.', 'info');
      }
      return false;
    }

    const perm = Notification.permission === 'granted'
      ? 'granted'
      : (silent ? 'default' : await Notification.requestPermission());

    if (perm !== 'granted') {
      if (!silent) showToast('Bildirim İzni Verilmedi', 'Telefon tarayıcı ayarlarından bildirim izni açabilirsiniz.', 'danger');
      updatePushStatePill();
      return false;
    }

    const vapidKey = window.ZEYN_CONFIG?.VAPID_PUBLIC_KEY;
    if (!vapidKey) {
      updatePushStatePill();
      return false;
    }

    try {
      const reg = swRegistration || await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidKey)
        });
      }
      const p256dh = sub.getKey('p256dh') ? arrayBufferToBase64(sub.getKey('p256dh')) : '';
      const auth = sub.getKey('auth') ? arrayBufferToBase64(sub.getKey('auth')) : '';
      if (appState.mode === 'cloud' && supabase && sub.endpoint && p256dh && auth) {
        await supabase.from('zeyn_push_subscriptions').upsert({
          endpoint: sub.endpoint,
          p256dh,
          auth,
          user_name: appState.currentUser?.name || 'Ekip',
          updated_at: new Date().toISOString()
        }, { onConflict: 'endpoint' });
      }
      updatePushStatePill();
      if (!silent) {
        showToast('Arka Plan Bildirimi Aktif', 'Uygulama kapalıyken bile yeni mesaj ve duyurular gelecek.', 'success');
      }
      return true;
    } catch (err) {
      console.error('Push subscription error:', err);
      if (!silent) showToast('Bildirim Kurulamadı', 'Ana ekrana yükleyip tekrar deneyin.', 'danger');
      updatePushStatePill();
      return false;
    }
  }

  async function triggerBackgroundPush(title, body) {
    if (appState.mode !== 'cloud' || !supabase) return;
    try {
      await supabase.functions.invoke('send-push', {
        body: {
          title,
          body,
          excludeUser: appState.currentUser?.name || '',
          url: window.location.origin + window.location.pathname
        }
      });
    } catch {}
  }

  function sendBrowserNotification(title, body) {
    if (!appState.notificationsEnabled) return;
    if ('Notification' in window && Notification.permission === 'granted') {
      try { new Notification(title, { body, icon: './icon-192.png' }); } catch {}
    }
  }

  function showToast(title, body, variant = 'info', undoCallback = null) {
    const stack = document.getElementById('toast-stack');
    const el = document.createElement('div');
    el.className = `toast-item ${variant === 'success' ? 'success' : variant === 'danger' ? 'danger' : ''}`;
    el.innerHTML = `
      <div style="min-width:0;">
        <p style="font-size:0.79rem; font-weight:800;">${escapeHtml(title)}</p>
        <p style="font-size:0.74rem; color:var(--text-muted); margin-top:1px;">${escapeHtml(body)}</p>
      </div>
      <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
        ${undoCallback ? '<button type="button" class="btn-secondary toast-undo" style="padding:4px 8px; font-size:0.73rem;">Geri Al</button>' : ''}
        <button type="button" class="toast-close" style="color:var(--text-muted); padding:2px;" aria-label="Kapat">${ICONS.x}</button>
      </div>
    `;
    stack.appendChild(el);
    spring(el, { opacity: [0, 1], y: [-10, 0], scale: [0.96, 1] }, { duration: 0.26 });

    const remove = () => el.remove();
    el.querySelector('.toast-close').onclick = remove;
    if (undoCallback) {
      el.querySelector('.toast-undo').onclick = () => {
        undoCallback();
        remove();
      };
    }
    setTimeout(remove, undoCallback ? 5200 : 3600);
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

  function updateNotifIcon() {
    document.getElementById('btn-notif').innerHTML = appState.notificationsEnabled ? ICONS.bell : ICONS.bellOff;
  }

  // ============================================================
  // THEME
  // ============================================================
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    safeSet(LS_THEME_KEY, theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#1C1714' : '#FCFBF8');
    const svg = theme === 'dark' ? ICONS.sun : ICONS.moon;
    document.getElementById('btn-theme').innerHTML = svg;
    document.getElementById('login-theme-btn').innerHTML = svg;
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
        <div class="avatar-circle" style="background:${escapeHtml(u.avatar_color || '#A85328')};">${initials(u.name)}</div>
        <div class="staff-pick-info">
          <div class="staff-pick-name">${escapeHtml(u.name)}</div>
          <div class="staff-pick-role">
            ${u.is_admin ? ICONS.shield : ''}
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
        spring(document.getElementById('pin-dots'), { x: [0, -8, 8, -6, 6, 0] }, { duration: 0.34 });
        setTimeout(() => {
          appState.enteredPin = '';
          updatePinDots();
        }, 350);
      }
    }
  }

  function loginUser(user) {
    appState.currentUser = user;
    safeSet(LS_SESSION_KEY, user.id);
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('app-shell').classList.remove('hidden');
    spring(document.getElementById('app-shell'), { opacity: [0, 1] }, { duration: 0.26 });
    renderAll();
    staggerIn(document.querySelectorAll('#dashboard-bento > *, .cat-section'));
  }

  function logoutUser() {
    appState.currentUser = null;
    appState.selectedLoginStaffId = null;
    appState.enteredPin = '';
    appState.shiftEditStandard = false;
    safeRemove(LS_SESSION_KEY);
    document.getElementById('pin-box').classList.add('hidden');
    document.getElementById('app-shell').classList.add('hidden');
    document.getElementById('login-screen').classList.remove('hidden');
    renderLoginStaff();
    spring(document.getElementById('login-card'), { opacity: [0, 1], scale: [0.97, 1] }, { duration: 0.28 });
  }

  // ============================================================
  // MULTI-ANNOUNCEMENT SWIPEABLE PINNED BANNER
  // ============================================================
  const PIN_TYPE_LABELS = {
    duyuru: 'Duyuru',
    onemli: 'Önemli',
    hatirlatma: 'Hatırlatma'
  };

  function getPinnedItems() {
    const raw = appState.settings.pinned_notice;
    if (!raw) return [];
    if (Array.isArray(raw.items)) return raw.items.filter(x => x && x.text);
    if (raw.text) {
      return [{
        id: 'p-legacy',
        type: 'duyuru',
        text: raw.text,
        pinned_by: raw.pinned_by || 'Yönetici',
        pinned_at: raw.pinned_at || null
      }];
    }
    return [];
  }

  function renderPinnedBanner() {
    const slot = document.getElementById('pinned-slot');
    if (!slot) return;
    const items = getPinnedItems();
    const isAdmin = !!appState.currentUser?.is_admin;

    if (items.length > 0) {
      const multi = items.length > 1;
      slot.innerHTML = `
        <div class="pinned-carousel-wrap">
          <div class="pinned-topbar">
            <div class="pinned-topbar-left">
              ${ICONS.pin}
              <span>Sabit Duyurular</span>
              ${multi ? `<span id="pinned-counter" class="pinned-count-pill tabular">1 / ${items.length} · Kaydır</span>` : ''}
            </div>
            <div class="pinned-topbar-actions">
              ${multi ? `
                <button type="button" id="pin-prev-btn" class="pinned-ghost-btn icon-only" aria-label="Önceki duyuru">${ICONS.chevLeft}</button>
                <button type="button" id="pin-next-btn" class="pinned-ghost-btn icon-only" aria-label="Sonraki duyuru">${ICONS.chevRight}</button>
              ` : ''}
              ${isAdmin ? `
                <button type="button" id="btn-add-new-pin" class="pinned-ghost-btn" title="Yeni duyuru ekle">+ Duyuru</button>
              ` : ''}
            </div>
          </div>

          <div id="pinned-track" class="pinned-track">
            ${items.map((item, idx) => {
              const tKey = item.type || 'duyuru';
              const tLabel = PIN_TYPE_LABELS[tKey] || 'Duyuru';
              return `
                <div class="pinned-slide" data-slide-idx="${idx}">
                  <div class="pinned-slide-body">
                    <div class="pinned-type-row">
                      <span class="pinned-type-tag ${escapeHtml(tKey)}">${escapeHtml(tLabel)}</span>
                      <span class="pinned-meta">${escapeHtml(item.pinned_by || 'Yönetici')}${item.pinned_at ? ' · ' + fmtTime(item.pinned_at) : ''}</span>
                    </div>
                    <p class="pinned-text">${escapeHtml(item.text)}</p>
                  </div>
                  ${isAdmin ? `
                    <div style="display:flex; align-items:center; gap:4px; flex-shrink:0;">
                      <button type="button" class="pinned-ghost-btn icon-only" data-edit-pin="${escapeHtml(item.id)}" title="Düzenle">${ICONS.edit}</button>
                      <button type="button" class="pinned-ghost-btn icon-only" data-del-pin="${escapeHtml(item.id)}" title="Sil">${ICONS.x}</button>
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>

          ${multi ? `
            <div class="pinned-dots" id="pinned-dots">
              ${items.map((_, idx) => `<button type="button" class="pinned-dot ${idx === 0 ? 'active' : ''}" data-dot-idx="${idx}" aria-label="Duyuru ${idx + 1}"></button>`).join('')}
            </div>
          ` : ''}
        </div>
      `;

      const track = document.getElementById('pinned-track');
      let currentIdx = 0;

      const updateActiveIndicators = (idx) => {
        currentIdx = Math.max(0, Math.min(items.length - 1, idx));
        const counter = document.getElementById('pinned-counter');
        if (counter) counter.textContent = `${currentIdx + 1} / ${items.length} · Kaydır`;
        slot.querySelectorAll('.pinned-dot').forEach((d, i) => d.classList.toggle('active', i === currentIdx));
      };

      const goToSlide = (idx) => {
        const target = (idx + items.length) % items.length;
        track.scrollTo({ left: target * track.clientWidth, behavior: 'smooth' });
        updateActiveIndicators(target);
      };

      if (multi) {
        let scrollTimer = null;
        track.addEventListener('scroll', () => {
          clearTimeout(scrollTimer);
          scrollTimer = setTimeout(() => {
            if (track.clientWidth > 0) {
              const idx = Math.round(track.scrollLeft / track.clientWidth);
              updateActiveIndicators(idx);
            }
          }, 50);
        });
        document.getElementById('pin-prev-btn').onclick = () => goToSlide(currentIdx - 1);
        document.getElementById('pin-next-btn').onclick = () => goToSlide(currentIdx + 1);
        slot.querySelectorAll('[data-dot-idx]').forEach(dot => {
          dot.onclick = () => goToSlide(Number(dot.dataset.dotIdx));
        });
      }

      if (isAdmin) {
        document.getElementById('btn-add-new-pin').onclick = () => openPinModal(null);
        slot.querySelectorAll('[data-edit-pin]').forEach(btn => {
          btn.onclick = () => openPinModal(btn.dataset.editPin);
        });
        slot.querySelectorAll('[data-del-pin]').forEach(btn => {
          btn.onclick = () => deletePinnedNotice(btn.dataset.delPin);
        });
      }
    } else if (isAdmin) {
      slot.innerHTML = `
        <button type="button" id="btn-add-pin" class="pinned-empty-bar">
          ${ICONS.pin}
          <span>Panoya sabit duyuru ekle (birden fazla kaydırılabilir duyuru destekler)</span>
        </button>
      `;
      document.getElementById('btn-add-pin').onclick = () => openPinModal(null);
    } else {
      slot.innerHTML = '';
    }
  }

  function openPinModal(editId = null) {
    const items = getPinnedItems();
    const existing = editId ? items.find(i => i.id === editId) : null;
    document.getElementById('modal-pin-title').textContent = existing ? 'Duyuruyu Düzenle' : 'Yeni Sabit Duyuru Ekle';
    document.getElementById('pin-id-in').value = existing ? existing.id : '';
    document.getElementById('pin-type-in').value = existing?.type || 'duyuru';
    document.getElementById('pin-text-in').value = existing?.text || '';
    document.getElementById('btn-clear-pin-modal').classList.toggle('hidden', !existing);
    openModal('modal-pin');
    document.getElementById('pin-text-in').focus();
  }

  async function savePinnedNotice({ id, type, text }) {
    if (!appState.currentUser?.is_admin) return;
    const clean = text.trim();
    if (!clean) return;
    const items = cloneData(getPinnedItems());
    if (id) {
      const target = items.find(i => i.id === id);
      if (target) {
        target.type = type || 'duyuru';
        target.text = clean;
        target.pinned_by = appState.currentUser.name;
        target.pinned_at = new Date().toISOString();
      }
    } else {
      items.unshift({
        id: 'p-' + Date.now(),
        type: type || 'duyuru',
        text: clean,
        pinned_by: appState.currentUser.name,
        pinned_at: new Date().toISOString()
      });
    }
    await saveSetting('pinned_notice', { items });
    renderPinnedBanner();
    showToast('Duyuru Sabitlendi', 'Tüm çalışanların panelinde görünüyor.', 'success');
    triggerBackgroundPush('Zeyn Coffee · Sabit Duyuru', clean);
    triggerTelegram('pinned', `<b>Zeyn Coffee · Sabit Duyuru</b> (${escapeHtml(appState.currentUser.name)})\n${escapeHtml(clean)}`, true);
  }

  async function deletePinnedNotice(id) {
    if (!appState.currentUser?.is_admin) return;
    const items = getPinnedItems().filter(i => i.id !== id);
    await saveSetting('pinned_notice', items.length ? { items } : null);
    renderPinnedBanner();
    showToast('Duyuru Silindi', 'Duyuru panodan kaldırıldı.');
  }

  // ============================================================
  // WEEKLY 2-PERSON OVAL SHIFT SCHEDULE (4.5 / 2.5 Standard + Overrides)
  // ============================================================
  function getShiftStandard() {
    if (!appState.settings.shift_standard) {
      appState.settings.shift_standard = createDefaultShiftStandard();
    }
    return appState.settings.shift_standard;
  }

  function getViewedWeekMonday() {
    const mon = getMondayOfDate(new Date());
    mon.setDate(mon.getDate() + appState.shiftWeekOffset * 7);
    return mon;
  }

  function getStandardTemplateForMonday(mondayDate) {
    const std = getShiftStandard();
    const anchor = parseISODate(std.anchorWeekStart || toISODate(getMondayOfDate(new Date())));
    const diffWeeks = Math.round((mondayDate.getTime() - anchor.getTime()) / (7 * 86400000));
    const isWeekA = ((diffWeeks % 2) + 2) % 2 === 0;
    return {
      pattern: isWeekA ? 'A' : 'B',
      days: cloneData(isWeekA ? std.weekA : std.weekB)
    };
  }

  function getActiveWeekShift(mondayDate) {
    const mondayKey = toISODate(mondayDate);
    const overrideKey = `shift_override_${mondayKey}`;
    const override = appState.settings[overrideKey];
    const base = getStandardTemplateForMonday(mondayDate);
    if (override && Array.isArray(override.days) && override.days.length === 7) {
      return {
        mondayKey,
        overrideKey,
        isOverride: true,
        pattern: base.pattern,
        days: cloneData(override.days)
      };
    }
    return {
      mondayKey,
      overrideKey,
      isOverride: false,
      pattern: base.pattern,
      days: base.days
    };
  }

  function countDays(days) {
    let halfA = 0;
    let halfB = 0;
    days.forEach(d => {
      if (d.am === 'A') halfA++; else if (d.am === 'B') halfB++;
      if (d.pm === 'A') halfA++; else if (d.pm === 'B') halfB++;
    });
    return {
      daysA: (halfA / 2).toFixed(halfA % 2 ? 1 : 0),
      daysB: (halfB / 2).toFixed(halfB % 2 ? 1 : 0),
      rawA: halfA / 2,
      rawB: halfB / 2
    };
  }

  function formatWeekRange(mondayDate) {
    const sun = new Date(mondayDate);
    sun.setDate(sun.getDate() + 6);
    const m1 = mondayDate.toLocaleDateString('tr-TR', { month: 'short' });
    const m2 = sun.toLocaleDateString('tr-TR', { month: 'short' });
    if (m1 === m2) return `${mondayDate.getDate()}–${sun.getDate()} ${m1}`;
    return `${mondayDate.getDate()} ${m1} – ${sun.getDate()} ${m2}`;
  }

  function resolveShiftPeople(std) {
    const staff = Array.isArray(appState.staff) ? appState.staff : [];
    const preferred = [
      ...staff.filter(u => u.name !== 'Zeyn Admin' && !/yönetici/i.test(u.role_title || '')),
      ...staff.filter(u => u.name === 'Zeyn Admin' || /yönetici/i.test(u.role_title || ''))
    ];

    let pA = staff.find(u => std.personAId && u.id === std.personAId)
      || staff.find(u => std.personAName && u.name === std.personAName)
      || preferred[0]
      || null;

    let pB = staff.find(u => std.personBId && u.id === std.personBId)
      || staff.find(u => std.personBName && u.name === std.personBName)
      || preferred.find(u => !pA || u.id !== pA.id)
      || preferred[1]
      || pA
      || null;

    if (pA && pB && pA.id === pB.id && preferred.length > 1) {
      pB = preferred.find(u => u.id !== pA.id) || pB;
    }

    const nameA = pA ? pA.name : (std.personAName || 'Çalışan 1');
    const nameB = pB ? pB.name : (std.personBName || 'Çalışan 2');
    const sameInitial = firstLetter(nameA) === firstLetter(nameB);
    const shortA = sameInitial ? nameA.trim().slice(0, 2) : firstLetter(nameA);
    const shortB = sameInitial ? nameB.trim().slice(0, 2) : firstLetter(nameB);

    return {
      personAId: pA ? pA.id : (std.personAId || ''),
      personBId: pB ? pB.id : (std.personBId || ''),
      personAName: nameA,
      personBName: nameB,
      shortA,
      shortB,
      colorA: std.colorA || pA?.avatar_color || '#A85328',
      colorB: std.colorB || pB?.avatar_color || '#2A5E45'
    };
  }

  function renderShiftSchedule() {
    const root = document.getElementById('shift-card-root');
    if (!root) return;
    // Everyone can edit shifts & standard!
    const canEditShift = !!appState.currentUser;
    const std = getShiftStandard();
    const resolved = resolveShiftPeople(std);

    const monday = getViewedWeekMonday();
    const weekData = getActiveWeekShift(monday);
    const editingStandard = canEditShift && appState.shiftEditStandard;

    const displayedDays = editingStandard
      ? (appState.shiftStandardTab === 'A' ? std.weekA : std.weekB)
      : weekData.days;

    const totals = countDays(displayedDays);
    const todayKey = toISODate(new Date());

    const offsetLabel = appState.shiftWeekOffset === 0
      ? 'Bu Hafta'
      : appState.shiftWeekOffset === 1
      ? 'Gelecek Hafta'
      : appState.shiftWeekOffset === -1
      ? 'Geçen Hafta'
      : formatWeekRange(monday);

    const badgeHtml = editingStandard
      ? `<span class="shift-week-badge standard-mode">Genel Standart · Hafta ${appState.shiftStandardTab}</span>`
      : weekData.isOverride
      ? `<span class="shift-week-badge override">Özel Düzenleme</span>`
      : `<span class="shift-week-badge">${offsetLabel} · ${formatWeekRange(monday)}</span>`;

    const staffList = appState.staff || [];

    root.innerHTML = `
      <div class="shift-top">
        <div class="shift-title-row">
          <h3 class="shift-title">Haftalık Vardiya</h3>
          ${badgeHtml}
        </div>
        <div class="shift-controls">
          ${!editingStandard ? `
            <button type="button" class="shift-nav-btn" id="shift-prev" title="Önceki hafta">${ICONS.chevLeft}</button>
            <button type="button" class="shift-nav-btn ${appState.shiftWeekOffset === 0 ? 'active' : ''}" id="shift-now">Bu Hafta</button>
            <button type="button" class="shift-nav-btn" id="shift-next" title="Gelecek hafta">${ICONS.chevRight}</button>
            ${canEditShift && weekData.isOverride ? `
              <button type="button" class="shift-nav-btn" id="shift-reset-week" title="Bu haftayı genel standarta döndür">${ICONS.rotate}<span>Standart</span></button>
            ` : ''}
          ` : `
            <button type="button" class="shift-nav-btn ${appState.shiftStandardTab === 'A' ? 'active' : ''}" id="std-tab-a">Hafta A</button>
            <button type="button" class="shift-nav-btn ${appState.shiftStandardTab === 'B' ? 'active' : ''}" id="std-tab-b">Hafta B</button>
            <button type="button" class="shift-nav-btn" id="std-preset" title="Pzt yarım, Sal A, Çar-Per B, Cum A, Cmt-Paz B şablonunu yükle">${ICONS.rotate}<span>2.5/4.5 Şablon</span></button>
            <button type="button" class="shift-nav-btn" id="std-mirror" title="Hafta A'yı ters çevirip Hafta B'ye uygula">${ICONS.swap}<span>A/B Eşitle</span></button>
          `}
          ${canEditShift ? `
            <button type="button" class="shift-nav-btn ${editingStandard ? 'active' : ''}" id="shift-toggle-std" title="Genel 2.5 / 4.5 standardını düzenle">
              ${ICONS.sliders}
              <span>${editingStandard ? 'Tamam' : 'Standart'}</span>
            </button>
          ` : ''}
        </div>
      </div>

      <div class="shift-legend">
        <div class="shift-workers">
          <span class="worker-pill">
            <span class="worker-swatch" style="background:${escapeHtml(resolved.colorA)};"></span>
            <span>${escapeHtml(resolved.personAName)}</span>
            <span class="worker-days tabular">${totals.daysA} gün</span>
          </span>
          <span class="worker-pill">
            <span class="worker-swatch" style="background:${escapeHtml(resolved.colorB)};"></span>
            <span>${escapeHtml(resolved.personBName)}</span>
            <span class="worker-days tabular">${totals.daysB} gün</span>
          </span>
        </div>
        <div class="shift-axis-hint">
          <span>${ICONS.sun} Üst: Sabah</span>
          <span>${ICONS.moon} Alt: Akşam</span>
        </div>
      </div>

      <div class="shift-ovals-grid">
        ${displayedDays.map((day, idx) => {
          const dt = new Date(monday);
          dt.setDate(dt.getDate() + idx);
          const isToday = !editingStandard && toISODate(dt) === todayKey;

          const amBg = day.am === 'A' ? resolved.colorA : day.am === 'B' ? resolved.colorB : '';
          const pmBg = day.pm === 'A' ? resolved.colorA : day.pm === 'B' ? resolved.colorB : '';
          const amTxt = day.am === 'A' ? resolved.shortA : day.am === 'B' ? resolved.shortB : '';
          const pmTxt = day.pm === 'A' ? resolved.shortA : day.pm === 'B' ? resolved.shortB : '';

          const amTitle = `${DAY_FULL[idx]} Sabah: ${day.am === 'A' ? resolved.personAName : day.am === 'B' ? resolved.personBName : 'Boş'}`;
          const pmTitle = `${DAY_FULL[idx]} Akşam: ${day.pm === 'A' ? resolved.personAName : day.pm === 'B' ? resolved.personBName : 'Boş'}`;

          return `
            <div class="shift-day-col ${isToday ? 'today' : ''}">
              <div class="shift-day-head">
                <div class="shift-day-name">${DAY_SHORT[idx]}</div>
                ${!editingStandard ? `<div class="shift-day-num tabular">${dt.getDate()}</div>` : ''}
              </div>
              <div class="shift-oval">
                <button type="button" class="shift-half am ${day.am ? '' : 'empty'} editable"
                  data-day-idx="${idx}" data-slot="am" title="${escapeHtml(amTitle)}"
                  style="${amBg ? `background:${escapeHtml(amBg)};` : ''}">
                  ${escapeHtml(amTxt)}
                </button>
                <button type="button" class="shift-half pm ${day.pm ? '' : 'empty'} editable"
                  data-day-idx="${idx}" data-slot="pm" title="${escapeHtml(pmTitle)}"
                  style="${pmBg ? `background:${escapeHtml(pmBg)};` : ''}">
                  ${escapeHtml(pmTxt)}
                </button>
              </div>
              ${isToday ? '<span class="shift-today-dot" aria-label="Bugün"></span>' : '<span style="height:5px;"></span>'}
            </div>
          `;
        }).join('')}
      </div>

      ${editingStandard ? `
        <div class="shift-standard-bar">
          <div class="shift-select-row">
            <label style="display:inline-flex; align-items:center; gap:5px; font-weight:700;">
              <span class="worker-swatch" style="background:${escapeHtml(resolved.colorA)};"></span>
              <select id="std-person-a" class="mini-select">
                ${staffList.map(u => `<option value="${escapeHtml(u.id)}" ${u.id === resolved.personAId ? 'selected' : ''}>${escapeHtml(u.name)}</option>`).join('')}
              </select>
              <select id="std-color-a" class="mini-select">
                ${SHIFT_PALETTE.map(c => `<option value="${c.hex}" ${c.hex === resolved.colorA ? 'selected' : ''}>${c.name}</option>`).join('')}
              </select>
            </label>
            <label style="display:inline-flex; align-items:center; gap:5px; font-weight:700;">
              <span class="worker-swatch" style="background:${escapeHtml(resolved.colorB)};"></span>
              <select id="std-person-b" class="mini-select">
                ${staffList.map(u => `<option value="${escapeHtml(u.id)}" ${u.id === resolved.personBId ? 'selected' : ''}>${escapeHtml(u.name)}</option>`).join('')}
              </select>
              <select id="std-color-b" class="mini-select">
                ${SHIFT_PALETTE.map(c => `<option value="${c.hex}" ${c.hex === resolved.colorB ? 'selected' : ''}>${c.name}</option>`).join('')}
              </select>
            </label>
          </div>
          <span style="color:var(--text-muted); font-size:0.72rem;">Standart döngü: 2.5 gün / 4.5 gün</span>
        </div>
      ` : `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; font-size:0.71rem; color:var(--text-soft);">
          <span>Bu haftaya özel değiştirmek için sabah/akşam yarılarına dokunun</span>
          <span class="tabular" style="font-weight:700;">${weekData.isOverride ? 'Özel Hafta' : `Standart ${weekData.pattern}`}</span>
        </div>
      `}
    `;

    // Wire shift interactions
    if (!editingStandard) {
      document.getElementById('shift-prev').onclick = () => { appState.shiftWeekOffset--; renderShiftSchedule(); };
      document.getElementById('shift-now').onclick = () => { appState.shiftWeekOffset = 0; renderShiftSchedule(); };
      document.getElementById('shift-next').onclick = () => { appState.shiftWeekOffset++; renderShiftSchedule(); };
      const resetBtn = document.getElementById('shift-reset-week');
      if (resetBtn) {
        resetBtn.onclick = async () => {
          await saveSetting(weekData.overrideKey, null);
          renderShiftSchedule();
          showToast('Standarta Dönüldü', `${formatWeekRange(monday)} genel standarta sıfırlandı.`, 'success');
        };
      }
    } else {
      document.getElementById('std-tab-a').onclick = () => { appState.shiftStandardTab = 'A'; renderShiftSchedule(); };
      document.getElementById('std-tab-b').onclick = () => { appState.shiftStandardTab = 'B'; renderShiftSchedule(); };
      document.getElementById('std-preset').onclick = async () => {
        const fresh = createDefaultShiftStandard();
        fresh.personAId = resolved.personAId;
        fresh.personBId = resolved.personBId;
        fresh.personAName = resolved.personAName;
        fresh.personBName = resolved.personBName;
        fresh.colorA = resolved.colorA;
        fresh.colorB = resolved.colorB;
        await saveSetting('shift_standard', fresh);
        renderShiftSchedule();
        showToast('Şablon Uygulandı', 'Pzt yarım · 2.5 / 4.5 gün döngüsü kaydedildi.', 'success');
      };
      document.getElementById('std-mirror').onclick = async () => {
        const nextStd = cloneData(getShiftStandard());
        nextStd.personAId = resolved.personAId;
        nextStd.personBId = resolved.personBId;
        nextStd.personAName = resolved.personAName;
        nextStd.personBName = resolved.personBName;
        nextStd.weekB = nextStd.weekA.map(d => ({
          am: d.am === 'A' ? 'B' : d.am === 'B' ? 'A' : null,
          pm: d.pm === 'A' ? 'B' : d.pm === 'B' ? 'A' : null
        }));
        await saveSetting('shift_standard', nextStd);
        renderShiftSchedule();
        showToast('Hafta B Eşitlendi', 'Hafta A ters çevrilerek Hafta B güncellendi.', 'success');
      };
      ['std-person-a', 'std-person-b', 'std-color-a', 'std-color-b'].forEach(id => {
        const sel = document.getElementById(id);
        if (sel) {
          sel.onchange = async () => {
            const nextStd = cloneData(getShiftStandard());
            const idA = document.getElementById('std-person-a').value;
            const idB = document.getElementById('std-person-b').value;
            const uA = staffList.find(u => u.id === idA);
            const uB = staffList.find(u => u.id === idB);
            nextStd.personAId = idA;
            nextStd.personBId = idB;
            nextStd.personAName = uA ? uA.name : resolved.personAName;
            nextStd.personBName = uB ? uB.name : resolved.personBName;
            nextStd.colorA = document.getElementById('std-color-a').value;
            nextStd.colorB = document.getElementById('std-color-b').value;
            await saveSetting('shift_standard', nextStd);
            renderShiftSchedule();
          };
        }
      });
    }

    const toggleStdBtn = document.getElementById('shift-toggle-std');
    if (toggleStdBtn) {
      toggleStdBtn.onclick = () => {
        appState.shiftEditStandard = !appState.shiftEditStandard;
        renderShiftSchedule();
      };
    }

    // Half-oval click handlers (Everyone can edit!)
    root.querySelectorAll('.shift-half').forEach(btn => {
      btn.onclick = async () => {
        const idx = Number(btn.dataset.dayIdx);
        const slot = btn.dataset.slot;
        const cycle = (val) => (val === 'A' ? 'B' : val === 'B' ? null : 'A');
        playTone('check');

        if (editingStandard) {
          const nextStd = cloneData(getShiftStandard());
          const targetArr = appState.shiftStandardTab === 'A' ? nextStd.weekA : nextStd.weekB;
          targetArr[idx][slot] = cycle(targetArr[idx][slot]);
          await saveSetting('shift_standard', nextStd);
        } else {
          const daysCopy = cloneData(weekData.days);
          daysCopy[idx][slot] = cycle(daysCopy[idx][slot]);
          await saveSetting(weekData.overrideKey, { days: daysCopy });
        }

        renderShiftSchedule();
        const refreshed = root.querySelector(`.shift-half[data-day-idx="${idx}"][data-slot="${slot}"]`);
        if (refreshed) spring(refreshed, { scale: [0.88, 1.06, 1] }, { duration: 0.28 });
      };
    });
  }

  // ============================================================
  // TASK COMPLETION, ADD/EDIT, REORDER & ADMIN-ONLY DELETE
  // ============================================================
  function getCompletion(task, date = new Date(), useRawCalendarDate = false) {
    const key = getPeriodKey(task.frequency, date, useRawCalendarDate);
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
        btnEl.classList.add('just-checked');
        spring(btnEl, { scale: [1, 1.26, 0.94, 1], rotate: [0, -6, 3, 0] }, { duration: 0.34 });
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
      const dueToday = appState.tasks.filter(t => isTaskDueOnDate(t, getTaskBusinessDate()));
      const total = dueToday.length;
      const doneCount = dueToday.filter(t => !!getCompletion(t)).length;
      const catName = getCategoryMeta(task.category).name;
      triggerTelegram('task_done', `<b>${escapeHtml(appState.currentUser.name)}</b> tamamladı: ${escapeHtml(task.title)}${catName ? ' <i>(' + escapeHtml(catName) + ')</i>' : ''}\nBugün: <b>${doneCount}/${total}</b>`, true);
    }
    renderHero();
    renderTasks();
    if (appState.activeView === 'calendar') renderCalendar();
  }

  async function saveTask({ id, title, description, category, frequency, schedule_days, urgent }) {
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    const cleanDesc = description.trim() || 'Ekip tarafından eklendi.';
    const cleanDays = Array.isArray(schedule_days) && schedule_days.length > 0 ? schedule_days.map(Number) : null;

    if (id) {
      if (!appState.currentUser?.is_admin) {
        showToast('Yetki Gerekli', 'Mevcut görevleri yalnızca Kafe Admini düzenleyebilir.', 'danger');
        return;
      }
      const existing = appState.tasks.find(t => t.id === id);
      if (!existing) return;
      const patch = {
        category,
        title: cleanTitle,
        description: cleanDesc,
        frequency,
        schedule_days: cleanDays,
        urgent: !!urgent
      };
      Object.assign(existing, patch);
      if (appState.mode === 'cloud') {
        const { error } = await supabase.from('zeyn_tasks').update(patch).eq('id', id);
        if (error) { showToast('Güncellenemedi', error.message, 'danger'); return; }
      } else {
        persistLocalData();
      }
      showToast('Görev Güncellendi', cleanTitle, 'success');
      renderAll();
      return;
    }

    const catTasks = appState.tasks.filter(t => normalizeCategoryId(t.category) === normalizeCategoryId(category));
    const maxOrder = catTasks.reduce((mx, t) => Math.max(mx, Number(t.sort_order) || 0), 0);

    const taskObj = {
      id: (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : 't-' + Date.now(),
      category,
      sort_order: maxOrder + 1,
      title: cleanTitle,
      description: cleanDesc,
      frequency,
      schedule_days: cleanDays,
      urgent: !!urgent,
      created_by: appState.currentUser.name,
      created_at: new Date().toISOString()
    };

    if (appState.mode === 'cloud') {
      const { data, error } = await supabase.from('zeyn_tasks').insert({
        category: taskObj.category,
        sort_order: taskObj.sort_order,
        title: taskObj.title,
        description: taskObj.description,
        frequency: taskObj.frequency,
        schedule_days: taskObj.schedule_days,
        urgent: taskObj.urgent,
        created_by: taskObj.created_by
      }).select().single();
      if (error) { showToast('Görev eklenemedi', error.message, 'danger'); return; }
      if (data && !appState.tasks.some(t => t.id === data.id)) appState.tasks.push(data);
    } else {
      appState.tasks.push(taskObj);
      persistLocalData();
    }

    if (urgent) {
      await sendChatMessage(`Acil Görev: "${taskObj.title}" — ${taskObj.description}`);
    }
    triggerTelegram('task_added', `<b>${escapeHtml(appState.currentUser.name)}</b> yeni görev ekledi: ${escapeHtml(taskObj.title)}`, true);
    showToast('Görev Eklendi', taskObj.title, 'success');
    renderAll();
  }

  async function dropTaskAt(taskId, targetCatId, beforeTaskId = null) {
    if (!appState.currentUser?.is_admin) return;
    const task = appState.tasks.find(t => t.id === taskId);
    if (!task) return;
    const oldCatId = normalizeCategoryId(task.category);
    const newCatId = normalizeCategoryId(targetCatId);
    const movedCategory = oldCatId !== newCatId;

    // Update category first
    task.category = newCatId;

    // Build full ordered list of target category excluding dragged task
    const targetList = appState.tasks
      .filter(t => t.id !== taskId && normalizeCategoryId(t.category) === newCatId)
      .sort((a, b) => (Number(a.sort_order) || 999) - (Number(b.sort_order) || 999));

    if (beforeTaskId) {
      const insertIdx = targetList.findIndex(t => t.id === beforeTaskId);
      if (insertIdx >= 0) targetList.splice(insertIdx, 0, task);
      else targetList.push(task);
    } else {
      targetList.push(task);
    }

    const dbUpdates = [];
    targetList.forEach((t, i) => {
      t.sort_order = i + 1;
      dbUpdates.push({ id: t.id, category: newCatId, sort_order: i + 1 });
    });

    if (movedCategory) {
      const oldList = appState.tasks
        .filter(t => normalizeCategoryId(t.category) === oldCatId)
        .sort((a, b) => (Number(a.sort_order) || 999) - (Number(b.sort_order) || 999));
      oldList.forEach((t, i) => {
        t.sort_order = i + 1;
        dbUpdates.push({ id: t.id, category: oldCatId, sort_order: i + 1 });
      });
    }

    renderTasks();
    if (appState.mode === 'cloud' && supabase) {
      await Promise.all(dbUpdates.map(u =>
        supabase.from('zeyn_tasks').update({ category: u.category, sort_order: u.sort_order }).eq('id', u.id)
      ));
    } else {
      persistLocalData();
    }
    if (movedCategory) {
      showToast('Görev Taşındı', `"${task.title}" → ${getCategoryMeta(newCatId).name}`, 'success');
    }
  }

  // Strictly Admin-Only Task Deletion
  async function deleteTask(taskId) {
    if (!appState.currentUser?.is_admin) {
      showToast('Yetki Gerekli', 'Görev silme işlemi yalnızca Kafe Adminine açıktır.', 'danger');
      return;
    }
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
      if (appState.mode === 'cloud') {
        const { data } = await supabase.from('zeyn_tasks').insert({
          category: removed.category,
          sort_order: removed.sort_order || 0,
          title: removed.title,
          description: removed.description,
          frequency: removed.frequency,
          schedule_days: removed.schedule_days || null,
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
  // CHAT ENGINE (Clean + 02:00 AM New Day Divider + Admin Pin)
  // ============================================================
  async function sendChatMessage(text) {
    const clean = text.trim();
    if (!clean || !appState.currentUser) return;

    const msg = {
      id: (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : 'm-' + Date.now(),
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
    renderChat(true);
    triggerBackgroundPush(`Zeyn Coffee · ${msg.sender_name}`, msg.content);
  }

  async function deleteChatMessage(msgId) {
    const msg = appState.messages.find(m => m.id === msgId);
    if (!msg || !appState.currentUser) return;
    const isAdmin = !!appState.currentUser.is_admin;
    const isMine = msg.sender_name === appState.currentUser.name;
    if (!isAdmin && !isMine) return;

    appState.messages = appState.messages.filter(m => m.id !== msgId);
    if (appState.mode === 'cloud' && supabase) {
      await supabase.from('zeyn_messages').delete().eq('id', msgId);
    } else {
      persistLocalData();
    }
    renderChat();
    showToast('Mesaj Silindi', 'Sohbetten kaldırıldı.');
  }

  // ============================================================
  // STAFF MANAGEMENT (Self Profile/PIN + Admin Edit/Add/Delete)
  // ============================================================
  async function updateStaffMember(uid, patch) {
    const target = appState.staff.find(u => u.id === uid);
    if (!target || !appState.currentUser) return false;
    const isSelf = appState.currentUser.id === uid;
    const isAdmin = !!appState.currentUser.is_admin;
    if (!isSelf && !isAdmin) return false;

    const cleanPatch = {
      name: (patch.name ?? target.name).trim() || target.name,
      role_title: (patch.role_title ?? target.role_title).trim() || target.role_title,
      avatar_color: patch.avatar_color || target.avatar_color || '#A85328'
    };
    if (patch.pin && /^[0-9]{4}$/.test(String(patch.pin))) {
      cleanPatch.pin = String(patch.pin);
    }
    if (isAdmin && typeof patch.is_admin === 'boolean') {
      const adminCount = appState.staff.filter(u => u.is_admin).length;
      if (target.is_admin && !patch.is_admin && adminCount <= 1) {
        showToast('İşlem Engellendi', 'Sistemde en az 1 Kafe Admini kalmalıdır.', 'danger');
        return false;
      }
      cleanPatch.is_admin = patch.is_admin;
    }

    const oldName = target.name;
    Object.assign(target, cleanPatch);
    if (isSelf) {
      appState.currentUser = target;
    }

    // Keep shift standard name synced if employee renamed themselves
    if (oldName !== cleanPatch.name && appState.settings.shift_standard) {
      const std = cloneData(appState.settings.shift_standard);
      let changed = false;
      if (std.personAName === oldName) { std.personAName = cleanPatch.name; changed = true; }
      if (std.personBName === oldName) { std.personBName = cleanPatch.name; changed = true; }
      if (changed) await saveSetting('shift_standard', std);
    }

    if (appState.mode === 'cloud' && supabase) {
      const { error } = await supabase.from('zeyn_staff').update(cleanPatch).eq('id', uid);
      if (error) {
        showToast('Güncellenemedi', error.message, 'danger');
        return false;
      }
    } else {
      persistLocalData();
    }

    renderAll();
    renderLoginStaff();
    return true;
  }
  async function addStaffMember({ name, role_title, pin, is_admin }) {
    if (!appState.currentUser?.is_admin) return;
    const color = AVATAR_COLORS[appState.staff.length % AVATAR_COLORS.length];
    const userObj = {
      id: (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : 'u-' + Date.now(),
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
    showToast('Çalışan Eklendi', `${userObj.name} (PIN: ${userObj.pin})`, 'success');
    renderTeam();
    renderShiftSchedule();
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
    const bizToday = getTaskBusinessDate();
    const dueToday = appState.tasks.filter(t => isTaskDueOnDate(t, bizToday));
    const total = dueToday.length;
    const doneCount = dueToday.filter(t => !!getCompletion(t)).length;
    const left = Math.max(0, total - doneCount);
    const pct = total ? Math.round((doneCount / total) * 100) : 0;

    const circ = 163.36;
    document.getElementById('progress-ring-fg').style.strokeDashoffset = circ - (circ * pct) / 100;
    document.getElementById('hero-percent').textContent = `${pct}%`;

    const hr = new Date().getHours();
    const greet = hr < 12 ? 'Günaydın' : hr < 18 ? 'İyi vardiyalar' : 'İyi akşamlar';
    document.getElementById('hero-greeting').textContent = `${greet}, ${appState.currentUser.name}`;
    const dayStr = bizToday.toLocaleDateString('tr-TR', {
      weekday: 'long', day: 'numeric', month: 'long'
    });
    document.getElementById('hero-sub').textContent = `${dayStr} · Günlük yenileme 12:00`;

    document.getElementById('header-user-line').textContent =
      `${appState.currentUser.name} · ${appState.currentUser.is_admin ? 'Kafe Admini' : appState.currentUser.role_title}`;

    document.getElementById('stat-done').textContent = `${doneCount} / ${total}`;
    document.getElementById('stat-left').textContent = left;

    const bmTask = appState.tasks.find(t => t.frequency === 'bimonthly');
    const bmDone = bmTask && !!getCompletion(bmTask);
    const bmEl = document.getElementById('stat-bimonthly');
    bmEl.textContent = bmDone ? 'Tamamlandı' : 'Bekliyor';
    bmEl.style.color = bmDone ? 'var(--sage)' : 'var(--danger)';
  }

  function renderFilterPills() {
    const strip = document.getElementById('filter-pills');
    if (!strip) return;
    const isAdmin = !!appState.currentUser?.is_admin;
    const catBtn = document.getElementById('btn-open-categories');
    if (catBtn) catBtn.classList.toggle('hidden', !isAdmin);

    const cats = getCategories();
    const pills = [
      { key: 'all', label: 'Bugün' },
      { key: 'pending', label: 'Bekleyenler' },
      ...cats.map((c, idx) => ({ key: `cat:${c.id}`, label: `${idx + 1}. ${c.name}` })),
      { key: 'all_templates', label: 'Tüm Şablonlar' }
    ];

    if (!pills.some(p => p.key === appState.filter)) {
      appState.filter = 'all';
    }

    strip.innerHTML = pills.map(p => `
      <button type="button" class="filter-pill ${appState.filter === p.key ? 'active' : ''}" data-filter="${escapeHtml(p.key)}">${escapeHtml(p.label)}</button>
    `).join('');

    strip.querySelectorAll('.filter-pill').forEach(pill => {
      pill.onclick = () => {
        appState.filter = pill.dataset.filter;
        strip.querySelectorAll('.filter-pill').forEach(p => p.classList.toggle('active', p === pill));
        renderTasks();
      };
    });
  }

  function renderTasks() {
    const container = document.getElementById('task-list-container');
    const q = appState.search.trim().toLowerCase();
    const isAdmin = !!appState.currentUser?.is_admin;
    const bizToday = getTaskBusinessDate();
    const showAllTemplates = appState.filter === 'all_templates';

    const filtered = appState.tasks.filter(t => {
      const isDue = isTaskDueOnDate(t, bizToday);
      if (!showAllTemplates && !isDue) return false;
      const isDone = !!getCompletion(t);
      if (appState.filter === 'pending' && isDone) return false;
      if (appState.filter.startsWith('cat:')) {
        const targetCat = appState.filter.slice(4);
        if (normalizeCategoryId(t.category) !== targetCat) return false;
      }
      if (q && !t.title.toLowerCase().includes(q) && !t.description.toLowerCase().includes(q)) return false;
      return true;
    });

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="panel-card" style="text-align:center; padding:34px 20px;">
          <div style="color:var(--brand); margin-bottom:8px;">${ICONS.coffee}</div>
          <p style="font-weight:800; font-size:0.92rem;">Bu görünümde görev bulunamadı</p>
          <p style="font-size:0.79rem; color:var(--text-muted); margin-top:4px;">Haftalık görevler yalnızca günü geldiğinde görünür; tüm görevleri görmek için "Tüm Şablonlar" filtresini seçin.</p>
        </div>
      `;
      return;
    }

    const cats = getCategories();
    let html = '';

    cats.forEach((catObj, catIdx) => {
      const items = filtered
        .filter(t => normalizeCategoryId(t.category) === catObj.id)
        .sort((a, b) => (Number(a.sort_order) || 999) - (Number(b.sort_order) || 999));

      if (!items.length) return;
      const cat = getCategoryMeta(catObj.id);
      const doneCnt = items.filter(t => !!getCompletion(t)).length;
      const pct = Math.round((doneCnt / items.length) * 100);

      html += `
        <div class="cat-section" data-cat-section="${escapeHtml(catObj.id)}">
          <div class="cat-header">
            <div class="cat-title-wrap">
              ${isAdmin ? `<button type="button" class="drag-handle cat-drag-handle" data-drag-cat="${escapeHtml(catObj.id)}" title="Kategoriyi sürükleyerek sırala" aria-label="Kategoriyi sürükle">${ICONS.grip}</button>` : ''}
              <span class="cat-icon-badge">${cat.icon}</span>
              <h3 class="cat-title">${catIdx + 1}. ${escapeHtml(cat.name)}</h3>
            </div>
            <div class="cat-progress">
              <span class="tabular" style="font-size:0.75rem; font-weight:700; color:var(--text-muted);">${doneCnt}/${items.length}</span>
              <div class="cat-bar"><div class="cat-bar-fill" style="width:${pct}%"></div></div>
            </div>
          </div>
          <div class="cat-tasks-wrap" data-cat-tasks="${escapeHtml(catObj.id)}">
            ${items.map(t => {
              const comp = getCompletion(t);
              const done = !!comp;
              const fm = formatTaskFreqBadge(t);
              const isDue = isTaskDueOnDate(t, bizToday);
              return `
                <div class="task-row ${done ? 'done' : ''}" data-task-id="${t.id}" data-task-cat="${escapeHtml(catObj.id)}">
                  ${isAdmin ? `<button type="button" class="drag-handle task-drag-handle" data-drag-task="${t.id}" title="Basılı tutup sürükleyerek taşı" aria-label="Görevi sürükleyerek taşı">${ICONS.grip}</button>` : ''}
                  <button type="button" class="check-btn ${done ? 'checked' : ''}" data-toggle="${t.id}" aria-label="${escapeHtml(t.title)} tamamla">
                    <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  </button>
                  <div class="task-body" data-toggle-body="${t.id}">
                    <div class="task-top">
                      <span class="task-title">${escapeHtml(t.title)}</span>
                      <span class="freq-badge ${fm.cls}">${escapeHtml(fm.label)}</span>
                      ${!isDue && showAllTemplates ? '<span class="freq-badge">Bugün Planlı Değil</span>' : ''}
                      ${t.urgent ? '<span class="urgent-badge">Acil</span>' : ''}
                    </div>
                    <p class="task-desc">${escapeHtml(t.description)}</p>
                    ${done ? `<div class="task-meta">${ICONS.check}<span>${escapeHtml(comp.completed_by)} &middot; ${fmtTime(comp.completed_at)}</span></div>` : ''}
                  </div>
                  <div class="task-actions">
                    <button type="button" class="task-mini-btn" data-mention="${t.id}" title="Sohbette paylaş">${ICONS.chat}</button>
                    ${isAdmin ? `<button type="button" class="task-mini-btn" data-edit-task="${t.id}" title="Görevi düzenle">${ICONS.edit}</button>` : ''}
                    ${isAdmin ? `<button type="button" class="task-mini-btn del" data-delete="${t.id}" title="Görevi sil (Admin)">${ICONS.trash}</button>` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    });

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
    container.querySelectorAll('[data-edit-task]').forEach(btn => {
      btn.onclick = () => openTaskModal(btn.dataset.editTask);
    });
    container.querySelectorAll('[data-mention]').forEach(btn => {
      btn.onclick = () => {
        const t = appState.tasks.find(x => x.id === btn.dataset.mention);
        if (!t) return;
        const done = !!getCompletion(t);
        sendChatMessage(`Görev notu: "${t.title}" (${done ? 'Tamamlandı' : 'Bekliyor'})`);
        showToast('Sohbete Paylaşıldı', t.title);
      };
    });

    if (isAdmin) {
      initDragHandlers(container);
    }
  }

  // Direct Touch & Mouse Drag-Handle Engine (Tasks + Categories)
  function initDragHandlers(container) {
    // 1. TASK DRAG (Intra-category & Cross-category)
    container.querySelectorAll('[data-drag-task]').forEach(handle => {
      handle.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();

        const taskId = handle.dataset.dragTask;
        const row = handle.closest('.task-row');
        if (!row) return;

        const rect = row.getBoundingClientRect();
        const offsetY = e.clientY - rect.top;

        const ghost = row.cloneNode(true);
        ghost.classList.add('drag-ghost');
        ghost.style.left = `${rect.left}px`;
        ghost.style.top = `${rect.top}px`;
        ghost.style.width = `${rect.width}px`;
        document.body.appendChild(ghost);

        row.classList.add('dragging-source');

        const indicator = document.createElement('div');
        indicator.className = 'drop-indicator';

        let dropTargetCat = row.dataset.taskCat;
        let dropBeforeTaskId = null;
        let scrollRaf = null;
        let lastClientY = e.clientY;

        try { handle.setPointerCapture(e.pointerId); } catch {}

        const updateDropPosition = (clientY) => {
          ghost.style.top = `${clientY - offsetY}px`;
          const sections = Array.from(container.querySelectorAll('.cat-section'));
          sections.forEach(s => s.classList.remove('drag-over-cat'));

          let activeSection = null;
          let minSecDist = Infinity;
          for (const sec of sections) {
            const sr = sec.getBoundingClientRect();
            if (clientY >= sr.top && clientY <= sr.bottom) {
              activeSection = sec;
              break;
            }
            const dist = Math.min(Math.abs(clientY - sr.top), Math.abs(clientY - sr.bottom));
            if (dist < minSecDist) {
              minSecDist = dist;
              activeSection = sec;
            }
          }
          if (!activeSection) return;

          activeSection.classList.add('drag-over-cat');
          dropTargetCat = activeSection.dataset.catSection;
          const wrap = activeSection.querySelector('.cat-tasks-wrap');
          const rows = Array.from(wrap.querySelectorAll('.task-row')).filter(r => r !== row);

          let inserted = false;
          dropBeforeTaskId = null;
          for (const r of rows) {
            const rr = r.getBoundingClientRect();
            if (clientY < rr.top + rr.height / 2) {
              wrap.insertBefore(indicator, r);
              dropBeforeTaskId = r.dataset.taskId;
              inserted = true;
              break;
            }
          }
          if (!inserted) {
            wrap.appendChild(indicator);
            dropBeforeTaskId = null;
          }
        };

        const autoScrollLoop = () => {
          const edge = 72;
          if (lastClientY < edge) window.scrollBy(0, -10);
          else if (lastClientY > window.innerHeight - edge) window.scrollBy(0, 10);
          scrollRaf = requestAnimationFrame(autoScrollLoop);
        };
        scrollRaf = requestAnimationFrame(autoScrollLoop);
        updateDropPosition(e.clientY);

        const onMove = (ev) => {
          ev.preventDefault();
          lastClientY = ev.clientY;
          updateDropPosition(ev.clientY);
        };

        const cleanup = (commit) => {
          cancelAnimationFrame(scrollRaf);
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onCancel);
          ghost.remove();
          indicator.remove();
          row.classList.remove('dragging-source');
          container.querySelectorAll('.cat-section').forEach(s => s.classList.remove('drag-over-cat'));
          if (commit && dropTargetCat) {
            dropTaskAt(taskId, dropTargetCat, dropBeforeTaskId);
          }
        };

        const onUp = () => cleanup(true);
        const onCancel = () => cleanup(false);

        window.addEventListener('pointermove', onMove, { passive: false });
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onCancel);
      });
    });

    // 2. CATEGORY DRAG (Reorder Categories directly on main screen)
    container.querySelectorAll('[data-drag-cat]').forEach(handle => {
      handle.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();

        const catId = handle.dataset.dragCat;
        const section = handle.closest('.cat-section');
        const header = section?.querySelector('.cat-header');
        if (!section || !header) return;

        const rect = header.getBoundingClientRect();
        const offsetY = e.clientY - rect.top;

        const ghost = header.cloneNode(true);
        ghost.classList.add('drag-ghost');
        ghost.style.left = `${rect.left}px`;
        ghost.style.top = `${rect.top}px`;
        ghost.style.width = `${rect.width}px`;
        document.body.appendChild(ghost);

        section.classList.add('dragging-source');

        const indicator = document.createElement('div');
        indicator.className = 'drop-indicator';
        indicator.style.margin = '6px 0';

        let targetBeforeCatId = null;

        try { handle.setPointerCapture(e.pointerId); } catch {}

        const updateCatDrop = (clientY) => {
          ghost.style.top = `${clientY - offsetY}px`;
          const sections = Array.from(container.querySelectorAll('.cat-section')).filter(s => s !== section);
          let placed = false;
          targetBeforeCatId = null;
          for (const sec of sections) {
            const sr = sec.getBoundingClientRect();
            if (clientY < sr.top + sr.height / 2) {
              container.insertBefore(indicator, sec);
              targetBeforeCatId = sec.dataset.catSection;
              placed = true;
              break;
            }
          }
          if (!placed) {
            container.appendChild(indicator);
            targetBeforeCatId = null;
          }
        };

        updateCatDrop(e.clientY);

        const onMove = (ev) => {
          ev.preventDefault();
          updateCatDrop(ev.clientY);
        };

        const cleanup = async (commit) => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onCancel);
          ghost.remove();
          indicator.remove();
          section.classList.remove('dragging-source');

          if (commit) {
            const next = cloneData(getCategories());
            const fromIdx = next.findIndex(c => c.id === catId);
            if (fromIdx === -1) return;
            const [moved] = next.splice(fromIdx, 1);
            if (targetBeforeCatId) {
              const toIdx = next.findIndex(c => c.id === targetBeforeCatId);
              if (toIdx >= 0) next.splice(toIdx, 0, moved);
              else next.push(moved);
            } else {
              next.push(moved);
            }
            await saveCategories(next);
          }
        };

        const onUp = () => cleanup(true);
        const onCancel = () => cleanup(false);

        window.addEventListener('pointermove', onMove, { passive: false });
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onCancel);
      });
    });
  }

  function renderChat(animateLatest = false) {
    const me = appState.currentUser?.name;
    const isAdmin = !!appState.currentUser?.is_admin;

    let html = '';
    let lastDayKey = null;

    appState.messages.forEach(m => {
      const dayKey = getCafeDayKey(m.created_at);
      if (dayKey !== lastDayKey) {
        html += `<div class="day-divider"><span>${escapeHtml(formatCafeDayLabel(dayKey))}</span></div>`;
        lastDayKey = dayKey;
      }
      const mine = m.sender_name === me;
      const canDel = mine || isAdmin;
      html += `
        <div class="msg-wrap ${mine ? 'mine' : 'other'}" data-msg-id="${m.id}">
          <div class="msg-head">
            <strong style="color:var(--text);">${escapeHtml(m.sender_name)}</strong>
            <span>${fmtTime(m.created_at)}</span>
            ${isAdmin ? `<button type="button" class="msg-pin-btn" data-pin-msg="${escapeHtml(m.content)}" title="Bu mesajı başa sabitle">${ICONS.pin}</button>` : ''}
            ${canDel ? `<button type="button" class="msg-del-btn" data-del-msg="${m.id}" title="Mesajı sil">${ICONS.trash}</button>` : ''}
          </div>
          <div class="msg-bubble">${escapeHtml(m.content)}</div>
        </div>
      `;
    });

    ['dock-chat-messages', 'full-chat-messages'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.innerHTML = html;
      el.scrollTop = el.scrollHeight;
      if (animateLatest && el.lastElementChild) {
        spring(el.lastElementChild, { opacity: [0, 1], y: [8, 0], scale: [0.97, 1] }, { duration: 0.24 });
      }
      if (isAdmin) {
        el.querySelectorAll('[data-pin-msg]').forEach(btn => {
          btn.onclick = () => savePinnedNotice({ id: null, type: 'duyuru', text: btn.dataset.pinMsg });
        });
      }
      el.querySelectorAll('[data-del-msg]').forEach(btn => {
        btn.onclick = () => deleteChatMessage(btn.dataset.delMsg);
      });
    });

    ['nav-chat-badge', 'dock-chat-badge'].forEach(id => {
      const b = document.getElementById(id);
      if (!b) return;
      if (appState.unreadChat > 0) {
        b.textContent = appState.unreadChat;
        b.classList.remove('hidden');
      } else {
        b.classList.add('hidden');
      }
    });
  }

  function getRoutineTasksForDate(date) {
    return appState.tasks.filter(t => isTaskDueOnDate(t, date));
  }

  function renderCalendar() {
    const months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
    document.getElementById('cal-title').textContent = `${months[appState.calMonth]} ${appState.calYear}`;

    const first = new Date(appState.calYear, appState.calMonth, 1);
    const last = new Date(appState.calYear, appState.calMonth + 1, 0);
    const offset = (first.getDay() + 6) % 7;
    const todayStr = getTaskBusinessDate().toDateString();
    const selStr = appState.selectedDate.toDateString();

    let html = '';
    for (let i = 0; i < offset; i++) html += `<div class="cal-cell empty"></div>`;

    for (let d = 1; d <= last.getDate(); d++) {
      const dt = new Date(appState.calYear, appState.calMonth, d);
      const list = getRoutineTasksForDate(dt);
      const hasW12 = list.some(t => t.frequency === 'weekly12' || (getTaskScheduleDays(t).length > 1));
      const hasW1 = list.some(t => t.frequency === 'weekly1' || t.frequency === 'weekly_day' || (getTaskScheduleDays(t).length === 1));
      const hasBi = list.some(t => t.frequency === 'bimonthly');
      const isToday = dt.toDateString() === todayStr;
      const isSel = dt.toDateString() === selStr;

      const tintCls = hasBi ? 'has-bi' : hasW1 ? 'has-w1' : hasW12 ? 'has-w12' : '';

      html += `
        <button type="button" class="cal-cell ${tintCls} ${isToday ? 'today' : ''} ${isSel ? 'selected' : ''}" data-day="${d}">
          <span class="tabular" style="font-size:0.82rem; font-weight:800;">${d}</span>
          <div class="cal-dots">
            <span class="cal-dot" style="background:var(--cal-daily);"></span>
            ${hasW12 ? '<span class="cal-dot" style="background:var(--cal-weekly12);"></span>' : ''}
            ${hasW1 ? '<span class="cal-dot" style="background:var(--cal-weekly1);"></span>' : ''}
            ${hasBi ? '<span class="cal-dot" style="background:var(--cal-bimonthly);"></span>' : ''}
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

    const tasks = getRoutineTasksForDate(appState.selectedDate);
    const priority = { bimonthly: 0, weekly1: 1, weekly_day: 1, weekly12: 2, custom: 3, daily: 4 };
    tasks.sort((a, b) => (priority[a.frequency] ?? 9) - (priority[b.frequency] ?? 9));

    document.getElementById('cal-agenda-title').textContent = appState.selectedDate.toLocaleDateString('tr-TR', {
      weekday: 'long', day: 'numeric', month: 'long'
    });
    document.getElementById('cal-agenda-sub').textContent = `${tasks.length} planlı rutin görev`;

    document.getElementById('cal-agenda-list').innerHTML = tasks.map(t => {
      const fm = formatTaskFreqBadge(t);
      const comp = getCompletion(t, appState.selectedDate, true);
      const cat = getCategoryMeta(t.category);
      return `
        <div style="padding:10px 12px; border-radius:12px; background:var(--bg); border:1px solid var(--border); display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div style="min-width:0;">
            <div style="font-size:0.83rem; font-weight:700; display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
              <span style="color:var(--brand); display:inline-flex;">${cat.icon}</span>
              <span>${escapeHtml(t.title)}</span>
              ${comp ? `<span style="color:var(--sage); display:inline-flex;">${ICONS.check}</span>` : ''}
            </div>
            <div style="font-size:0.74rem; color:var(--text-muted); margin-top:2px;">${escapeHtml(t.description)}</div>
          </div>
          <span class="freq-badge ${fm.cls}" style="flex-shrink:0;">${escapeHtml(fm.label)}</span>
        </div>
      `;
    }).join('');
  }

  let mySelectedColor = '#A85328';
  let editSelectedColor = '#A85328';

  function renderColorSwatches(containerId, activeColor, onSelect) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = AVATAR_COLORS.map(hex => `
      <button type="button" class="swatch-btn ${hex.toLowerCase() === String(activeColor || '').toLowerCase() ? 'selected' : ''}"
        style="background:${hex};" data-color="${hex}" aria-label="Renk ${hex}"></button>
    `).join('');
    el.querySelectorAll('[data-color]').forEach(btn => {
      btn.onclick = () => {
        onSelect(btn.dataset.color);
        renderColorSwatches(containerId, btn.dataset.color, onSelect);
      };
    });
  }

  function openEditUserModal(uid) {
    if (!appState.currentUser?.is_admin) return;
    const u = appState.staff.find(s => s.id === uid);
    if (!u) return;
    document.getElementById('edit-user-id').value = u.id;
    document.getElementById('edit-user-name').value = u.name;
    document.getElementById('edit-user-role').value = u.role_title;
    document.getElementById('edit-user-pin').value = u.pin;
    document.getElementById('edit-user-admin').checked = !!u.is_admin;
    editSelectedColor = u.avatar_color || AVATAR_COLORS[0];
    renderColorSwatches('edit-user-swatches', editSelectedColor, (c) => { editSelectedColor = c; });
    openModal('modal-edit-user');
    document.getElementById('edit-user-name').focus();
  }

  // ============================================================
  // KOLI BAZLI GÜNCEL STOK TAKİBİ (Inventory + Auto Low-Stock Alert)
  // ============================================================
  function fireLowStockBotAlert(item, prevQty) {
    const qty = Number(item.quantity || 0);
    const threshold = Number(item.low_threshold ?? 1);
    if (qty > threshold || qty >= prevQty) return;

    const upc = Number(item.units_per_case || 1);
    const totalUnits = qty * upc;
    const cLbl = item.case_label || 'Koli';
    const uLbl = item.unit_label || 'adet';
    const actor = appState.currentUser?.name || 'Ekip';

    const title = qty === 0
      ? `<b>STOK TÜKENDİ · ${escapeHtml(item.name)}</b>`
      : `<b>KRİTİK STOK UYARISI · ${escapeHtml(item.name)}</b>`;

    const detail = qty === 0
      ? `Stokta <b>0 ${escapeHtml(cLbl)}</b> kaldı! Acil sipariş gerekiyor.`
      : `Stokta sadece <b>${qty} ${escapeHtml(cLbl)}</b> kaldı!\nToplam kalan: <b>${totalUnits} ${escapeHtml(uLbl)}</b> <i>(1 ${escapeHtml(cLbl)} = ${upc} ${escapeHtml(uLbl)})</i>`;

    triggerTelegram('stock_low', `${title}\n${detail}\nGüncelleyen: ${escapeHtml(actor)}`, true);
    showToast(
      qty === 0 ? 'Stok Tükendi' : 'Kritik Stok Uyarısı',
      `${item.name}: ${qty} ${cLbl} kaldı (Toplam ${totalUnits} ${uLbl}).`,
      'danger'
    );
  }

  async function adjustStock(itemId, delta) {
    if (!appState.currentUser) return;
    const item = appState.inventory.find(i => i.id === itemId);
    if (!item) return;
    const prevQty = Number(item.quantity || 0);
    const nextQty = Math.max(0, prevQty + delta);
    if (nextQty === prevQty) return;

    item.quantity = nextQty;
    item.updated_by = appState.currentUser.name;
    item.updated_at = new Date().toISOString();
    playTone('check');
    renderStock();

    if (appState.mode === 'cloud' && supabase) {
      const { error } = await supabase
        .from('zeyn_inventory')
        .update({ quantity: nextQty, updated_by: item.updated_by, updated_at: item.updated_at })
        .eq('id', itemId);
      if (error) {
        showToast('Stok Güncellenemedi', error.message, 'danger');
      }
    } else {
      persistLocalData();
    }

    fireLowStockBotAlert(item, prevQty);
  }

  async function saveStockItem({ id, name, case_label, units_per_case, unit_label, quantity, low_threshold }) {
    if (!appState.currentUser?.is_admin) {
      showToast('Yetki Gerekli', 'Stok ürünü ekleme/düzenleme yalnızca Kafe Adminine açıktır.', 'danger');
      return;
    }
    const cleanName = name.trim();
    if (!cleanName) return;
    const cleanCase = (case_label || 'Koli').trim() || 'Koli';
    const upc = Math.max(1, parseInt(units_per_case, 10) || 1);
    const qty = Math.max(0, parseInt(quantity, 10) || 0);
    const thresh = Math.max(0, parseInt(low_threshold, 10) ?? 1);
    const uLbl = (unit_label || 'adet').trim() || 'adet';
    const nowIso = new Date().toISOString();

    if (id) {
      const existing = appState.inventory.find(i => i.id === id);
      if (!existing) return;
      const prevQty = Number(existing.quantity || 0);
      const patch = {
        name: cleanName,
        case_label: cleanCase,
        units_per_case: upc,
        unit_label: uLbl,
        quantity: qty,
        low_threshold: thresh,
        updated_by: appState.currentUser.name,
        updated_at: nowIso
      };
      Object.assign(existing, patch);
      if (appState.mode === 'cloud' && supabase) {
        const { error } = await supabase.from('zeyn_inventory').update(patch).eq('id', id);
        if (error) { showToast('Güncellenemedi', error.message, 'danger'); return; }
      } else {
        persistLocalData();
      }
      renderStock();
      showToast('Stok Güncellendi', cleanName, 'success');
      fireLowStockBotAlert(existing, prevQty);
      return;
    }

    const maxOrder = appState.inventory.reduce((mx, i) => Math.max(mx, Number(i.sort_order) || 0), 0);
    const newItem = {
      id: (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : 'inv-' + Date.now(),
      name: cleanName,
      case_label: cleanCase,
      units_per_case: upc,
      unit_label: uLbl,
      quantity: qty,
      low_threshold: thresh,
      sort_order: maxOrder + 1,
      updated_by: appState.currentUser.name,
      updated_at: nowIso
    };

    if (appState.mode === 'cloud' && supabase) {
      const { data, error } = await supabase.from('zeyn_inventory').insert({
        name: newItem.name,
        case_label: newItem.case_label,
        units_per_case: newItem.units_per_case,
        unit_label: newItem.unit_label,
        quantity: newItem.quantity,
        low_threshold: newItem.low_threshold,
        sort_order: newItem.sort_order,
        updated_by: newItem.updated_by,
        updated_at: newItem.updated_at
      }).select().single();
      if (error) { showToast('Eklenemedi', error.message, 'danger'); return; }
      if (data && !appState.inventory.some(i => i.id === data.id)) appState.inventory.push(data);
    } else {
      appState.inventory.push(newItem);
      persistLocalData();
    }
    renderStock();
    showToast('Stok Ürünü Eklendi', cleanName, 'success');
  }

  async function deleteStockItem(itemId) {
    if (!appState.currentUser?.is_admin) return;
    const idx = appState.inventory.findIndex(i => i.id === itemId);
    if (idx === -1) return;
    const removed = appState.inventory[idx];
    appState.inventory.splice(idx, 1);
    if (appState.mode === 'cloud' && supabase) {
      await supabase.from('zeyn_inventory').delete().eq('id', itemId);
    } else {
      persistLocalData();
    }
    renderStock();
    showToast('Ürün Silindi', `"${removed.name}" stok listesinden kaldırıldı.`, 'danger');
  }

  function openStockModal(editId = null) {
    if (!appState.currentUser?.is_admin) return;
    const existing = editId ? appState.inventory.find(i => i.id === editId) : null;
    document.getElementById('modal-stock-title').textContent = existing ? 'Stok Ürününü Düzenle' : 'Yeni Stok Ürünü Ekle';
    document.getElementById('btn-submit-stock').textContent = existing ? 'Değişiklikleri Kaydet' : 'Ürünü Kaydet';
    document.getElementById('stock-edit-id').value = existing ? existing.id : '';
    document.getElementById('stock-name-in').value = existing ? existing.name : '';
    document.getElementById('stock-case-label-in').value = existing ? (existing.case_label || 'Koli') : 'Koli';
    document.getElementById('stock-qty-in').value = existing ? Number(existing.quantity || 0) : 3;
    document.getElementById('stock-upc-in').value = existing ? Number(existing.units_per_case || 1) : 24;
    document.getElementById('stock-unit-in').value = existing ? (existing.unit_label || 'adet') : 'adet';
    document.getElementById('stock-threshold-in').value = existing ? Number(existing.low_threshold ?? 1) : 1;
    openModal('modal-stock');
    document.getElementById('stock-name-in').focus();
  }

  function renderStock() {
    const grid = document.getElementById('stock-grid');
    if (!grid) return;
    const isAdmin = !!appState.currentUser?.is_admin;
    const items = [...(appState.inventory || [])].sort((a, b) => (Number(a.sort_order) || 999) - (Number(b.sort_order) || 999));

    const addBtn = document.getElementById('btn-add-stock');
    const repBtn = document.getElementById('btn-stock-tg-report');
    if (addBtn) addBtn.classList.toggle('hidden', !isAdmin);
    if (repBtn) repBtn.classList.toggle('hidden', !isAdmin);

    const totalCases = items.reduce((s, it) => s + Number(it.quantity || 0), 0);
    const totalUnits = items.reduce((s, it) => s + (Number(it.quantity || 0) * Number(it.units_per_case || 1)), 0);
    const lowItems = items.filter(it => Number(it.quantity || 0) <= Number(it.low_threshold ?? 1));

    const casesEl = document.getElementById('stock-kpi-cases');
    const prodsEl = document.getElementById('stock-kpi-products');
    const unitsEl = document.getElementById('stock-kpi-units');
    const lowEl = document.getElementById('stock-kpi-low');
    const lowSubEl = document.getElementById('stock-kpi-low-sub');

    if (casesEl) casesEl.textContent = `${totalCases} Koli`;
    if (prodsEl) prodsEl.textContent = `${items.length} ürün takip ediliyor`;
    if (unitsEl) unitsEl.textContent = totalUnits.toLocaleString('tr-TR');
    if (lowEl) {
      lowEl.textContent = lowItems.length ? `${lowItems.length} Ürün` : 'Tamam';
      lowEl.style.color = lowItems.length ? 'var(--danger)' : 'var(--sage)';
    }
    if (lowSubEl) {
      lowSubEl.textContent = lowItems.length ? 'Sipariş verilmesi gerekiyor' : 'Tüm stoklar yeterli seviyede';
    }

    // Update nav & mobile dock critical stock badges
    ['nav-stock-badge', 'dock-stock-badge'].forEach(id => {
      const b = document.getElementById(id);
      if (!b) return;
      if (lowItems.length > 0) {
        b.textContent = lowItems.length;
        b.classList.remove('hidden');
      } else {
        b.classList.add('hidden');
      }
    });

    // Critical alert banner
    const alertEl = document.getElementById('stock-alert-strip');
    if (alertEl) {
      if (lowItems.length > 0) {
        alertEl.classList.remove('hidden');
        const listStr = lowItems.map(it => {
          const qty = Number(it.quantity || 0);
          const total = qty * Number(it.units_per_case || 1);
          return `<strong>${escapeHtml(it.name)}</strong> (${qty} ${escapeHtml(it.case_label || 'Koli')} · ${total} ${escapeHtml(it.unit_label || 'adet')})`;
        }).join(', ');
        alertEl.innerHTML = `
          <span style="flex-shrink:0; margin-top:1px;">${ICONS.alertTri}</span>
          <div><strong>Kritik Stok (Sipariş Gerekli):</strong> ${listStr}</div>
        `;
      } else {
        alertEl.classList.add('hidden');
        alertEl.innerHTML = '';
      }
    }

    if (!items.length) {
      grid.innerHTML = `
        <div class="panel-card" style="text-align:center; padding:34px 20px; grid-column:1/-1;">
          <div style="color:var(--brand); margin-bottom:8px;">${ICONS.box}</div>
          <p style="font-weight:800;">Henüz stok ürünü eklenmedi</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = items.map(it => {
      const qty = Number(it.quantity || 0);
      const upc = Number(it.units_per_case || 1);
      const thresh = Number(it.low_threshold ?? 1);
      const total = qty * upc;
      const cLbl = it.case_label || 'Koli';
      const uLbl = it.unit_label || 'adet';
      const isEmpty = qty === 0;
      const isLow = !isEmpty && qty <= thresh;
      const statusCls = isEmpty ? 'bimonthly' : isLow ? 'weekly1' : 'daily';
      const statusTxt = isEmpty ? 'Tükendi' : isLow ? `Kritik · ${qty} ${cLbl}` : 'Yeterli';
      const fillPct = Math.min(100, Math.round((qty / Math.max(4, thresh + 3)) * 100));

      return `
        <div class="stock-card ${isEmpty ? 'is-empty' : isLow ? 'is-low' : ''}" data-stock-id="${it.id}">
          <div class="stock-card-top">
            <div style="min-width:0;">
              <div class="stock-card-name">${escapeHtml(it.name)}</div>
              <span class="stock-sub-pill tabular">1 ${escapeHtml(cLbl)} = ${upc} ${escapeHtml(uLbl)}</span>
            </div>
            <span class="freq-badge ${statusCls}" style="flex-shrink:0;">${escapeHtml(statusTxt)}</span>
          </div>

          <div class="stock-meter-box">
            <div class="stock-stepper">
              <button type="button" class="stock-step-btn" data-stock-dec="${it.id}" ${qty <= 0 ? 'disabled' : ''} aria-label="1 koli azalt">${ICONS.minus}</button>
              <div class="stock-qty-display">
                <div class="stock-qty-num tabular">${qty}</div>
                <div class="stock-qty-unit">${escapeHtml(cLbl)}</div>
              </div>
              <button type="button" class="stock-step-btn" data-stock-inc="${it.id}" aria-label="1 koli artır">${ICONS.plus}</button>
            </div>

            <div class="stock-total-box">
              <div class="stock-total-val tabular">Toplam: ${total.toLocaleString('tr-TR')} ${escapeHtml(uLbl)}</div>
              <div class="stock-total-formula tabular">${qty} ${escapeHtml(cLbl.toLowerCase())} × ${upc} ${escapeHtml(uLbl)}</div>
            </div>
          </div>

          <div class="stock-bar"><div class="stock-bar-fill" style="width:${fillPct}%"></div></div>

          <div class="stock-card-foot">
            <span>${escapeHtml(it.updated_by || 'Ekip')}${it.updated_at ? ' &middot; ' + fmtTime(it.updated_at) : ''}</span>
            ${isAdmin ? `
              <div style="display:flex; gap:4px;">
                <button type="button" class="task-mini-btn" data-stock-edit="${it.id}" title="Ürünü ve koli içi adedi düzenle">${ICONS.edit}</button>
                <button type="button" class="task-mini-btn del" data-stock-del="${it.id}" title="Ürünü sil">${ICONS.trash}</button>
              </div>
            ` : ''}
          </div>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('[data-stock-dec]').forEach(btn => {
      btn.onclick = () => adjustStock(btn.dataset.stockDec, -1);
    });
    grid.querySelectorAll('[data-stock-inc]').forEach(btn => {
      btn.onclick = () => adjustStock(btn.dataset.stockInc, +1);
    });
    grid.querySelectorAll('[data-stock-edit]').forEach(btn => {
      btn.onclick = () => openStockModal(btn.dataset.stockEdit);
    });
    grid.querySelectorAll('[data-stock-del]').forEach(btn => {
      btn.onclick = () => deleteStockItem(btn.dataset.stockDel);
    });
  }

  // ============================================================
  // TELEGRAM BOT AUTO-NOTIFICATIONS (Admin Managed)
  // ============================================================
  function getTelegramConfig() {
    const raw = appState.settings.telegram_config;
    if (raw && typeof raw === 'object') {
      return {
        enabled: !!raw.enabled,
        botToken: String(raw.botToken || '').trim(),
        autoReport15: raw.autoReport15 !== false,
        onStockLow: raw.onStockLow !== false,
        onTaskDone: raw.onTaskDone !== false,
        onTaskAdded: !!raw.onTaskAdded,
        onPinned: !!raw.onPinned,
        chats: Array.isArray(raw.chats) ? raw.chats : []
      };
    }
    return { enabled: false, botToken: '', autoReport15: true, onStockLow: true, onTaskDone: true, onTaskAdded: false, onPinned: false, chats: [] };
  }

  async function triggerTelegram(eventType, text, html = false) {
    if (appState.mode !== 'cloud' || !supabase) return;
    const cfg = getTelegramConfig();
    if (!cfg.enabled || !cfg.botToken || !cfg.chats.length) return;
    if (eventType === 'stock_low' && !cfg.onStockLow) return;
    if (eventType === 'task_done' && !cfg.onTaskDone) return;
    if (eventType === 'task_added' && !cfg.onTaskAdded) return;
    if (eventType === 'pinned' && !cfg.onPinned) return;
    try {
      await supabase.functions.invoke('send-telegram', {
        body: { text, eventType, html }
      });
    } catch {}
  }

  function renderTelegramCard() {
    const card = document.getElementById('admin-telegram-card');
    if (!card) return;
    const isAdmin = !!appState.currentUser?.is_admin;
    card.classList.toggle('hidden', !isAdmin);
    if (!isAdmin) return;

    const cfg = getTelegramConfig();
    const pill = document.getElementById('tg-status-pill');
    if (cfg.enabled && cfg.botToken && cfg.chats.length > 0) {
      pill.textContent = `Aktif · ${cfg.chats.length} sohbet`;
      pill.className = 'freq-badge daily';
    } else if (cfg.botToken && cfg.chats.length > 0) {
      pill.textContent = 'Duraklatıldı';
      pill.className = 'freq-badge';
    } else {
      pill.textContent = 'Kapalı';
      pill.className = 'freq-badge';
    }

    document.getElementById('tg-enabled-in').checked = cfg.enabled;
    const auto15El = document.getElementById('tg-auto15-in');
    if (auto15El) auto15El.checked = cfg.autoReport15;
    const stockLowEl = document.getElementById('tg-on-stock-low-in');
    if (stockLowEl) stockLowEl.checked = cfg.onStockLow;
    document.getElementById('tg-on-done-in').checked = cfg.onTaskDone;
    document.getElementById('tg-on-added-in').checked = cfg.onTaskAdded;
    document.getElementById('tg-on-pinned-in').checked = cfg.onPinned;

    const tokenIn = document.getElementById('tg-token-in');
    if (tokenIn && document.activeElement !== tokenIn) {
      tokenIn.value = cfg.botToken || '';
    }

    const listEl = document.getElementById('tg-chats-list');
    if (!cfg.chats.length) {
      listEl.innerHTML = `<p style="font-size:0.76rem; color:var(--text-soft);">Henüz bağlı Telegram sohbeti veya grubu yok. Bot Token'ı kaydedip "Sohbeti / Grubu Otomatik Bul" butonuna basın.</p>`;
    } else {
      listEl.innerHTML = cfg.chats.map((c, idx) => `
        <div class="user-row" style="padding:9px 11px;">
          <div style="min-width:0;">
            <div style="font-size:0.83rem; font-weight:800;">${escapeHtml(c.name || 'Sohbet')}</div>
            <div class="tabular" style="font-size:0.73rem; color:var(--text-muted);">ID: ${escapeHtml(c.chat_id)}${c.type ? ' &middot; ' + escapeHtml(c.type === 'private' ? 'Özel Mesaj' : 'Grup') : ''}</div>
          </div>
          <div style="display:flex; gap:5px; flex-shrink:0;">
            <button type="button" class="btn-secondary" style="padding:5px 9px; font-size:0.74rem;" data-tg-test="${idx}">Test</button>
            <button type="button" class="btn-danger-soft" style="padding:5px 9px; font-size:0.74rem;" data-tg-del="${idx}">Sil</button>
          </div>
        </div>
      `).join('');

      listEl.querySelectorAll('[data-tg-test]').forEach(btn => {
        btn.onclick = async () => {
          const c = cfg.chats[Number(btn.dataset.tgTest)];
          if (!c || !cfg.botToken) return;
          if (appState.mode !== 'cloud' || !supabase) {
            showToast('Bulut Gerekli', 'Telegram gönderimi için Bulut Canlı bağlantısı gerekir.', 'danger');
            return;
          }
          showToast('Gönderiliyor', `${c.name || c.chat_id} sohbetine test mesajı gönderiliyor...`);
          const { data, error } = await supabase.functions.invoke('send-telegram', {
            body: {
              mode: 'test',
              botToken: cfg.botToken,
              chatId: c.chat_id,
              text: `<b>Zeyn Coffee</b> · Telegram bot bağlantısı aktif! (${escapeHtml(c.name || 'Ekip')})`
            }
          });
          if (!error && data?.sent > 0) {
            showToast('Telegram Gönderildi', `${c.name || c.chat_id} sohbetine test mesajı ulaştı.`, 'success');
          } else {
            showToast('Gönderilemedi', data?.errors?.[0] || error?.message || 'Bot Token veya Chat ID hatalı olabilir.', 'danger');
          }
        };
      });

      listEl.querySelectorAll('[data-tg-del]').forEach(btn => {
        btn.onclick = async () => {
          const next = cloneData(getTelegramConfig());
          next.chats.splice(Number(btn.dataset.tgDel), 1);
          await saveSetting('telegram_config', next);
          renderTelegramCard();
          showToast('Sohbet Kaldırıldı', 'Telegram listesinden çıkarıldı.');
        };
      });
    }
  }

  function renderTeam() {
    const isAdmin = !!appState.currentUser?.is_admin;
    document.getElementById('team-subtitle').textContent = isAdmin
      ? 'Kafe Admini olarak çalışan ekleyebilir, bilgilerini düzenleyebilir veya silebilirsiniz.'
      : `${appState.staff.length} kayıtlı çalışan`;

    document.getElementById('btn-open-add-user').classList.toggle('hidden', !isAdmin);
    document.getElementById('admin-cloud-card').classList.toggle('hidden', !isAdmin);
    document.getElementById('admin-ops-card').classList.toggle('hidden', !isAdmin);
    document.getElementById('non-admin-notice').classList.toggle('hidden', isAdmin);
    renderTelegramCard();

    // Populate self profile & PIN settings card (available to everyone!)
    if (appState.currentUser) {
      document.getElementById('my-name-in').value = appState.currentUser.name || '';
      document.getElementById('my-role-in').value = appState.currentUser.role_title || '';
      document.getElementById('my-old-pin-in').value = '';
      document.getElementById('my-new-pin-in').value = '';
      mySelectedColor = appState.currentUser.avatar_color || AVATAR_COLORS[0];
      renderColorSwatches('my-color-swatches', mySelectedColor, (c) => { mySelectedColor = c; });
    }

    if (isAdmin) {
      const creds = getCloudCredentials();
      document.getElementById('sb-url').value = creds?.url || '';
      document.getElementById('sb-key').value = creds?.key || '';
    }

    const listEl = document.getElementById('staff-list');
    listEl.innerHTML = appState.staff.map(u => `
      <div class="user-row">
        <div style="display:flex; align-items:center; gap:10px; min-width:0;">
          <div class="avatar-circle" style="background:${escapeHtml(u.avatar_color || '#A85328')};">${initials(u.name)}</div>
          <div style="min-width:0;">
            <div style="font-size:0.86rem; font-weight:800; display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
              <span>${escapeHtml(u.name)}</span>
              ${u.is_admin ? `<span class="freq-badge weekly12" style="display:inline-flex; align-items:center; gap:4px;">${ICONS.shield} Admin</span>` : ''}
            </div>
            <div style="font-size:0.75rem; color:var(--text-muted);">
              ${escapeHtml(u.role_title)}${isAdmin ? ` &middot; PIN: <strong class="tabular">${escapeHtml(u.pin)}</strong>` : ''}
            </div>
          </div>
        </div>
        ${isAdmin ? `
          <div style="display:flex; align-items:center; gap:5px; flex-shrink:0;">
            <button type="button" class="btn-secondary" style="padding:6px 9px;" data-edit-user="${u.id}" title="Kullanıcıyı düzenle">${ICONS.edit}</button>
            ${u.id !== appState.currentUser.id ? `<button type="button" class="btn-danger-soft" data-del-user="${u.id}">Sil</button>` : ''}
          </div>
        ` : ''}
      </div>
    `).join('');

    listEl.querySelectorAll('[data-edit-user]').forEach(btn => {
      btn.onclick = () => openEditUserModal(btn.dataset.editUser);
    });
    listEl.querySelectorAll('[data-del-user]').forEach(btn => {
      btn.onclick = () => deleteStaffMember(btn.dataset.delUser);
    });
  }

  function setActiveView(view) {
    appState.activeView = view;
    const bento = document.getElementById('dashboard-bento');
    if (bento) bento.classList.toggle('hidden', view !== 'tasks');

    ['tasks', 'stock', 'calendar', 'chat', 'team'].forEach(v => {
      const el = document.getElementById('view-' + v);
      if (!el) return;
      el.classList.toggle('hidden', v !== view);
      if (v === view) spring(el, { opacity: [0, 1], y: [8, 0] }, { duration: 0.24, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    });

    document.querySelectorAll('[data-nav]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.nav === view);
    });

    if (view === 'stock') renderStock();
    if (view === 'chat') {
      appState.unreadChat = 0;
      renderChat();
    }
    if (view === 'calendar') renderCalendar();
    if (view === 'team') renderTeam();
  }

  function renderAll() {
    if (!appState.currentUser) return;
    renderPinnedBanner();
    renderHero();
    renderShiftSchedule();
    renderFilterPills();
    renderTasks();
    renderStock();
    renderChat();
    renderTeam();
    if (appState.activeView === 'calendar') renderCalendar();
  }

  // ============================================================
  // TASK MODAL (WEEKDAYS + EDIT) & ADMIN CATEGORY MANAGER
  // ============================================================
  let modalSelectedDays = [1, 4];

  function populateTaskCategorySelect(selectedCatId = null) {
    const sel = document.getElementById('task-cat-in');
    if (!sel) return;
    const cats = getCategories();
    sel.innerHTML = cats.map((c, idx) => `
      <option value="${escapeHtml(c.id)}">${idx + 1}. ${escapeHtml(c.name)}</option>
    `).join('');
    if (selectedCatId && cats.some(c => c.id === selectedCatId)) {
      sel.value = selectedCatId;
    }
  }

  function renderWeekdayChips() {
    const wrap = document.getElementById('task-weekdays-picks');
    if (!wrap) return;
    const order = [1, 2, 3, 4, 5, 6, 0]; // Pzt..Paz
    wrap.innerHTML = order.map(d => {
      const active = modalSelectedDays.includes(d);
      return `<button type="button" class="weekday-chip ${active ? 'active' : ''}" data-wd="${d}">${WEEKDAY_SHORT_JS[d]}</button>`;
    }).join('');
    wrap.querySelectorAll('[data-wd]').forEach(btn => {
      btn.onclick = () => {
        const d = Number(btn.dataset.wd);
        if (modalSelectedDays.includes(d)) {
          if (modalSelectedDays.length > 1) {
            modalSelectedDays = modalSelectedDays.filter(x => x !== d);
          }
        } else {
          modalSelectedDays.push(d);
        }
        renderWeekdayChips();
      };
    });
  }

  function openTaskModal(editTaskId = null) {
    const existing = editTaskId ? appState.tasks.find(t => t.id === editTaskId) : null;
    if (existing && !appState.currentUser?.is_admin) {
      showToast('Yetki Gerekli', 'Mevcut görevleri yalnızca Kafe Admini düzenleyebilir.', 'danger');
      return;
    }
    const cats = getCategories();
    populateTaskCategorySelect(existing ? normalizeCategoryId(existing.category) : cats[0]?.id);

    document.getElementById('modal-task-title').textContent = existing ? 'Görevi Düzenle' : 'Yeni Görev Ekle';
    document.getElementById('btn-submit-task').textContent = existing ? 'Değişiklikleri Kaydet' : 'Görevi Kaydet';
    document.getElementById('task-edit-id').value = existing ? existing.id : '';
    document.getElementById('task-title-in').value = existing ? existing.title : '';
    document.getElementById('task-desc-in').value = existing ? existing.description : '';
    document.getElementById('task-urgent-in').checked = !!(existing && existing.urgent);

    const freqSel = document.getElementById('task-freq-in');
    const wdWrap = document.getElementById('task-weekdays-wrap');
    if (existing) {
      const days = getTaskScheduleDays(existing);
      if ((existing.frequency === 'weekly_day' || existing.frequency === 'weekly1') && days.length === 1) {
        freqSel.value = `dow_${days[0]}`;
        modalSelectedDays = [...days];
        wdWrap.classList.add('hidden');
      } else if (existing.frequency === 'weekly12' || days.length > 1) {
        freqSel.value = 'weekly12';
        modalSelectedDays = days.length ? [...days] : [1, 4];
        wdWrap.classList.remove('hidden');
      } else {
        freqSel.value = existing.frequency || 'daily';
        modalSelectedDays = [1, 4];
        wdWrap.classList.add('hidden');
      }
    } else {
      freqSel.value = 'daily';
      modalSelectedDays = [1, 4];
      wdWrap.classList.add('hidden');
    }
    renderWeekdayChips();
    openModal('modal-task');
    document.getElementById('task-title-in').focus();
  }

  async function saveCategories(nextCats) {
    await saveSetting('task_categories', nextCats);
    renderFilterPills();
    renderTasks();
    renderCategoryManager();
  }

  function renderCategoryManager() {
    const listEl = document.getElementById('cat-manager-list');
    if (!listEl) return;
    const cats = getCategories();
    listEl.innerHTML = cats.map((c, idx) => `
      <div class="cat-manage-row" data-cat-idx="${idx}">
        <span class="cat-icon-badge" style="width:28px; height:28px; flex-shrink:0;">${ICONS[c.icon] || ICONS.coffee}</span>
        <input type="text" class="form-control" style="padding:6px 9px; font-size:0.84rem; flex:1;" value="${escapeHtml(c.name)}" data-cat-rename="${idx}" />
        <button type="button" class="task-mini-btn" data-cat-up="${idx}" title="Yukarı" ${idx === 0 ? 'disabled style="opacity:0.3;"' : ''}>${ICONS.chevUp}</button>
        <button type="button" class="task-mini-btn" data-cat-down="${idx}" title="Aşağı" ${idx === cats.length - 1 ? 'disabled style="opacity:0.3;"' : ''}>${ICONS.chevDown}</button>
        ${cats.length > 1 ? `<button type="button" class="task-mini-btn del" data-cat-del="${idx}" title="Kategoriyi sil">${ICONS.trash}</button>` : ''}
      </div>
    `).join('');

    listEl.querySelectorAll('[data-cat-rename]').forEach(inp => {
      inp.onchange = async () => {
        const idx = Number(inp.dataset.catRename);
        const val = inp.value.trim();
        if (!val) return;
        const next = cloneData(getCategories());
        next[idx].name = val;
        await saveCategories(next);
        showToast('Kategori Güncellendi', val, 'success');
      };
    });

    listEl.querySelectorAll('[data-cat-up]').forEach(btn => {
      btn.onclick = async () => {
        const idx = Number(btn.dataset.catUp);
        if (idx <= 0) return;
        const next = cloneData(getCategories());
        [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
        await saveCategories(next);
      };
    });

    listEl.querySelectorAll('[data-cat-down]').forEach(btn => {
      btn.onclick = async () => {
        const idx = Number(btn.dataset.catDown);
        const next = cloneData(getCategories());
        if (idx >= next.length - 1) return;
        [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
        await saveCategories(next);
      };
    });

    listEl.querySelectorAll('[data-cat-del]').forEach(btn => {
      btn.onclick = async () => {
        const idx = Number(btn.dataset.catDel);
        const next = cloneData(getCategories());
        if (next.length <= 1) return;
        const [removed] = next.splice(idx, 1);
        const fallbackId = next[0].id;
        // Reassign tasks from removed category to first remaining category
        const affected = appState.tasks.filter(t => normalizeCategoryId(t.category) === removed.id);
        affected.forEach(t => { t.category = fallbackId; });
        if (appState.mode === 'cloud' && supabase && affected.length) {
          await supabase.from('zeyn_tasks').update({ category: fallbackId }).eq('category', removed.id);
        } else if (affected.length) {
          persistLocalData();
        }
        await saveCategories(next);
        showToast('Kategori Silindi', `"${removed.name}" kaldırıldı.`, 'danger');
      };
    });
  }

  // ============================================================
  // MODALS & EVENT WIRING
  // ============================================================
  function openModal(id) {
    const m = document.getElementById(id);
    m.classList.remove('hidden');
    spring(m.querySelector('.modal-sheet'), { opacity: [0, 1], y: [22, 0], scale: [0.97, 1] }, { duration: 0.28 });
  }

  function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
  }

  function wireEvents() {
    document.getElementById('btn-theme').onclick = toggleTheme;
    document.getElementById('login-theme-btn').onclick = toggleTheme;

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

    document.querySelectorAll('[data-nav]').forEach(btn => {
      btn.onclick = () => setActiveView(btn.dataset.nav);
    });

    document.getElementById('btn-logout').onclick = logoutUser;

    document.getElementById('btn-notif').onclick = async () => {
      appState.notificationsEnabled = !appState.notificationsEnabled;
      updateNotifIcon();
      if (appState.notificationsEnabled) {
        await subscribeBackgroundPush(false);
      } else {
        showToast('Bildirimler Sessiz', 'Uygulama içi uyarı sesi kapatıldı.');
      }
    };

    document.getElementById('btn-enable-push').onclick = async () => {
      await subscribeBackgroundPush(false);
    };

    document.getElementById('btn-subscribe-push').onclick = async () => {
      await subscribeBackgroundPush(false);
    };

    document.getElementById('btn-install-app').onclick = handleInstallClick;

    document.getElementById('task-search').oninput = (e) => {
      appState.search = e.target.value;
      renderTasks();
    };

    const catMgrBtn = document.getElementById('btn-open-categories');
    if (catMgrBtn) {
      catMgrBtn.onclick = () => {
        if (!appState.currentUser?.is_admin) return;
        renderCategoryManager();
        openModal('modal-categories');
      };
    }

    const addCatForm = document.getElementById('form-add-category');
    if (addCatForm) {
      addCatForm.onsubmit = async (e) => {
        e.preventDefault();
        if (!appState.currentUser?.is_admin) return;
        const nameIn = document.getElementById('new-cat-name');
        const iconIn = document.getElementById('new-cat-icon');
        const name = nameIn.value.trim();
        if (!name) return;
        const slug = name.toLowerCase()
          .replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's')
          .replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ç/g, 'c')
          .replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || ('cat_' + Date.now());
        const next = cloneData(getCategories());
        const uniqueId = next.some(c => c.id === slug) ? `${slug}_${Date.now().toString().slice(-3)}` : slug;
        next.push({ id: uniqueId, name, icon: iconIn.value || 'coffee' });
        nameIn.value = '';
        await saveCategories(next);
        showToast('Kategori Eklendi', name, 'success');
      };
    }

    const freqSel = document.getElementById('task-freq-in');
    if (freqSel) {
      freqSel.onchange = () => {
        const wdWrap = document.getElementById('task-weekdays-wrap');
        if (wdWrap) wdWrap.classList.toggle('hidden', freqSel.value !== 'weekly12');
      };
    }

    document.getElementById('btn-add-task').onclick = () => openTaskModal(null);
    document.getElementById('btn-open-add-user').onclick = () => { openModal('modal-user'); document.getElementById('user-name-in').focus(); };

    document.querySelectorAll('[data-close-modal]').forEach(btn => {
      btn.onclick = () => closeModal(btn.dataset.closeModal);
    });
    document.querySelectorAll('.modal-backdrop').forEach(bg => {
      bg.onclick = (e) => { if (e.target === bg) bg.classList.add('hidden'); };
    });

    document.getElementById('form-add-task').onsubmit = async (e) => {
      e.preventDefault();
      const rawFreq = document.getElementById('task-freq-in').value;
      let frequency = rawFreq;
      let schedule_days = null;
      if (rawFreq.startsWith('dow_')) {
        frequency = 'weekly_day';
        schedule_days = [Number(rawFreq.slice(4))];
      } else if (rawFreq === 'weekly12') {
        frequency = 'weekly12';
        schedule_days = modalSelectedDays.length ? [...modalSelectedDays] : [1, 4];
      }
      await saveTask({
        id: document.getElementById('task-edit-id').value || null,
        title: document.getElementById('task-title-in').value,
        description: document.getElementById('task-desc-in').value,
        category: document.getElementById('task-cat-in').value,
        frequency,
        schedule_days,
        urgent: document.getElementById('task-urgent-in').checked
      });
      e.target.reset();
      closeModal('modal-task');
    };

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

    document.getElementById('form-edit-user').onsubmit = async (e) => {
      e.preventDefault();
      const uid = document.getElementById('edit-user-id').value;
      const ok = await updateStaffMember(uid, {
        name: document.getElementById('edit-user-name').value,
        role_title: document.getElementById('edit-user-role').value,
        pin: document.getElementById('edit-user-pin').value,
        avatar_color: editSelectedColor,
        is_admin: document.getElementById('edit-user-admin').checked
      });
      if (ok) {
        closeModal('modal-edit-user');
        showToast('Kullanıcı Güncellendi', 'Değişiklikler canlı olarak kaydedildi.', 'success');
      }
    };

    document.getElementById('form-my-profile').onsubmit = async (e) => {
      e.preventDefault();
      if (!appState.currentUser) return;
      const oldPin = document.getElementById('my-old-pin-in').value.trim();
      const newPin = document.getElementById('my-new-pin-in').value.trim();
      const patch = {
        name: document.getElementById('my-name-in').value,
        role_title: document.getElementById('my-role-in').value,
        avatar_color: mySelectedColor
      };
      if (newPin) {
        if (!/^[0-9]{4}$/.test(newPin)) {
          showToast('Geçersiz PIN', 'Yeni şifre 4 rakamdan oluşmalıdır.', 'danger');
          return;
        }
        if (String(oldPin) !== String(appState.currentUser.pin)) {
          showToast('Hatalı Mevcut PIN', 'Şifre değiştirmek için mevcut 4 haneli PIN kodunuzu doğru girin.', 'danger');
          return;
        }
        patch.pin = newPin;
      }
      const ok = await updateStaffMember(appState.currentUser.id, patch);
      if (ok) {
        document.getElementById('my-old-pin-in').value = '';
        document.getElementById('my-new-pin-in').value = '';
        showToast('Profil Güncellendi', newPin ? 'Bilgileriniz ve PIN kodunuz güncellendi.' : 'Profil bilgileriniz kaydedildi.', 'success');
      }
    };

    document.getElementById('form-pin').onsubmit = async (e) => {
      e.preventDefault();
      await savePinnedNotice({
        id: document.getElementById('pin-id-in').value || null,
        type: document.getElementById('pin-type-in').value,
        text: document.getElementById('pin-text-in').value
      });
      closeModal('modal-pin');
    };
    document.getElementById('btn-clear-pin-modal').onclick = async () => {
      const id = document.getElementById('pin-id-in').value;
      if (id) await deletePinnedNotice(id);
      closeModal('modal-pin');
    };

    ['dock-chat-form', 'full-chat-form'].forEach(fid => {
      document.getElementById(fid).onsubmit = async (e) => {
        e.preventDefault();
        const inp = e.target.querySelector('input');
        const val = inp.value;
        inp.value = '';
        await sendChatMessage(val);
      };
    });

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

    ['tg-enabled-in', 'tg-auto15-in', 'tg-on-stock-low-in', 'tg-on-done-in', 'tg-on-added-in', 'tg-on-pinned-in'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.onchange = async () => {
          const next = cloneData(getTelegramConfig());
          next.enabled = document.getElementById('tg-enabled-in').checked;
          const a15 = document.getElementById('tg-auto15-in');
          next.autoReport15 = a15 ? a15.checked : true;
          const sLow = document.getElementById('tg-on-stock-low-in');
          next.onStockLow = sLow ? sLow.checked : true;
          next.onTaskDone = document.getElementById('tg-on-done-in').checked;
          next.onTaskAdded = document.getElementById('tg-on-added-in').checked;
          next.onPinned = document.getElementById('tg-on-pinned-in').checked;
          await saveSetting('telegram_config', next);
          renderTelegramCard();
        };
      }
    });

    const addStockBtn = document.getElementById('btn-add-stock');
    if (addStockBtn) {
      addStockBtn.onclick = () => openStockModal(null);
    }

    const stockForm = document.getElementById('form-stock-item');
    if (stockForm) {
      stockForm.onsubmit = async (e) => {
        e.preventDefault();
        await saveStockItem({
          id: document.getElementById('stock-edit-id').value || null,
          name: document.getElementById('stock-name-in').value,
          case_label: document.getElementById('stock-case-label-in').value,
          quantity: document.getElementById('stock-qty-in').value,
          units_per_case: document.getElementById('stock-upc-in').value,
          unit_label: document.getElementById('stock-unit-in').value,
          low_threshold: document.getElementById('stock-threshold-in').value
        });
        e.target.reset();
        closeModal('modal-stock');
      };
    }

    const stockReportBtn = document.getElementById('btn-stock-tg-report');
    if (stockReportBtn) {
      stockReportBtn.onclick = async () => {
        const cfg = getTelegramConfig();
        if (!cfg.botToken || !cfg.chats.length) {
          showToast('Telegram Bağlı Değil', 'Önce Ekip sekmesinden Telegram Bot Token ve sohbet ekleyin.', 'danger');
          return;
        }
        showToast('Gönderiliyor', 'Güncel koli stok raporu Telegram\'a iletiliyor...');
        const { data, error } = await supabase.functions.invoke('send-telegram', {
          body: { mode: 'stock_summary' }
        });
        if (!error && data?.sent > 0) {
          showToast('Stok Raporu Gönderildi', `${data.sent} Telegram sohbetine güncel stok tablosu iletildi.`, 'success');
        } else {
          showToast('Gönderilemedi', data?.errors?.[0] || error?.message || 'Telegram ayarlarını kontrol edin.', 'danger');
        }
      };
    }

    document.getElementById('form-tg-token').onsubmit = async (e) => {
      e.preventDefault();
      const token = document.getElementById('tg-token-in').value.trim();
      if (!token || !token.includes(':')) {
        showToast('Geçersiz Token', '@BotFather\'dan aldığınız tam Bot Token anahtarını yapıştırın.', 'danger');
        return;
      }
      const next = cloneData(getTelegramConfig());
      next.botToken = token;
      next.enabled = true;
      await saveSetting('telegram_config', next);
      renderTelegramCard();
      showToast('Bot Token Kaydedildi', 'Şimdi bota /start yazıp "Sohbeti / Grubu Otomatik Bul" butonuna basın.', 'success');
    };

    document.getElementById('btn-tg-detect').onclick = async () => {
      const token = (document.getElementById('tg-token-in').value || getTelegramConfig().botToken || '').trim();
      if (!token || !token.includes(':')) {
        showToast('Token Gerekli', 'Önce Bot Token alanına anahtarınızı girip Kaydet\'e basın.', 'danger');
        return;
      }
      if (appState.mode !== 'cloud' || !supabase) {
        showToast('Bulut Gerekli', 'Telegram bağlantısı için Bulut Canlı modu gerekir.', 'danger');
        return;
      }
      showToast('Aranıyor', 'Telegram botuna son mesaj gönderen sohbetler taranıyor...');
      const { data, error } = await supabase.functions.invoke('send-telegram', {
        body: { mode: 'detect_chats', botToken: token }
      });
      if (error || !data?.ok) {
        showToast('Bulunamadı', data?.error || error?.message || 'Bot Token geçersiz olabilir.', 'danger');
        return;
      }
      const found = data.chats || [];
      if (!found.length) {
        showToast('Sohbet Bulunamadı', 'Telegram\'da bota /start yazın (veya gruba ekleyip bir mesaj yazın) sonra tekrar tıklayın.', 'info');
        return;
      }
      const box = document.getElementById('tg-detected-box');
      const list = document.getElementById('tg-detected-list');
      box.classList.remove('hidden');
      list.innerHTML = found.map((c, idx) => `
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:7px 9px; border-radius:9px; background:var(--bg-elevated); border:1px solid var(--border);">
          <div style="min-width:0;">
            <div style="font-size:0.81rem; font-weight:800;">${escapeHtml(c.name)}</div>
            <div class="tabular" style="font-size:0.71rem; color:var(--text-muted);">${escapeHtml(c.chat_id)} · ${escapeHtml(c.type === 'private' ? 'Özel Mesaj' : 'Grup')}</div>
          </div>
          <button type="button" class="btn-primary" style="padding:5px 10px; font-size:0.74rem;" data-add-detected="${idx}">Ekle</button>
        </div>
      `).join('');

      list.querySelectorAll('[data-add-detected]').forEach(btn => {
        btn.onclick = async () => {
          const picked = found[Number(btn.dataset.addDetected)];
          if (!picked) return;
          const next = cloneData(getTelegramConfig());
          next.botToken = token;
          next.enabled = true;
          next.chats = next.chats.filter(x => String(x.chat_id) !== String(picked.chat_id));
          next.chats.push({ name: picked.name, chat_id: String(picked.chat_id), type: picked.type });
          await saveSetting('telegram_config', next);
          box.classList.add('hidden');
          renderTelegramCard();
          showToast('Sohbet Eklendi', `${picked.name} eklendi. "Test" ile hemen deneyebilirsiniz.`, 'success');
        };
      });
    };

    document.getElementById('form-tg-add-chat').onsubmit = async (e) => {
      e.preventDefault();
      const name = document.getElementById('tg-chat-name-in').value.trim();
      const chatId = document.getElementById('tg-chat-id-in').value.trim();
      if (!chatId) return;
      const next = cloneData(getTelegramConfig());
      const tokenVal = document.getElementById('tg-token-in').value.trim();
      if (tokenVal) next.botToken = tokenVal;
      next.chats = next.chats.filter(c => String(c.chat_id) !== chatId);
      next.chats.push({ name: name || 'Telegram Sohbeti', chat_id: chatId, type: chatId.startsWith('-') ? 'group' : 'private' });
      next.enabled = true;
      await saveSetting('telegram_config', next);
      e.target.reset();
      renderTelegramCard();
      showToast('Sohbet Eklendi', `${name || chatId} listeye eklendi.`, 'success');
    };

    document.getElementById('btn-tg-summary').onclick = async () => {
      const cfg = getTelegramConfig();
      if (!cfg.botToken || !cfg.chats.length) {
        showToast('Eksik Kurulum', 'Önce Bot Token kaydedip en az bir Telegram sohbeti veya grubu ekleyin.', 'danger');
        return;
      }
      showToast('Özet Gönderiliyor', 'Telegram sohbetlerine günün özeti iletiliyor...');
      const { data, error } = await supabase.functions.invoke('send-telegram', {
        body: { mode: 'daily_report', manual: true }
      });
      if (!error && data?.sent > 0) {
        showToast('Özet Gönderildi', `${data.sent} Telegram sohbetine günün özeti gönderildi.`, 'success');
      } else {
        showToast('Gönderilemedi', data?.errors?.[0] || error?.message || 'Telegram ayarlarını kontrol edin.', 'danger');
      }
    };

    document.getElementById('cloud-config-form').onsubmit = async (e) => {
      e.preventDefault();
      const url = document.getElementById('sb-url').value.trim();
      const key = document.getElementById('sb-key').value.trim();
      if (!url || !key) return;
      safeSet(LS_CLOUD_KEY, JSON.stringify({ url, key }));
      showToast('Bağlanıyor', 'Supabase canlı bağlantısı kuruluyor.');
      await initBackend();
      renderAll();
      if (appState.mode === 'cloud') {
        showToast('Bulut Bağlantısı Aktif', 'Tüm cihazlar anlık senkronize.', 'success');
      }
    };

    document.getElementById('btn-clear-cloud').onclick = async () => {
      safeRemove(LS_CLOUD_KEY);
      if (realtimeChannel && supabase) supabase.removeChannel(realtimeChannel);
      supabase = null;
      await initBackend();
      renderAll();
      showToast('Yerel Mod', 'Yerel canlı senkronizasyon moduna dönüldü.');
    };

    document.getElementById('btn-reset-today').onclick = async () => {
      const todayKey = getPeriodKey('daily');
      appState.completions = appState.completions.filter(c => c.period_key !== todayKey);
      if (appState.mode === 'cloud') {
        await supabase.from('zeyn_completions').delete().eq('period_key', todayKey);
      } else {
        persistLocalData();
      }
      renderAll();
      showToast('Günlükler Sıfırlandı', 'Bugünkü tüm günlük görevler temizlendi.');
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
  // BOOTSTRAP
  // ============================================================
  async function boot() {
    applyTheme(safeGet(LS_THEME_KEY) || 'light');
    updateNotifIcon();
    wireEvents();

    loadLocalData();
    const savedUid = safeGet(LS_SESSION_KEY);
    const cachedUser = appState.staff.find(u => u.id === savedUid);
    if (cachedUser) {
      loginUser(cachedUser);
    } else {
      renderLoginStaff();
      spring(document.getElementById('login-card'), { opacity: [0, 1], y: [14, 0] }, { duration: 0.34 });
    }

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').then((reg) => {
        swRegistration = reg;
        updatePushStatePill();
      }).catch(() => {});
    }
    updateInstallButtonState();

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
    if (appState.currentUser && 'Notification' in window && Notification.permission === 'granted') {
      subscribeBackgroundPush(true);
    }
    updatePushStatePill();

    // Auto-reset view cleanly when clock crosses 12:00 noon
    let lastBizDayKey = toISODate(getTaskBusinessDate());
    setInterval(() => {
      const currentKey = toISODate(getTaskBusinessDate());
      if (currentKey !== lastBizDayKey) {
        lastBizDayKey = currentKey;
        if (appState.currentUser) {
          renderAll();
          showToast('Yeni Görev Günü (12:00)', 'Günlük görevler yeni gün için sıfırlandı.', 'success');
        }
      }
    }, 60000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
