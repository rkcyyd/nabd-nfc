/**
 * نبض NFC — Flagship Application Controller (19 Services + Chip Identifier & Storage Analyzer)
 */
(function () {
  'use strict';

  const HISTORY_KEY = 'nabd_nfc_history_v2';
  const THEME_KEY = 'nabd_nfc_theme_v2';
  const DONUT_CIRCUMFERENCE = 2 * Math.PI * 56; // 351.86

  // ==================== CRISP SVG ICONS ====================
  const ICONS = {
    url: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 13a5 5 0 0 0 7.5 0l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5 0l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>',
    wifi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12.6a11 11 0 0 1 14 0"/><path d="M8.5 16.1a6 6 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1" fill="currentColor"/></svg>',
    vcard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9.5" cy="10.5" r="2.2"/><path d="M6.5 16c.8-1.6 2-2.2 3-2.2s2.2.6 3 2.2"/><path d="M15 9.5h3M15 13h3"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L4 20l1.1-4.2A8.5 8.5 0 1 1 21 11.5z"/></svg>',
    social: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.3 13.3l7.4 4.4M15.7 6.3l-7.4 4.4"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
    sms: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 5h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 3v-3H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/></svg>',
    email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M4 7l8 6 8-6"/></svg>',
    text: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 7h14M5 12h14M5 17h9"/></svg>',
    location: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.3"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="12 3 14.9 8.9 21.4 9.8 16.7 14.4 17.8 21 12 17.9 6.2 21 7.3 14.4 2.6 9.8 9.1 8.9 12 3"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
    app: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="2.5" width="14" height="19" rx="3"/><path d="M10 18h4"/></svg>',
    video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="6" width="13" height="12" rx="2.5"/><polygon points="16 10 21 7 21 17 16 14 16 10"/></svg>',
    music: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>',
    pay: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M7 15h4"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 20s-7.5-4.7-9-9.5A5.2 5.2 0 0 1 12 6.8a5.2 5.2 0 0 1 9 3.7C19.5 15.3 12 20 12 20z"/><path d="M12 9v5M9.5 11.5h5"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>',
    code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 9l-3 3 3 3M16 9l3 3-3 3M13.5 6l-3 12"/></svg>'
  };

  // ==================== 19 CATEGORIZED SERVICES ====================
  const SERVICE_CATS = [
    { id: 'all', name: 'الكل' },
    { id: 'contact', name: 'التواصل والأعمال' },
    { id: 'links', name: 'الروابط والمنصات' },
    { id: 'network', name: 'الشبكات والأجهزة' },
    { id: 'files', name: 'الدفع والملفات' }
  ];

  const SERVICES = [
    { id: 'url', cat: 'links', icon: 'url', name: 'رابط موقع', sub: 'URL مباشر', desc: 'فتح أي صفحة أو متجر أو رابط إلكتروني تلقائياً' },
    { id: 'wifi', cat: 'network', icon: 'wifi', name: 'شبكة Wi-Fi', sub: 'اتصال تلقائي', desc: 'ربط الضيوف بشبكة الواي فاي بلمسة بدون كلمة سر' },
    { id: 'vcard', cat: 'contact', icon: 'vcard', name: 'بطاقة تواصل', sub: 'vCard 3.0', desc: 'حفظ الاسم والرقم والإيميل والوظيفة في جهات الاتصال' },
    { id: 'whatsapp', cat: 'contact', icon: 'whatsapp', name: 'واتساب مباشر', sub: 'محادثة فورية', desc: 'فتح محادثة واتساب مع رسالة مجهزة مسبقاً' },
    { id: 'social', cat: 'links', icon: 'social', name: 'تواصل اجتماعي', sub: '8 منصات', desc: 'إنستغرام، سناب شات، تيك توك، X، تيليجرام ولينكدإن' },
    { id: 'review', cat: 'links', icon: 'star', name: 'تقييم جوجل', sub: 'للمتاجر والمقاهي', desc: 'فتح نافذة التقييم المباشر لمتجرك على خرائط جوجل' },
    { id: 'menu', cat: 'links', icon: 'menu', name: 'منيو إلكتروني', sub: 'قائمة طعام/متجر', desc: 'فتح قائمة الطعام أو الكتالوج الرقمي على الطاولات' },
    { id: 'app', cat: 'network', icon: 'app', name: 'فتح تطبيق أندرويد', sub: 'سجل AAR', desc: 'تشغيل تطبيق محدد على أندرويد مباشرة عند لمس القطعة' },
    { id: 'location', cat: 'network', icon: 'location', name: 'موقع خرائط', sub: 'Google Maps', desc: 'فتح إحداثيات المنزل أو الاستراحة أو المتجر على الخرائط' },
    { id: 'phone', cat: 'contact', icon: 'phone', name: 'اتصال هاتفي', sub: 'TEL مباشر', desc: 'بدء الاتصال السريع برقم محدد بلمسة واحدة' },
    { id: 'sms', cat: 'contact', icon: 'sms', name: 'رسالة SMS', sub: 'رسالة جاهزة', desc: 'تجهيز رسالة نصية لرقم محدد بمحتوى مكتوب مسبقاً' },
    { id: 'email', cat: 'contact', icon: 'email', name: 'بريد إلكتروني', sub: 'Mailto جاهز', desc: 'فتح تطبيق البريد مع المستلم والموضوع والرسالة' },
    { id: 'meeting', cat: 'network', icon: 'video', name: 'رابط اجتماع', sub: 'Zoom / Meet', desc: 'انضمام فوري لاجتماع أونلاين في قاعات العمل' },
    { id: 'media', cat: 'links', icon: 'music', name: 'فيديو / صوتيات', sub: 'Spotify / YouTube', desc: 'تشغيل بودكاست أو قائمة صوتية أو فيديو مفضل' },
    { id: 'payment', cat: 'files', icon: 'pay', name: 'رابط دفع', sub: 'فاتورة / تحويل', desc: 'فتح رابط الدفع الإلكتروني أو التحويل السريع' },
    { id: 'ice', cat: 'files', icon: 'heart', name: 'بطاقة طوارئ طبية', sub: 'ICE Card', desc: 'تخزين فصيلة الدم والحساسية ورقم الطوارئ داخل الشريحة' },
    { id: 'file', cat: 'files', icon: 'file', name: 'ملف / PDF', sub: 'Drive / Dropbox', desc: 'مشاركة سيرة ذاتية أو بروشور أو ملف للتحميل الفوري' },
    { id: 'text', cat: 'files', icon: 'text', name: 'نص وملاحظة', sub: 'Plain Text', desc: 'حفظ أي نص أو سجل صيانة أو تذكير داخل القطعة' },
    { id: 'custom', cat: 'files', icon: 'code', name: 'بيانات للمطورين', sub: 'MIME / JSON', desc: 'كتابة سجل MIME مخصص أو JSON لتطبيقاتك الخاصة' }
  ];

  const SOCIAL_PLATFORMS = {
    instagram: { name: 'إنستغرام (Instagram)', prefix: 'https://instagram.com/' },
    snapchat: { name: 'سناب شات (Snapchat)', prefix: 'https://snapchat.com/add/' },
    tiktok: { name: 'تيك توك (TikTok)', prefix: 'https://tiktok.com/@' },
    x: { name: 'إكس (X / Twitter)', prefix: 'https://x.com/' },
    telegram: { name: 'تيليجرام (Telegram)', prefix: 'https://t.me/' },
    linkedin: { name: 'لينكدإن (LinkedIn)', prefix: 'https://linkedin.com/' },
    youtube: { name: 'يوتيوب (YouTube)', prefix: 'https://youtube.com/@' },
    threads: { name: 'ثريدز (Threads)', prefix: 'https://threads.net/@' }
  };

  const ANDROID_APPS = [
    { name: 'خرائط جوجل (Google Maps)', pkg: 'com.google.android.apps.maps' },
    { name: 'واتساب (WhatsApp)', pkg: 'com.whatsapp' },
    { name: 'يوتيوب (YouTube)', pkg: 'com.google.android.youtube' },
    { name: 'سبوتيفاي (Spotify)', pkg: 'com.spotify.music' },
    { name: 'يوتيوب ميوزك (YT Music)', pkg: 'com.google.android.apps.youtube.music' },
    { name: 'إنستغرام (Instagram)', pkg: 'com.instagram.android' },
    { name: 'سناب شات (Snapchat)', pkg: 'com.snapchat.android' },
    { name: 'الآلة الحاسبة / تطبيق مخصص', pkg: '' }
  ];

  // ==================== STATE ====================
  const state = {
    tab: 'studio',
    serviceCat: 'all',
    activeService: 'url',
    simulation: false,
    queue: [],
    history: loadHistory(),
    selectedChipId: 'ntag213',
    scannedUsedBytes: 0,
    lastScan: null,
    ideaCat: 'all',
    ideaSearch: '',
    abortCtrl: null,
    pendingSimCb: null,
    deferredPrompt: null
  };

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function toast(msg, type = 'info') {
    const wrap = $('#toast-container');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = '0.2s';
      setTimeout(() => el.remove(), 220);
    }, 3200);
  }

  function vibrate(p) {
    if (navigator.vibrate) { try { navigator.vibrate(p); } catch {} }
  }

  // ==================== THEME ====================
  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || 'dark';
    applyTheme(saved);
    $('#btn-theme').addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      localStorage.setItem(THEME_KEY, next);
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = $('#theme-color-meta');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#05070B' : '#F5F7FA');
  }

  // ==================== ENVIRONMENT & SIMULATION ====================
  function initEnv() {
    const env = NFCCore.getEnvironmentStatus();
    if (!env.supported) state.simulation = true;
    refreshEnvUI();

    $('#btn-sim-pill').addEventListener('click', () => {
      state.simulation = !state.simulation;
      refreshEnvUI();
      toast(
        state.simulation ? 'تم تفعيل وضع المحاكاة للتجربة.' : 'تم التبديل إلى حساس NFC الحقيقي.',
        'info'
      );
    });

    $('#btn-env-action').addEventListener('click', () => {
      state.simulation = true;
      refreshEnvUI();
    });
  }

  function refreshEnvUI() {
    const env = NFCCore.getEnvironmentStatus();
    const dot = $('#status-dot');
    const shortEl = $('#status-short');
    const pill = $('#btn-sim-pill');
    const notice = $('#env-notice');

    pill.classList.toggle('active', state.simulation);
    dot.className = 'dot';

    if (state.simulation) {
      dot.classList.add('sim');
      shortEl.textContent = 'وضع المحاكاة';
      notice.hidden = true;
    } else if (env.supported) {
      dot.classList.add('ready');
      shortEl.textContent = env.short;
      notice.hidden = true;
    } else {
      shortEl.textContent = env.short;
      $('#env-notice-title').textContent = env.title;
      $('#env-notice-desc').textContent = env.desc;
      notice.hidden = false;
    }
  }

  // ==================== NAVIGATION ====================
  function initNav() {
    $$('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });
  }

  function switchTab(tabId) {
    state.tab = tabId;
    $$('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${tabId}`));
    $$('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabId));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ==================== STUDIO: SERVICES & COMPOSER ====================
  function renderServiceCats() {
    const strip = $('#service-cat-strip');
    strip.innerHTML = SERVICE_CATS.map(
      (c) => `<button type="button" class="cat-pill ${c.id === state.serviceCat ? 'active' : ''}" data-scat="${c.id}">${c.name}</button>`
    ).join('');
    strip.querySelectorAll('[data-scat]').forEach((b) => {
      b.addEventListener('click', () => {
        state.serviceCat = b.dataset.scat;
        renderServiceCats();
        renderServicesGrid();
      });
    });
  }

  function renderServicesGrid() {
    const grid = $('#services-grid');
    const list = SERVICES.filter((s) => state.serviceCat === 'all' || s.cat === state.serviceCat);
    $('#service-count-badge').textContent = `${list.length} خدمة`;

    grid.innerHTML = list
      .map(
        (s) => `
      <button type="button" class="service-tile ${s.id === state.activeService ? 'active' : ''}" data-sid="${s.id}">
        <span class="service-tile-ico">${ICONS[s.icon] || ICONS.url}</span>
        <span class="service-tile-copy">
          <strong>${s.name}</strong>
          <span>${s.sub}</span>
        </span>
      </button>
    `
      )
      .join('');

    grid.querySelectorAll('[data-sid]').forEach((tile) => {
      tile.addEventListener('click', () => {
        selectService(tile.dataset.sid);
        if (window.innerWidth < 900) {
          $('#composer-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  function selectService(id, preset = null) {
    state.activeService = id;
    const svc = SERVICES.find((s) => s.id === id) || SERVICES[0];

    $$('.service-tile').forEach((t) => t.classList.toggle('active', t.dataset.sid === id));
    $('#composer-icon').innerHTML = ICONS[svc.icon] || ICONS.url;
    $('#composer-name').textContent = svc.name;
    $('#composer-desc').textContent = svc.desc;
    $('#vcard-icon').innerHTML = ICONS[svc.icon] || ICONS.url;
    $('#vcard-type-label').textContent = svc.name;

    renderFormFields(id, preset || {});
    updateVirtualCardAndMeter();
  }

  function renderFormFields(id, v) {
    const box = $('#dynamic-form-fields');
    let html = '';

    switch (id) {
      case 'url':
      case 'menu':
      case 'meeting':
      case 'media':
      case 'payment':
      case 'file': {
        const placeholders = {
          url: 'https://example.com',
          menu: 'https://example.com/menu',
          meeting: 'https://meet.google.com/xxx-xxxx-xxx',
          media: 'https://open.spotify.com/playlist/...',
          payment: 'https://paypal.me/username',
          file: 'https://drive.google.com/file/d/...'
        };
        const presets = {
          url: [['YouTube', 'https://youtube.com/'], ['Linktree', 'https://linktr.ee/']],
          meeting: [['Google Meet', 'https://meet.google.com/'], ['Zoom', 'https://zoom.us/j/']],
          media: [['Spotify', 'https://open.spotify.com/'], ['YT Music', 'https://music.youtube.com/']],
          payment: [['PayPal.me', 'https://paypal.me/'], ['رابط فاتورة', 'https://']],
          file: [['Google Drive', 'https://drive.google.com/'], ['Dropbox', 'https://dropbox.com/']],
          menu: [['رابط المنيو', 'https://']]
        }[id] || [];

        html = `
          <div class="field">
            <label for="f-url">الرابط المباشر <span class="req">*</span></label>
            <input id="f-url" name="url" class="input" type="url" dir="ltr" placeholder="${placeholders[id]}" value="${esc(v.url || '')}" required />
            ${
              presets.length
                ? `<div class="quick-chips">${presets.map(([lbl, u]) => `<button type="button" class="q-chip" data-fill="#f-url" data-val="${u}">${lbl}</button>`).join('')}</div>`
                : ''
            }
          </div>
        `;
        break;
      }

      case 'review':
        html = `
          <div class="field">
            <label for="f-rev">رابط تقييم Google لمتجرك <span class="req">*</span></label>
            <input id="f-rev" name="reviewUrl" class="input" type="url" dir="ltr" placeholder="https://g.page/r/YOUR-ID/review" value="${esc(v.reviewUrl || '')}" required />
          </div>
        `;
        break;

      case 'wifi':
        html = `
          <div class="field">
            <label for="f-ssid">اسم الشبكة (SSID) <span class="req">*</span></label>
            <input id="f-ssid" name="ssid" class="input" type="text" dir="ltr" placeholder="Majlis_WiFi_5G" value="${esc(v.ssid || '')}" required />
          </div>
          <div class="field-2">
            <div class="field">
              <label for="f-pass">كلمة المرور</label>
              <input id="f-pass" name="password" class="input" type="text" dir="ltr" placeholder="كلمة السر" value="${esc(v.password || '')}" />
            </div>
            <div class="field">
              <label for="f-auth">نوع الحماية</label>
              <select id="f-auth" name="auth" class="input">
                <option value="WPA2" ${!v.auth || v.auth === 'WPA2' ? 'selected' : ''}>WPA / WPA2</option>
                <option value="WPA" ${v.auth === 'WPA' ? 'selected' : ''}>WPA</option>
                <option value="WEP" ${v.auth === 'WEP' ? 'selected' : ''}>WEP</option>
                <option value="OPEN" ${v.auth === 'OPEN' ? 'selected' : ''}>مفتوحة بدون كلمة مرور</option>
              </select>
            </div>
          </div>
        `;
        break;

      case 'vcard':
        html = `
          <div class="field-2">
            <div class="field">
              <label for="f-fn">الاسم الكامل <span class="req">*</span></label>
              <input id="f-fn" name="fullName" class="input" type="text" placeholder="أحمد العتيبي" value="${esc(v.fullName || '')}" required />
            </div>
            <div class="field">
              <label for="f-vp">رقم الجوال <span class="req">*</span></label>
              <input id="f-vp" name="phone" class="input" type="tel" dir="ltr" placeholder="+966500000000" value="${esc(v.phone || '')}" required />
            </div>
          </div>
          <div class="field-2">
            <div class="field">
              <label for="f-org">الشركة / الجهة</label>
              <input id="f-org" name="org" class="input" type="text" placeholder="اسم الشركة" value="${esc(v.org || '')}" />
            </div>
            <div class="field">
              <label for="f-ttl">المسمى الوظيفي</label>
              <input id="f-ttl" name="title" class="input" type="text" placeholder="مطور منتجات" value="${esc(v.title || '')}" />
            </div>
          </div>
          <div class="field-2">
            <div class="field">
              <label for="f-vem">البريد الإلكتروني</label>
              <input id="f-vem" name="email" class="input" type="email" dir="ltr" placeholder="name@domain.com" value="${esc(v.email || '')}" />
            </div>
            <div class="field">
              <label for="f-vw">الموقع الإلكتروني</label>
              <input id="f-vw" name="website" class="input" type="url" dir="ltr" placeholder="https://example.com" value="${esc(v.website || '')}" />
            </div>
          </div>
        `;
        break;

      case 'whatsapp':
        html = `
          <div class="field">
            <label for="f-wap">رقم الواتساب (مع رمز الدولة بدون +) <span class="req">*</span></label>
            <input id="f-wap" name="phone" class="input" type="tel" dir="ltr" placeholder="966500000000" value="${esc(v.phone || '')}" required />
          </div>
          <div class="field">
            <label for="f-wam">رسالة جاهزة (اختياري)</label>
            <textarea id="f-wam" name="message" class="input" placeholder="السلام عليكم...">${esc(v.message || '')}</textarea>
          </div>
        `;
        break;

      case 'social':
        html = `
          <div class="field-2">
            <div class="field">
              <label for="f-plat">المنصة</label>
              <select id="f-plat" name="platform" class="input">
                ${Object.entries(SOCIAL_PLATFORMS).map(([k, p]) => `<option value="${k}" ${v.platform === k ? 'selected' : ''}>${p.name}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="f-user">اسم المستخدم <span class="req">*</span></label>
              <input id="f-user" name="username" class="input" type="text" dir="ltr" placeholder="username" value="${esc(v.username || '')}" required />
            </div>
          </div>
        `;
        break;

      case 'app':
        html = `
          <div class="field">
            <label for="f-app-preset">اختر تطبيقاً مشهوراً</label>
            <select id="f-app-preset" class="input">
              ${ANDROID_APPS.map((a) => `<option value="${a.pkg}" ${v.packageName === a.pkg ? 'selected' : ''}>${a.name}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="f-pkg">معرّف حزمة التطبيق (Package Name) <span class="req">*</span></label>
            <input id="f-pkg" name="packageName" class="input" type="text" dir="ltr" placeholder="com.whatsapp" value="${esc(v.packageName || 'com.google.android.apps.maps')}" required />
          </div>
        `;
        break;

      case 'location':
        html = `
          <div class="field-2">
            <div class="field">
              <label for="f-lat">خط العرض (Latitude) <span class="req">*</span></label>
              <input id="f-lat" name="lat" class="input" type="text" dir="ltr" placeholder="24.7136" value="${esc(v.lat || '')}" required />
            </div>
            <div class="field">
              <label for="f-lng">خط الطول (Longitude) <span class="req">*</span></label>
              <input id="f-lng" name="lng" class="input" type="text" dir="ltr" placeholder="46.6753" value="${esc(v.lng || '')}" required />
            </div>
          </div>
          <div>
            <button type="button" class="btn-soft btn-sm" id="btn-get-gps">تحديد موقعي الحالي تلقائياً</button>
          </div>
        `;
        break;

      case 'phone':
        html = `
          <div class="field">
            <label for="f-tel">رقم الهاتف <span class="req">*</span></label>
            <input id="f-tel" name="phone" class="input" type="tel" dir="ltr" placeholder="+966500000000" value="${esc(v.phone || '')}" required />
          </div>
        `;
        break;

      case 'sms':
        html = `
          <div class="field">
            <label for="f-smsp">رقم المستلم <span class="req">*</span></label>
            <input id="f-smsp" name="phone" class="input" type="tel" dir="ltr" placeholder="0500000000" value="${esc(v.phone || '')}" required />
          </div>
          <div class="field">
            <label for="f-smsb">نص الرسالة</label>
            <textarea id="f-smsb" name="body" class="input" placeholder="اكتب نص الرسالة...">${esc(v.body || '')}</textarea>
          </div>
        `;
        break;

      case 'email':
        html = `
          <div class="field">
            <label for="f-to">البريد الإلكتروني للمستلم <span class="req">*</span></label>
            <input id="f-to" name="to" class="input" type="email" dir="ltr" placeholder="info@example.com" value="${esc(v.to || '')}" required />
          </div>
          <div class="field">
            <label for="f-sub">الموضوع</label>
            <input id="f-sub" name="subject" class="input" type="text" placeholder="عنوان الرسالة" value="${esc(v.subject || '')}" />
          </div>
          <div class="field">
            <label for="f-eb">محتوى البريد</label>
            <textarea id="f-eb" name="body" class="input" placeholder="اكتب رسالتك...">${esc(v.body || '')}</textarea>
          </div>
        `;
        break;

      case 'ice':
        html = `
          <div class="field-2">
            <div class="field">
              <label for="f-icename">الاسم الكامل <span class="req">*</span></label>
              <input id="f-icename" name="name" class="input" type="text" placeholder="الاسم" value="${esc(v.name || '')}" required />
            </div>
            <div class="field">
              <label for="f-blood">فصيلة الدم</label>
              <select id="f-blood" name="blood" class="input">
                ${['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => `<option value="${b}" ${v.blood === b ? 'selected' : ''}>${b}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="field-2">
            <div class="field">
              <label for="f-allergy">الحساسية / الأدوية</label>
              <input id="f-allergy" name="allergies" class="input" type="text" placeholder="لا يوجد" value="${esc(v.allergies || '')}" />
            </div>
            <div class="field">
              <label for="f-icec">رقم التواصل للطوارئ <span class="req">*</span></label>
              <input id="f-icec" name="contact" class="input" type="tel" dir="ltr" placeholder="0500000000" value="${esc(v.contact || '')}" required />
            </div>
          </div>
        `;
        break;

      case 'text':
        html = `
          <div class="field">
            <label for="f-txt">النص المخصص <span class="req">*</span></label>
            <textarea id="f-txt" name="text" class="input" rows="4" placeholder="اكتب ملاحظتك أو رسالتك هنا..." required>${esc(v.text || '')}</textarea>
          </div>
        `;
        break;

      case 'custom':
        html = `
          <div class="field">
            <label for="f-mime">نوع البيانات (MIME Type) <span class="req">*</span></label>
            <input id="f-mime" name="mediaType" class="input" type="text" dir="ltr" placeholder="application/json" value="${esc(v.mediaType || 'application/json')}" required />
          </div>
          <div class="field">
            <label for="f-mcontent">المحتوى <span class="req">*</span></label>
            <textarea id="f-mcontent" name="content" class="input" dir="ltr" rows="4" placeholder='{"action":"open"}' required>${esc(v.content || '')}</textarea>
          </div>
        `;
        break;
    }

    box.innerHTML = html;

    box.querySelectorAll('input, select, textarea').forEach((el) => {
      el.addEventListener('input', updateVirtualCardAndMeter);
      el.addEventListener('change', updateVirtualCardAndMeter);
    });

    box.querySelectorAll('[data-fill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = $(btn.dataset.fill);
        if (target) {
          target.value = btn.dataset.val;
          target.focus();
          updateVirtualCardAndMeter();
        }
      });
    });

    const appSel = $('#f-app-preset');
    if (appSel) {
      appSel.addEventListener('change', () => {
        if (appSel.value) {
          $('#f-pkg').value = appSel.value;
          updateVirtualCardAndMeter();
        }
      });
    }

    const gpsBtn = $('#btn-get-gps');
    if (gpsBtn) {
      gpsBtn.addEventListener('click', () => {
        if (!navigator.geolocation) return toast('المتصفح لا يدعم GPS.', 'error');
        gpsBtn.textContent = 'جاري تحديد موقعك...';
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            $('#f-lat').value = pos.coords.latitude.toFixed(6);
            $('#f-lng').value = pos.coords.longitude.toFixed(6);
            gpsBtn.textContent = 'تم تحديث إحداثيات موقعك';
            updateVirtualCardAndMeter();
          },
          () => {
            gpsBtn.textContent = 'تحديد موقعي الحالي تلقائياً';
            toast('تعذر الوصول للموقع الجغرافي.', 'error');
          },
          { enableHighAccuracy: true, timeout: 9000 }
        );
      });
    }
  }

  function normalizeUrl(u) {
    if (!u) return '';
    return /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(u) ? u : 'https://' + u;
  }

  function buildPayloadFromForm(strict = false) {
    const fd = new FormData($('#nfc-write-form'));
    const g = (k) => String(fd.get(k) || '').trim();
    const id = state.activeService;
    const svc = SERVICES.find((s) => s.id === id) || SERVICES[0];

    switch (id) {
      case 'url':
      case 'menu':
      case 'meeting':
      case 'media':
      case 'payment':
      case 'file': {
        const raw = g('url');
        if (!raw) return strict ? { error: 'يرجى إدخال الرابط أولاً.' } : null;
        const uri = normalizeUrl(raw);
        return { serviceId: id, icon: svc.icon, ndefType: 'url', label: svc.name, uri, headline: uri, subline: svc.desc, summary: uri };
      }

      case 'review': {
        const raw = g('reviewUrl');
        if (!raw) return strict ? { error: 'يرجى إدخال رابط تقييم جوجل.' } : null;
        const uri = normalizeUrl(raw);
        return { serviceId: id, icon: svc.icon, ndefType: 'url', label: svc.name, uri, headline: 'صفحة تقييم Google', subline: uri, summary: uri };
      }

      case 'wifi': {
        const ssid = g('ssid');
        const password = g('password');
        const auth = g('auth') || 'WPA2';
        if (!ssid) return strict ? { error: 'يرجى إدخال اسم شبكة الواي فاي.' } : null;
        return {
          serviceId: id, icon: svc.icon, ndefType: 'wifi', label: svc.name,
          wifi: { ssid, password, auth },
          headline: ssid,
          subline: `اتصال Wi-Fi تلقائي • حماية ${auth}`,
          summary: `${ssid} (${auth})`
        };
      }

      case 'vcard': {
        const fullName = g('fullName'), phone = g('phone'), org = g('org'), title = g('title'), email = g('email'), website = g('website');
        if (!fullName && !phone) return strict ? { error: 'أدخل الاسم أو رقم الجوال على الأقل.' } : null;
        return {
          serviceId: id, icon: svc.icon, ndefType: 'vcard', label: svc.name,
          vcard: { fullName, phone, org, title, email, website },
          headline: fullName || phone,
          subline: [title, org, phone].filter(Boolean).join(' • ') || 'بطاقة تواصل vCard',
          summary: `${fullName || 'جهة اتصال'} — ${phone || email}`
        };
      }

      case 'whatsapp': {
        const phone = g('phone').replace(/[^\d]/g, '');
        const msg = g('message');
        if (!phone) return strict ? { error: 'يرجى إدخال رقم الواتساب.' } : null;
        const uri = `https://wa.me/${phone}${msg ? `?text=${encodeURIComponent(msg)}` : ''}`;
        return { serviceId: id, icon: svc.icon, ndefType: 'url', label: svc.name, uri, headline: `+${phone}`, subline: msg || 'محادثة واتساب فورية', summary: `+${phone}` };
      }

      case 'social': {
        const platform = g('platform') || 'instagram';
        const username = g('username').replace(/^@+/, '');
        if (!username) return strict ? { error: 'يرجى إدخال اسم المستخدم.' } : null;
        const p = SOCIAL_PLATFORMS[platform] || SOCIAL_PLATFORMS.instagram;
        const uri = p.prefix + username;
        return { serviceId: id, icon: svc.icon, ndefType: 'url', label: p.name.split(' ')[0], uri, headline: `@${username}`, subline: uri, summary: uri };
      }

      case 'app': {
        const packageName = g('packageName');
        if (!packageName) return strict ? { error: 'يرجى إدخال معرّف التطبيق (Package Name).' } : null;
        return { serviceId: id, icon: svc.icon, ndefType: 'aar', label: svc.name, packageName, headline: packageName, subline: 'تشغيل تطبيق أندرويد مباشرة (AAR)', summary: packageName };
      }

      case 'location': {
        const lat = g('lat'), lng = g('lng');
        if (!lat || !lng) return strict ? { error: 'يرجى إدخال خط العرض والطول.' } : null;
        const uri = `https://maps.google.com/?q=${encodeURIComponent(lat)},${encodeURIComponent(lng)}`;
        return { serviceId: id, icon: svc.icon, ndefType: 'url', label: svc.name, uri, headline: `${lat}, ${lng}`, subline: 'فتح الموقع على خرائط جوجل', summary: `${lat}, ${lng}` };
      }

      case 'phone': {
        const phone = g('phone').replace(/\s+/g, '');
        if (!phone) return strict ? { error: 'يرجى إدخال رقم الهاتف.' } : null;
        return { serviceId: id, icon: svc.icon, ndefType: 'url', label: svc.name, uri: `tel:${phone}`, headline: phone, subline: 'اتصال هاتفي فوري', summary: phone };
      }

      case 'sms': {
        const phone = g('phone').replace(/\s+/g, '');
        const body = g('body');
        if (!phone) return strict ? { error: 'يرجى إدخال رقم المستلم.' } : null;
        const uri = `sms:${phone}${body ? `?body=${encodeURIComponent(body)}` : ''}`;
        return { serviceId: id, icon: svc.icon, ndefType: 'url', label: svc.name, uri, headline: phone, subline: body || 'رسالة SMS جاهزة', summary: phone };
      }

      case 'email': {
        const to = g('to'), subject = g('subject'), body = g('body');
        if (!to) return strict ? { error: 'يرجى إدخال البريد الإلكتروني.' } : null;
        const q = [];
        if (subject) q.push(`subject=${encodeURIComponent(subject)}`);
        if (body) q.push(`body=${encodeURIComponent(body)}`);
        const uri = `mailto:${to}${q.length ? '?' + q.join('&') : ''}`;
        return { serviceId: id, icon: svc.icon, ndefType: 'url', label: svc.name, uri, headline: to, subline: subject || 'بريد إلكتروني جاهز', summary: to };
      }

      case 'ice': {
        const name = g('name'), blood = g('blood'), allergies = g('allergies') || 'لا يوجد', contact = g('contact');
        if (!name || !contact) return strict ? { error: 'أدخل الاسم ورقم الطوارئ.' } : null;
        const text = `بطاقة طوارئ (ICE)\nالاسم: ${name}\nفصيلة الدم: ${blood}\nالحساسية: ${allergies}\nرقم الطوارئ: ${contact}`;
        return { serviceId: id, icon: svc.icon, ndefType: 'text', label: svc.name, text, headline: `${name} (${blood})`, subline: `طوارئ: ${contact}`, summary: `${name} • ${blood} • ${contact}` };
      }

      case 'text': {
        const text = g('text');
        if (!text) return strict ? { error: 'يرجى إدخال النص.' } : null;
        return { serviceId: id, icon: svc.icon, ndefType: 'text', label: svc.name, text, headline: text.slice(0, 42), subline: `${text.length} حرف`, summary: text.slice(0, 60) };
      }

      case 'custom': {
        const mediaType = g('mediaType') || 'application/json';
        const content = g('content');
        if (!content) return strict ? { error: 'يرجى إدخال محتوى البيانات.' } : null;
        return { serviceId: id, icon: svc.icon, ndefType: 'mime', label: mediaType, mediaType, content, headline: mediaType, subline: content.slice(0, 50), summary: `${mediaType}: ${content.slice(0, 40)}` };
      }
    }
    return null;
  }

  function updateVirtualCardAndMeter() {
    const payload = buildPayloadFromForm(false);
    const items = payload ? [...state.queue, payload] : [...state.queue];
    const bytes = NFCCore.estimateNDEFBytes(items.map(NFCCore.buildNDEFRecord));

    // Update Interactive NFC Card
    if (payload) {
      $('#vcard-headline').textContent = payload.headline;
      $('#vcard-subline').textContent = payload.subline;
    } else {
      $('#vcard-headline').textContent = 'أدخل بيانات القطعة بالأسفل';
      $('#vcard-subline').textContent = 'معاينة فورية لمحتوى شريحة الـ NFC قبل الكتابة';
    }

    $('#vcard-bytes').textContent = `${bytes} بايت`;
    $('#vcard-chip-fit').textContent =
      bytes === 0 ? 'جاهز للكتابة' : bytes <= 144 ? 'يناسب NTAG213+' : bytes <= 504 ? 'يناسب NTAG215+' : bytes <= 888 ? 'يناسب NTAG216' : 'يحتاج DESFire';

    // Capacity Meter
    $('#payload-bytes').textContent = `${bytes} بايت`;
    const pct = Math.min(100, Math.round((bytes / 888) * 100));
    const fill = $('#capacity-fill');
    fill.style.width = `${pct}%`;
    fill.classList.toggle('warn', bytes > 504);

    [['#chip-213', 144], ['#chip-215', 504], ['#chip-216', 888]].forEach(([sel, max]) => {
      const el = $(sel);
      el.classList.remove('ok', 'over');
      if (bytes > 0) el.classList.add(bytes <= max ? 'ok' : 'over');
    });
  }

  // ==================== QUEUE ====================
  function renderQueue() {
    const list = $('#queue-list');
    $('#queue-count').textContent = state.queue.length;
    $('#btn-clear-queue').hidden = state.queue.length === 0;
    $('#btn-write-queue').hidden = state.queue.length === 0;

    list.innerHTML = state.queue
      .map(
        (it, i) => `
      <li class="stack-item">
        <div class="stack-item-info">
          <strong>${esc(it.label)}</strong>
          <span>${esc(it.summary)}</span>
        </div>
        <button type="button" class="ghost-btn danger" data-rm-q="${i}">حذف</button>
      </li>
    `
      )
      .join('');

    list.querySelectorAll('[data-rm-q]').forEach((b) => {
      b.addEventListener('click', () => {
        state.queue.splice(Number(b.dataset.rmQ), 1);
        renderQueue();
        updateVirtualCardAndMeter();
      });
    });
  }

  // ==================== CHIP INSPECTOR & IDENTIFIER ====================
  function renderChipSelector() {
    const wrap = $('#chip-selector-pills');
    const detectedId = state.lastScan ? state.lastScan.analysis.matchedChipId : null;

    wrap.innerHTML = NFCCore.NFC_CHIPS.map(
      (c) => `
      <button type="button" class="chip-pill ${c.id === state.selectedChipId ? 'active' : ''} ${c.id === detectedId ? 'detected' : ''}" data-chip-id="${c.id}">
        <span>${c.name}</span>
        <span class="cap">${c.capacity}B</span>
      </button>
    `
    ).join('');

    wrap.querySelectorAll('[data-chip-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedChipId = btn.dataset.chipId;
        renderChipSelector();
        renderChipDossier();
        renderComparisonTable();
      });
    });
  }

  function renderChipDossier() {
    const chip = NFCCore.getChipById(state.selectedChipId);
    const used = state.scannedUsedBytes;
    const total = chip.capacity;
    const remaining = Math.max(0, total - used);
    const usedRatio = Math.min(1, used / total);

    $('#dossier-manufacturer').textContent = chip.manufacturer;
    $('#dossier-chip-name').textContent = chip.name;
    $('#dossier-standard').textContent = chip.standard;
    $('#dossier-tier').textContent = chip.tier;

    // SVG Donut Gauge (shows remaining space brightly!)
    const freeRatio = Math.max(0, remaining / total);
    const offset = DONUT_CIRCUMFERENCE * (1 - freeRatio);
    const donut = $('#donut-progress');
    donut.setAttribute('stroke-dasharray', DONUT_CIRCUMFERENCE.toFixed(2));
    donut.setAttribute('stroke-dashoffset', offset.toFixed(2));
    donut.style.stroke = usedRatio > 0.85 ? 'var(--rose)' : usedRatio > 0.6 ? 'var(--amber)' : 'var(--teal)';

    $('#donut-remaining').textContent = `${remaining} B`;
    $('#stat-total').textContent = `${total} بايت`;
    $('#stat-used').textContent = `${used} بايت`;
    $('#stat-free').textContent = `${remaining} بايت (${Math.round(freeRatio * 100)}%)`;

    // Sync top Scan Result summary if visible
    if (state.lastScan) {
      $('#res-chip-name').textContent = chip.name;
      $('#res-free-space').textContent = `${remaining} بايت`;
      $('#res-used-label').textContent = `المستخدم: ${used} بايت (${Math.round(usedRatio * 100)}%)`;
      $('#res-total-label').textContent = `السعة الكلية: ${total} بايت`;
      const bar = $('#res-bar-fill');
      bar.style.width = `${Math.min(100, Math.round(usedRatio * 100))}%`;
      bar.classList.toggle('warn', usedRatio > 0.8);
      $('#tel-std').textContent = chip.standard.split('•')[0].trim();
    }

    // Knowledge Details
    $('#dossier-summary').textContent = chip.summary;
    $('#dossier-highlights').innerHTML = chip.highlights.map((h) => `<li>${esc(h)}</li>`).join('');
    $('#dossier-advantage').textContent = chip.advantage;
    $('#dossier-uses').innerHTML = chip.bestUses.map((u) => `<span class="use-tag">${esc(u)}</span>`).join('');
  }

  function renderComparisonTable() {
    const tbody = $('#chips-compare-tbody');
    tbody.innerHTML = NFCCore.NFC_CHIPS.map(
      (c) => `
      <tr class="${c.id === state.selectedChipId ? 'selected' : ''}" data-row-chip="${c.id}">
        <td><strong>${c.name}</strong></td>
        <td>${c.capacity} بايت</td>
        <td>${c.security}</td>
        <td>${c.shortAdvantage}</td>
        <td>${c.compatibility}</td>
      </tr>
    `
    ).join('');

    tbody.querySelectorAll('[data-row-chip]').forEach((row) => {
      row.addEventListener('click', () => {
        state.selectedChipId = row.dataset.rowChip;
        renderChipSelector();
        renderChipDossier();
        renderComparisonTable();
        $('#chip-dossier').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  // ==================== NFC SHEET & OPERATIONS ====================
  function openSheet({ title, subtitle, onSim }) {
    $('#nfc-sheet-title').textContent = title;
    $('#nfc-sheet-subtitle').textContent = subtitle;
    $('#sheet-core-icon').classList.remove('success');
    $('#sheet-sim-action').hidden = !state.simulation;
    state.pendingSimCb = onSim || null;
    $('#nfc-sheet-backdrop').hidden = false;
  }

  function closeSheet() {
    $('#nfc-sheet-backdrop').hidden = true;
    state.pendingSimCb = null;
    if (state.abortCtrl) {
      state.abortCtrl.abort();
      state.abortCtrl = null;
    }
  }

  function finishSheet(title, subtitle) {
    $('#sheet-core-icon').classList.add('success');
    $('#nfc-sheet-title').textContent = title;
    $('#nfc-sheet-subtitle').textContent = subtitle;
    $('#sheet-sim-action').hidden = true;
    vibrate([60, 40, 80]);
    setTimeout(() => { $('#nfc-sheet-backdrop').hidden = true; }, 1050);
  }

  async function executeWrite(items) {
    if (!items.length) return;
    const env = NFCCore.getEnvironmentStatus();
    if (!state.simulation && !env.supported) {
      return toast('فعّل وضع المحاكاة للتجربة أو افتح الموقع عبر Chrome على أندرويد.', 'error');
    }

    if (state.simulation) {
      openSheet({
        title: 'محاكاة: قرّب قطعة الـ NFC',
        subtitle: `جاهز لكتابة ${items.length} سجل على القطعة الافتراضية...`,
        onSim: () => {
          const cur = NFCCore.loadVirtualTag();
          if (cur.locked) {
            closeSheet();
            return toast('القطعة الافتراضية مقفلة للقراءة فقط!', 'error');
          }
          NFCCore.saveVirtualTag(items, false);
          addHistory('write', items);
          finishSheet('تمت البرمجة بنجاح', 'القطعة الافتراضية جاهزة للفحص الآن.');
          toast('تمت البرمجة بنجاح (وضع المحاكاة).', 'success');
        }
      });
      return;
    }

    state.abortCtrl = new AbortController();
    openSheet({
      title: 'قرّب قطعة الـ NFC الآن',
      subtitle: 'ثبّت القطعة خلف الجوال حتى تكتمل البرمجة...'
    });
    try {
      await NFCCore.writeRealNFC(items, state.abortCtrl.signal);
      state.abortCtrl = null;
      addHistory('write', items);
      finishSheet('تمت البرمجة بنجاح', 'قطعة الـ NFC جاهزة للاستخدام.');
      toast('تمت الكتابة على قطعة الـ NFC بنجاح!', 'success');
    } catch (err) {
      state.abortCtrl = null;
      if (err && err.name === 'AbortError') return;
      closeSheet();
      toast(err.message || 'حدث خطأ أثناء الكتابة.', 'error');
    }
  }

  async function executeScan() {
    const env = NFCCore.getEnvironmentStatus();
    if (!state.simulation && !env.supported) {
      return toast('فعّل وضع المحاكاة للتجربة أو افتح الموقع عبر Chrome على أندرويد.', 'error');
    }

    if (state.simulation) {
      openSheet({
        title: 'محاكاة: فحص وقراءة الشريحة',
        subtitle: 'اضغط بالأسفل لتحليل آخر قطعة قمت ببرمجتها...',
        onSim: () => {
          const vtag = NFCCore.loadVirtualTag();
          const records = vtag.items.map((it) => ({
            label: it.label || 'سجل',
            display: it.ndefType === 'wifi'
              ? `الشبكة: ${it.wifi.ssid}\nالحماية: ${it.wifi.auth}`
              : it.ndefType === 'vcard'
              ? NFCCore.encodeVCard(it.vcard)
              : it.uri || it.text || it.packageName || it.content || it.summary,
            href: it.uri || null,
            rawText: it.uri || it.text || it.packageName || it.summary
          }));
          handleScanResult({ serialNumber: vtag.serialNumber, records, rawByteSize: vtag.byteSize, rawItems: vtag.items });
          finishSheet('تم تحليل الشريحة بنجاح', `المستخدم: ${vtag.byteSize} بايت`);
        }
      });
      return;
    }

    state.abortCtrl = new AbortController();
    openSheet({
      title: 'قرّب قطعة الـ NFC للفحص',
      subtitle: 'جاري انتظار الشريحة لتحليل نوعها والمساحة المتبقية...'
    });
    try {
      const res = await NFCCore.readRealNFC(state.abortCtrl.signal);
      state.abortCtrl = null;
      handleScanResult(res);
      finishSheet('تم تحليل الشريحة بنجاح', `تم العثور على ${res.records.length} سجل.`);
    } catch (err) {
      state.abortCtrl = null;
      if (err && err.name === 'AbortError') return;
      closeSheet();
      toast(err.message || 'تعذرت قراءة القطعة.', 'error');
    }
  }

  function handleScanResult(res) {
    const analysis = NFCCore.analyzeScannedTag(res.serialNumber, res.records, res.rawByteSize);
    state.lastScan = { ...res, analysis };
    state.scannedUsedBytes = analysis.usedBytes;
    state.selectedChipId = analysis.matchedChipId;

    // Show telemetry bar & hint
    $('#tel-uid').textContent = analysis.serialNumber;
    $('#tel-vendor').textContent = analysis.vendor;
    $('#res-rec-count').textContent = res.records.length ? `${res.records.length} سجل` : 'فارغة';
    $('#chip-match-hint').textContent = analysis.confidenceNote;

    // Render Scanned Records right at the top
    const card = $('#read-result-card');
    card.hidden = false;
    $('#read-meta-summary').textContent = `${new Date().toLocaleTimeString('ar-SA')}`;
    $('#read-records-list').innerHTML = res.records.length
      ? res.records
          .map(
            (r, i) => `
          <div class="record-row">
            <div class="record-row-top">
              <span class="badge-subtle">سجل #${i + 1} • ${esc(r.label)}</span>
              ${r.href ? `<a href="${esc(r.href)}" target="_blank" rel="noopener" class="ghost-btn">فتح الرابط ↗</a>` : ''}
            </div>
            <div class="record-row-body">${esc(r.display)}</div>
          </div>
        `
          )
          .join('')
      : '<p class="stack-hint">القطعة فارغة حالياً — المساحة الكاملة متاحة للبرمجة.</p>';

    renderChipSelector();
    renderChipDossier();
    renderComparisonTable();

    setTimeout(() => {
      card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 350);

    addHistory('read', [
      {
        icon: 'url',
        label: `فحص ${NFCCore.getChipById(analysis.matchedChipId).name}`,
        summary: res.records[0] ? res.records[0].display.slice(0, 55) : `UID: ${analysis.serialNumber}`
      }
    ]);
  }

  async function executeErase() {
    const env = NFCCore.getEnvironmentStatus();
    if (!state.simulation && !env.supported) return toast('فعّل وضع المحاكاة أو افتح عبر Chrome على أندرويد.', 'error');

    if (state.simulation) {
      openSheet({
        title: 'محاكاة: مسح وتهيئة الشريحة',
        subtitle: 'سيتم تفريغ الشريحة الافتراضية بالكامل...',
        onSim: () => {
          NFCCore.saveVirtualTag([], false);
          state.scannedUsedBytes = 0;
          renderChipDossier();
          finishSheet('تم المسح بنجاح', 'المساحة الكاملة للشريحة متاحة الآن.');
        }
      });
      return;
    }

    state.abortCtrl = new AbortController();
    openSheet({ title: 'قرّب الشريحة لمسحها', subtitle: 'سيتم تهيئة القطعة وتفريغ محتواها...' });
    try {
      await NFCCore.eraseRealNFC(state.abortCtrl.signal);
      state.abortCtrl = null;
      state.scannedUsedBytes = 0;
      renderChipDossier();
      finishSheet('تم المسح بنجاح', 'الشريحة فارغة وجاهزة للبرمجة.');
    } catch (err) {
      state.abortCtrl = null;
      if (err && err.name === 'AbortError') return;
      closeSheet();
      toast(err.message || 'تعذر مسح الشريحة.', 'error');
    }
  }

  async function executeLock() {
    $('#lock-modal-backdrop').hidden = true;
    const env = NFCCore.getEnvironmentStatus();
    if (!state.simulation && !env.supported) return toast('فعّل وضع المحاكاة أو افتح عبر Chrome على أندرويد.', 'error');

    if (state.simulation) {
      openSheet({
        title: 'محاكاة: قفل الشريحة نهائياً',
        subtitle: 'اضغط بالأسفل لقفل القطعة الافتراضية...',
        onSim: () => {
          const cur = NFCCore.loadVirtualTag();
          NFCCore.saveVirtualTag(cur.items, true);
          finishSheet('تم القفل النهائي', 'القطعة الافتراضية أصبحت للقراءة فقط.');
        }
      });
      return;
    }

    state.abortCtrl = new AbortController();
    openSheet({ title: 'قرّب الشريحة لقفلها نهائياً', subtitle: 'إجراء دائم لا يمكن التراجع عنه...' });
    try {
      await NFCCore.lockRealNFC(state.abortCtrl.signal);
      state.abortCtrl = null;
      finishSheet('تم القفل بنجاح', 'الشريحة محمية للقراءة فقط.');
    } catch (err) {
      state.abortCtrl = null;
      if (err && err.name === 'AbortError') return;
      closeSheet();
      toast(err.message || 'تعذر قفل الشريحة.', 'error');
    }
  }

  // ==================== IDEAS ====================
  function renderIdeas() {
    const grid = $('#ideas-grid');
    const q = state.ideaSearch.trim().toLowerCase();
    const list = (window.NFC_IDEAS || []).filter((it) => {
      const catOk = state.ideaCat === 'all' || it.category === state.ideaCat;
      const qOk = !q || it.title.toLowerCase().includes(q) || it.desc.toLowerCase().includes(q);
      return catOk && qOk;
    });

    if (!list.length) {
      grid.innerHTML = '<div class="empty-box" style="grid-column:1/-1"><h3>لا توجد نتائج</h3><p>جرّب كلمة بحث أخرى.</p></div>';
      return;
    }

    grid.innerHTML = list
      .map(
        (it) => `
      <article class="idea-card">
        <div>
          <div class="idea-head">
            <span class="idea-ico">${ICONS[it.icon] || ICONS.url}</span>
            <span class="badge-subtle">الأنسب: ${it.chip}</span>
          </div>
          <h3>${esc(it.title)}</h3>
          <p>${esc(it.desc)}</p>
          <p class="idea-tip">${esc(it.tip)}</p>
        </div>
        <button type="button" class="btn-soft btn-sm btn-block" data-use-idea="${it.id}">تجهيز الفكرة في الاستوديو ←</button>
      </article>
    `
      )
      .join('');

    grid.querySelectorAll('[data-use-idea]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idea = window.NFC_IDEAS.find((x) => x.id === btn.dataset.useIdea);
        if (!idea) return;
        state.serviceCat = 'all';
        renderServiceCats();
        renderServicesGrid();
        switchTab('studio');
        selectService(idea.presetType, idea.presetValues);
        toast(`تم تجهيز قالب "${idea.title}" في الاستوديو.`, 'success');
      });
    });
  }

  // ==================== HISTORY ====================
  function loadHistory() {
    try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); } catch { return []; }
  }

  function saveHistory() {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(state.history.slice(0, 60)));
  }

  function addHistory(action, items) {
    const first = items[0] || { icon: 'url', label: 'سجل', summary: '' };
    state.history.unshift({
      id: Date.now().toString(36),
      action,
      ts: new Date().toISOString(),
      icon: first.icon || 'url',
      title: action === 'write' ? (items.length > 1 ? `برمجة حزمة (${items.length} سجلات)` : `برمجة: ${first.label}`) : first.label,
      summary: first.summary || '',
      items
    });
    saveHistory();
    renderHistory();
  }

  function renderHistory() {
    const list = $('#history-list');
    if (!state.history.length) {
      list.innerHTML = '<div class="empty-box"><h3>السجل فارغ حالياً</h3><p>ستُحفظ هنا كل قطع الـ NFC التي تبرمجها أو تفحصها تلقائياً.</p></div>';
      return;
    }

    list.innerHTML = state.history
      .map(
        (h) => `
      <div class="history-row">
        <div class="history-left">
          <span class="history-ico">${ICONS[h.icon] || ICONS.url}</span>
          <div class="history-meta">
            <strong>${esc(h.title)}</strong>
            <p>${esc(h.summary)}</p>
            <time>${new Date(h.ts).toLocaleString('ar-SA', { dateStyle: 'medium', timeStyle: 'short' })}</time>
          </div>
        </div>
        <div class="history-btns">
          ${h.action === 'write' ? `<button type="button" class="btn-soft btn-sm" data-rw="${h.id}">إعادة البرمجة</button>` : ''}
          <button type="button" class="ghost-btn danger" data-dh="${h.id}">حذف</button>
        </div>
      </div>
    `
      )
      .join('');

    list.querySelectorAll('[data-rw]').forEach((b) => {
      b.addEventListener('click', () => {
        const item = state.history.find((x) => x.id === b.dataset.rw);
        if (item && item.items) executeWrite(item.items);
      });
    });

    list.querySelectorAll('[data-dh]').forEach((b) => {
      b.addEventListener('click', () => {
        state.history = state.history.filter((x) => x.id !== b.dataset.dh);
        saveHistory();
        renderHistory();
      });
    });
  }

  // ==================== PWA & EVENTS ====================
  function initPWA() {
    const btn = $('#btn-install-pwa');
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredPrompt = e;
      btn.hidden = false;
    });
    btn.addEventListener('click', async () => {
      if (!state.deferredPrompt) return;
      state.deferredPrompt.prompt();
      const { outcome } = await state.deferredPrompt.userChoice;
      if (outcome === 'accepted') btn.hidden = true;
      state.deferredPrompt = null;
    });
  }

  function bindEvents() {
    $('#nfc-write-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const p = buildPayloadFromForm(true);
      if (p.error) return toast(p.error, 'error');
      executeWrite([p]);
    });

    $('#btn-clear-form').addEventListener('click', () => {
      renderFormFields(state.activeService, {});
      updateVirtualCardAndMeter();
    });

    $('#btn-add-to-queue').addEventListener('click', () => {
      const p = buildPayloadFromForm(true);
      if (p.error) return toast(p.error, 'error');
      state.queue.push(p);
      renderQueue();
      updateVirtualCardAndMeter();
      toast('تمت الإضافة لحزمة السجلات.', 'success');
    });

    $('#btn-clear-queue').addEventListener('click', () => {
      state.queue = [];
      renderQueue();
      updateVirtualCardAndMeter();
    });

    $('#btn-write-queue').addEventListener('click', () => executeWrite([...state.queue]));

    // Inspector actions
    $('#btn-start-read').addEventListener('click', executeScan);
    $('#btn-erase-tag').addEventListener('click', executeErase);
    $('#btn-lock-tag').addEventListener('click', () => { $('#lock-modal-backdrop').hidden = false; });

    $('#btn-copy-read').addEventListener('click', async () => {
      if (!state.lastScan) return;
      const txt = state.lastScan.records.map((r) => r.display).join('\n---\n');
      try { await navigator.clipboard.writeText(txt); toast('تم نسخ المحتوى.', 'success'); }
      catch { toast('تعذر النسخ التلقائي.', 'error'); }
    });

    $('#btn-clone-tag').addEventListener('click', () => {
      if (!state.lastScan || !state.lastScan.records.length) return;
      const items = state.lastScan.rawItems || state.lastScan.records.map((r) =>
        r.href
          ? { icon: 'url', ndefType: 'url', label: 'رابط مستنسخ', uri: r.href, summary: r.href }
          : { icon: 'text', ndefType: 'text', label: 'نص مستنسخ', text: r.display, summary: r.display }
      );
      executeWrite(items);
    });

    // Sheet & Modals
    $('#btn-cancel-nfc').addEventListener('click', closeSheet);
    $('#btn-sim-tap').addEventListener('click', () => { if (state.pendingSimCb) state.pendingSimCb(); });
    $('#btn-close-lock').addEventListener('click', () => { $('#lock-modal-backdrop').hidden = true; });
    $('#btn-cancel-lock').addEventListener('click', () => { $('#lock-modal-backdrop').hidden = true; });
    $('#btn-confirm-lock').addEventListener('click', executeLock);

    // Ideas search & filter
    $('#ideas-search').addEventListener('input', (e) => {
      state.ideaSearch = e.target.value;
      renderIdeas();
    });
    $$('#ideas-filter-pills [data-cat]').forEach((pill) => {
      pill.addEventListener('click', () => {
        state.ideaCat = pill.dataset.cat;
        $$('#ideas-filter-pills [data-cat]').forEach((p) => p.classList.toggle('active', p === pill));
        renderIdeas();
      });
    });

    // History tools
    $('#btn-clear-history').addEventListener('click', () => {
      state.history = [];
      saveHistory();
      renderHistory();
      toast('تم مسح السجل.', 'info');
    });
    $('#btn-export-history').addEventListener('click', () => {
      if (!state.history.length) return toast('السجل فارغ حالياً.', 'info');
      const blob = new Blob([JSON.stringify(state.history, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nabd-nfc-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast('تم تحميل النسخة الاحتياطية.', 'success');
    });
  }

  // ==================== BOOT ====================
  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initEnv();
    initNav();
    renderServiceCats();
    renderServicesGrid();
    selectService('url');
    renderQueue();
    renderChipSelector();
    renderChipDossier();
    renderComparisonTable();
    renderIdeas();
    renderHistory();
    initPWA();
    bindEvents();
  });
})();
