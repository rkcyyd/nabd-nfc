/**
 * نبض NFC — Main Application Controller
 */
(function () {
  'use strict';

  const HISTORY_KEY = 'nabd_nfc_history_v1';
  const THEME_KEY = 'nabd_nfc_theme_v1';

  // ==================== PROGRAMMING TYPES ====================
  const WRITE_TYPES = [
    {
      id: 'url',
      name: 'رابط موقع',
      emoji: '🔗',
      badge: 'URL',
      desc: 'فتح أي موقع، رابط تقييم، منيو، أو صفحة تلقائياً عند لمس القطعة'
    },
    {
      id: 'wifi',
      name: 'شبكة Wi-Fi',
      emoji: '📶',
      badge: 'WSC Wi-Fi',
      desc: 'اتصال تلقائي بشبكة الواي فاي للضيوف بدون كتابة كلمة المرور'
    },
    {
      id: 'vcard',
      name: 'بطاقة تواصل',
      emoji: '🪪',
      badge: 'vCard 3.0',
      desc: 'حفظ الاسم والرقم والإيميل والوظيفة مباشرة في جهات الاتصال'
    },
    {
      id: 'whatsapp',
      name: 'واتساب',
      emoji: '💬',
      badge: 'WhatsApp',
      desc: 'فتح محادثة واتساب مباشرة مع إمكانية تجهيز رسالة مسبقة'
    },
    {
      id: 'social',
      name: 'تواصل اجتماعي',
      emoji: '📱',
      badge: 'Social',
      desc: 'فتح حساب إنستغرام، سناب شات، تيك توك، X، تيليجرام أو لينكدإن'
    },
    {
      id: 'phone',
      name: 'اتصال هاتفي',
      emoji: '📞',
      badge: 'TEL',
      desc: 'فتح شاشة الاتصال برقم محدد بلمسة واحدة'
    },
    {
      id: 'sms',
      name: 'رسالة SMS',
      emoji: '📩',
      badge: 'SMS',
      desc: 'تجهيز رسالة نصية قصيرة لرقم محدد بنص مسبق'
    },
    {
      id: 'email',
      name: 'بريد إلكتروني',
      emoji: '✉️',
      badge: 'Mailto',
      desc: 'فتح تطبيق البريد مع المستلم والموضوع والرسالة جاهزة'
    },
    {
      id: 'text',
      name: 'نص مخصص',
      emoji: '📝',
      badge: 'Text',
      desc: 'تخزين ملاحظة، بطاقة طوارئ، أو رسالة نصية داخل الشريحة'
    },
    {
      id: 'location',
      name: 'موقع خرائط',
      emoji: '📍',
      badge: 'Maps',
      desc: 'فتح موقع جغرافي محدد مباشرة على خرائط جوجل'
    }
  ];

  const SOCIAL_PLATFORMS = {
    instagram: { name: 'إنستغرام (Instagram)', prefix: 'https://instagram.com/' },
    snapchat: { name: 'سناب شات (Snapchat)', prefix: 'https://snapchat.com/add/' },
    tiktok: { name: 'تيك توك (TikTok)', prefix: 'https://tiktok.com/@' },
    x: { name: 'إكس (X / Twitter)', prefix: 'https://x.com/' },
    telegram: { name: 'تيليجرام (Telegram)', prefix: 'https://t.me/' },
    linkedin: { name: 'لينكدإن (LinkedIn)', prefix: 'https://linkedin.com/' },
    youtube: { name: 'يوتيوب (YouTube)', prefix: 'https://youtube.com/@' }
  };

  // ==================== APP STATE ====================
  const state = {
    activeTab: 'write',
    activeType: 'url',
    simulation: false,
    queue: [],
    history: loadHistory(),
    lastReadResult: null,
    activeAbortController: null,
    pendingSimCallback: null,
    ideaCategory: 'all',
    ideaSearch: '',
    deferredInstallPrompt: null
  };

  // ==================== DOM HELPERS ====================
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg, type = 'info') {
    const container = $('#toast-container');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    const icon = type === 'success' ? '✅' : type === 'error' ? '⚠️' : 'ℹ️';
    el.innerHTML = `<span>${icon}</span><span>${escapeHtml(msg)}</span>`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(-6px)';
      el.style.transition = '0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 3400);
  }

  function vibrate(pattern) {
    if (navigator.vibrate) {
      try { navigator.vibrate(pattern); } catch {}
    }
  }

  // ==================== THEME ====================
  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || 'dark';
    applyTheme(saved);
    $('#btn-theme').addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      localStorage.setItem(THEME_KEY, next);
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = $('#theme-color-meta');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#070B14' : '#F4F7FB');
  }

  // ==================== ENV & SIMULATION ====================
  function initEnvironment() {
    const env = NFCCore.getEnvironmentStatus();
    const toggle = $('#toggle-simulation');

    // Auto-enable simulation on desktop or unsupported environments for smooth UX
    if (!env.supported) {
      state.simulation = true;
      toggle.checked = true;
    }

    updateStatusBanner();

    toggle.addEventListener('change', () => {
      state.simulation = toggle.checked;
      updateStatusBanner();
      showToast(
        state.simulation
          ? 'تم تفعيل وضع المحاكاة — يمكنك تجربة كل الميزات بدون شريحة.'
          : 'تم إيقاف وضع المحاكاة — سيتم استخدام حساس الـ NFC الحقيقي.',
        'info'
      );
    });
  }

  function updateStatusBanner() {
    const env = NFCCore.getEnvironmentStatus();
    const dot = $('#status-dot');
    const title = $('#status-title');
    const desc = $('#status-desc');

    dot.className = 'status-dot';
    if (state.simulation) {
      dot.classList.add('sim');
      title.textContent = 'وضع المحاكاة مفعل (للتجربة والمعاينة)';
      desc.textContent = env.supported
        ? 'جهازك يدعم NFC الحقيقي! أطفئ المحاكاة للكتابة على القطع الفعلية.'
        : env.desc;
    } else if (env.supported) {
      dot.classList.add('ready');
      title.textContent = env.title;
      desc.textContent = env.desc;
    } else {
      title.textContent = env.title;
      desc.textContent = env.desc;
    }
  }

  // ==================== NAVIGATION ====================
  function initNavigation() {
    const buttons = $$('[data-tab]');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    $('#btn-open-ideas-shortcut').addEventListener('click', () => switchTab('ideas'));
  }

  function switchTab(tabId) {
    state.activeTab = tabId;
    $$('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === `panel-${tabId}`));
    $$('[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabId));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ==================== WRITE TYPE GRID & DYNAMIC FORMS ====================
  function renderTypeGrid() {
    const grid = $('#write-type-grid');
    grid.innerHTML = WRITE_TYPES.map(
      (t) => `
      <button type="button" class="type-card ${t.id === state.activeType ? 'active' : ''}" data-type="${t.id}" role="tab" aria-selected="${t.id === state.activeType}">
        <span class="type-emoji">${t.emoji}</span>
        <span>${t.name}</span>
      </button>
    `
    ).join('');

    grid.querySelectorAll('.type-card').forEach((card) => {
      card.addEventListener('click', () => selectWriteType(card.dataset.type));
    });
  }

  function selectWriteType(typeId, presetValues = null) {
    state.activeType = typeId;
    const typeObj = WRITE_TYPES.find((t) => t.id === typeId) || WRITE_TYPES[0];

    $$('.type-card').forEach((c) => {
      const active = c.dataset.type === typeId;
      c.classList.toggle('active', active);
      c.setAttribute('aria-selected', active);
    });

    $('#form-type-icon').textContent = typeObj.emoji;
    $('#form-type-title').textContent = typeObj.name;
    $('#form-type-desc').textContent = typeObj.desc;
    $('#preview-record-type').textContent = typeObj.badge;

    renderDynamicForm(typeId, presetValues);
    updateLivePreviewAndCapacity();
  }

  function renderDynamicForm(typeId, vals = {}) {
    vals = vals || {};
    const container = $('#dynamic-form-fields');
    let html = '';

    switch (typeId) {
      case 'url':
        html = `
          <div class="field">
            <label for="f-url">الرابط الإلكتروني <span class="req">*</span></label>
            <input id="f-url" name="url" class="input" type="url" dir="ltr" placeholder="https://example.com" value="${escapeHtml(vals.url || '')}" required />
            <div class="quick-presets">
              <button type="button" class="preset-chip" data-fill-url="https://youtube.com/">YouTube</button>
              <button type="button" class="preset-chip" data-fill-url="https://maps.google.com/">Google Maps</button>
              <button type="button" class="preset-chip" data-fill-url="https://linktr.ee/">Linktree</button>
              <button type="button" class="preset-chip" data-fill-url="https://g.page/r/">تقييم Google</button>
            </div>
          </div>
        `;
        break;

      case 'wifi':
        html = `
          <div class="field">
            <label for="f-ssid">اسم الشبكة (SSID) <span class="req">*</span></label>
            <input id="f-ssid" name="ssid" class="input" type="text" dir="ltr" placeholder="Home_WiFi_5G" value="${escapeHtml(vals.ssid || '')}" required />
          </div>
          <div class="field-row-2">
            <div class="field">
              <label for="f-pass">كلمة المرور</label>
              <input id="f-pass" name="password" class="input" type="text" dir="ltr" placeholder="كلمة سر الواي فاي" value="${escapeHtml(vals.password || '')}" />
            </div>
            <div class="field">
              <label for="f-auth">نوع الحماية</label>
              <select id="f-auth" name="auth" class="input">
                <option value="WPA2" ${vals.auth === 'WPA2' || !vals.auth ? 'selected' : ''}>WPA / WPA2 (الأكثر شيوعاً)</option>
                <option value="WPA" ${vals.auth === 'WPA' ? 'selected' : ''}>WPA</option>
                <option value="WEP" ${vals.auth === 'WEP' ? 'selected' : ''}>WEP</option>
                <option value="OPEN" ${vals.auth === 'OPEN' ? 'selected' : ''}>شبكة مفتوحة (بدون كلمة مرور)</option>
              </select>
            </div>
          </div>
        `;
        break;

      case 'vcard':
        html = `
          <div class="field-row-2">
            <div class="field">
              <label for="f-fullname">الاسم الكامل <span class="req">*</span></label>
              <input id="f-fullname" name="fullName" class="input" type="text" placeholder="أحمد محمد" value="${escapeHtml(vals.fullName || '')}" required />
            </div>
            <div class="field">
              <label for="f-vphone">رقم الجوال <span class="req">*</span></label>
              <input id="f-vphone" name="phone" class="input" type="tel" dir="ltr" placeholder="+966500000000" value="${escapeHtml(vals.phone || '')}" required />
            </div>
          </div>
          <div class="field-row-2">
            <div class="field">
              <label for="f-org">الشركة / الجهة</label>
              <input id="f-org" name="org" class="input" type="text" placeholder="اسم الشركة أو المتجر" value="${escapeHtml(vals.org || '')}" />
            </div>
            <div class="field">
              <label for="f-title">المسمى الوظيفي</label>
              <input id="f-title" name="title" class="input" type="text" placeholder="مطور برمجيات" value="${escapeHtml(vals.title || '')}" />
            </div>
          </div>
          <div class="field-row-2">
            <div class="field">
              <label for="f-vemail">البريد الإلكتروني</label>
              <input id="f-vemail" name="email" class="input" type="email" dir="ltr" placeholder="name@company.com" value="${escapeHtml(vals.email || '')}" />
            </div>
            <div class="field">
              <label for="f-vweb">الموقع الإلكتروني</label>
              <input id="f-vweb" name="website" class="input" type="url" dir="ltr" placeholder="https://example.com" value="${escapeHtml(vals.website || '')}" />
            </div>
          </div>
        `;
        break;

      case 'whatsapp':
        html = `
          <div class="field">
            <label for="f-waphone">رقم الواتساب (مع رمز الدولة بدون + أو 00) <span class="req">*</span></label>
            <input id="f-waphone" name="phone" class="input" type="tel" dir="ltr" placeholder="966500000000" value="${escapeHtml(vals.phone || '')}" required />
          </div>
          <div class="field">
            <label for="f-wamsg">رسالة جاهزة (اختياري)</label>
            <textarea id="f-wamsg" name="message" class="input" placeholder="السلام عليكم، أرغب بالاستفسار عن...">${escapeHtml(vals.message || '')}</textarea>
          </div>
        `;
        break;

      case 'social':
        html = `
          <div class="field-row-2">
            <div class="field">
              <label for="f-platform">المنصة</label>
              <select id="f-platform" name="platform" class="input">
                ${Object.entries(SOCIAL_PLATFORMS)
                  .map(
                    ([k, v]) =>
                      `<option value="${k}" ${vals.platform === k ? 'selected' : ''}>${v.name}</option>`
                  )
                  .join('')}
              </select>
            </div>
            <div class="field">
              <label for="f-username">اسم المستخدم (بدون @) <span class="req">*</span></label>
              <input id="f-username" name="username" class="input" type="text" dir="ltr" placeholder="username" value="${escapeHtml(vals.username || '')}" required />
            </div>
          </div>
        `;
        break;

      case 'phone':
        html = `
          <div class="field">
            <label for="f-phone">رقم الهاتف <span class="req">*</span></label>
            <input id="f-phone" name="phone" class="input" type="tel" dir="ltr" placeholder="+966500000000" value="${escapeHtml(vals.phone || '')}" required />
          </div>
        `;
        break;

      case 'sms':
        html = `
          <div class="field">
            <label for="f-smsphone">رقم المستلم <span class="req">*</span></label>
            <input id="f-smsphone" name="phone" class="input" type="tel" dir="ltr" placeholder="0500000000" value="${escapeHtml(vals.phone || '')}" required />
          </div>
          <div class="field">
            <label for="f-smsbody">نص الرسالة (اختياري)</label>
            <textarea id="f-smsbody" name="body" class="input" placeholder="اكتب نص الرسالة...">${escapeHtml(vals.body || '')}</textarea>
          </div>
        `;
        break;

      case 'email':
        html = `
          <div class="field">
            <label for="f-mailto">البريد الإلكتروني للمستلم <span class="req">*</span></label>
            <input id="f-mailto" name="to" class="input" type="email" dir="ltr" placeholder="info@example.com" value="${escapeHtml(vals.to || '')}" required />
          </div>
          <div class="field">
            <label for="f-subject">عنوان الرسالة (الموضوع)</label>
            <input id="f-subject" name="subject" class="input" type="text" placeholder="استفسار جديد" value="${escapeHtml(vals.subject || '')}" />
          </div>
          <div class="field">
            <label for="f-ebody">محتوى البريد</label>
            <textarea id="f-ebody" name="body" class="input" placeholder="اكتب تفاصيل الرسالة...">${escapeHtml(vals.body || '')}</textarea>
          </div>
        `;
        break;

      case 'text':
        html = `
          <div class="field">
            <label for="f-text">النص المراد تخزينه <span class="req">*</span></label>
            <textarea id="f-text" name="text" class="input" rows="4" placeholder="اكتب أي نص، ملاحظة، أو معلومات طوارئ..." required>${escapeHtml(vals.text || '')}</textarea>
          </div>
        `;
        break;

      case 'location':
        html = `
          <div class="field-row-2">
            <div class="field">
              <label for="f-lat">خط العرض (Latitude) <span class="req">*</span></label>
              <input id="f-lat" name="lat" class="input" type="text" dir="ltr" placeholder="24.7136" value="${escapeHtml(vals.lat || '')}" required />
            </div>
            <div class="field">
              <label for="f-lng">خط الطول (Longitude) <span class="req">*</span></label>
              <input id="f-lng" name="lng" class="input" type="text" dir="ltr" placeholder="46.6753" value="${escapeHtml(vals.lng || '')}" required />
            </div>
          </div>
          <div>
            <button type="button" class="btn-secondary btn-sm" id="btn-get-gps">📍 تحديد موقعي الحالي تلقائياً</button>
          </div>
        `;
        break;
    }

    container.innerHTML = html;

    // Bind input listeners for live preview
    container.querySelectorAll('input, select, textarea').forEach((el) => {
      el.addEventListener('input', updateLivePreviewAndCapacity);
      el.addEventListener('change', updateLivePreviewAndCapacity);
    });

    // Quick URL presets
    container.querySelectorAll('[data-fill-url]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = $('#f-url');
        if (input) {
          input.value = btn.dataset.fillUrl;
          input.focus();
          updateLivePreviewAndCapacity();
        }
      });
    });

    // Geolocation helper
    const gpsBtn = $('#btn-get-gps');
    if (gpsBtn) {
      gpsBtn.addEventListener('click', () => {
        if (!navigator.geolocation) {
          showToast('المتصفح لا يدعم تحديد الموقع الجغرافي.', 'error');
          return;
        }
        gpsBtn.textContent = 'جاري تحديد موقعك...';
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            $('#f-lat').value = pos.coords.latitude.toFixed(6);
            $('#f-lng').value = pos.coords.longitude.toFixed(6);
            gpsBtn.textContent = '📍 تم تحديث موقعك الحالي';
            updateLivePreviewAndCapacity();
          },
          () => {
            gpsBtn.textContent = '📍 تحديد موقعي الحالي تلقائياً';
            showToast('تعذر الحصول على الموقع. تأكد من السماح بالوصول للموقع.', 'error');
          },
          { enableHighAccuracy: true, timeout: 10000 }
        );
      });
    }
  }

  /**
   * Read current form and build payload descriptor (or return error)
   */
  function getFormPayload(strict = false) {
    const form = $('#nfc-write-form');
    const fd = new FormData(form);
    const get = (k) => String(fd.get(k) || '').trim();
    const t = state.activeType;

    switch (t) {
      case 'url': {
        let url = get('url');
        if (!url) return strict ? { error: 'يرجى إدخال الرابط الإلكتروني.' } : null;
        if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(url)) url = 'https://' + url;
        return { kind: 'url', label: 'رابط موقع', emoji: '🔗', uri: url, summary: url };
      }

      case 'wifi': {
        const ssid = get('ssid');
        const password = get('password');
        const auth = get('auth') || 'WPA2';
        if (!ssid) return strict ? { error: 'يرجى إدخال اسم شبكة الواي فاي (SSID).' } : null;
        return {
          kind: 'wifi',
          label: 'شبكة Wi-Fi',
          emoji: '📶',
          wifi: { ssid, password, auth },
          summary: `${ssid} (${auth})`
        };
      }

      case 'vcard': {
        const fullName = get('fullName');
        const phone = get('phone');
        const org = get('org');
        const title = get('title');
        const email = get('email');
        const website = get('website');
        if (!fullName && !phone) {
          return strict ? { error: 'يرجى إدخال الاسم أو رقم الجوال على الأقل.' } : null;
        }
        return {
          kind: 'vcard',
          label: 'بطاقة تواصل',
          emoji: '🪪',
          vcard: { fullName, phone, org, title, email, website },
          summary: `${fullName || 'جهة اتصال'} — ${phone || email}`
        };
      }

      case 'whatsapp': {
        const rawPhone = get('phone').replace(/[^\d]/g, '');
        const message = get('message');
        if (!rawPhone) return strict ? { error: 'يرجى إدخال رقم الواتساب مع رمز الدولة.' } : null;
        const uri = `https://wa.me/${rawPhone}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
        return {
          kind: 'whatsapp',
          label: 'واتساب',
          emoji: '💬',
          uri,
          summary: `+${rawPhone}${message ? ` — ${message.slice(0, 28)}` : ''}`
        };
      }

      case 'social': {
        const platform = get('platform') || 'instagram';
        const username = get('username').replace(/^@+/, '');
        if (!username) return strict ? { error: 'يرجى إدخال اسم المستخدم.' } : null;
        const p = SOCIAL_PLATFORMS[platform] || SOCIAL_PLATFORMS.instagram;
        const uri = p.prefix + username;
        return {
          kind: 'social',
          label: p.name.split(' ')[0],
          emoji: '📱',
          uri,
          summary: uri
        };
      }

      case 'phone': {
        const phone = get('phone').replace(/\s+/g, '');
        if (!phone) return strict ? { error: 'يرجى إدخال رقم الهاتف.' } : null;
        return { kind: 'phone', label: 'اتصال هاتفي', emoji: '📞', uri: `tel:${phone}`, summary: phone };
      }

      case 'sms': {
        const phone = get('phone').replace(/\s+/g, '');
        const body = get('body');
        if (!phone) return strict ? { error: 'يرجى إدخال رقم المستلم.' } : null;
        const uri = `sms:${phone}${body ? `?body=${encodeURIComponent(body)}` : ''}`;
        return {
          kind: 'sms',
          label: 'رسالة SMS',
          emoji: '📩',
          uri,
          summary: `${phone}${body ? ` — ${body.slice(0, 28)}` : ''}`
        };
      }

      case 'email': {
        const to = get('to');
        const subject = get('subject');
        const body = get('body');
        if (!to) return strict ? { error: 'يرجى إدخال البريد الإلكتروني.' } : null;
        const params = [];
        if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
        if (body) params.push(`body=${encodeURIComponent(body)}`);
        const uri = `mailto:${to}${params.length ? '?' + params.join('&') : ''}`;
        return {
          kind: 'email',
          label: 'بريد إلكتروني',
          emoji: '✉️',
          uri,
          summary: `${to}${subject ? ` (${subject})` : ''}`
        };
      }

      case 'text': {
        const text = get('text');
        if (!text) return strict ? { error: 'يرجى إدخال النص المراد تخزينه.' } : null;
        return {
          kind: 'text',
          label: 'نص مخصص',
          emoji: '📝',
          text,
          summary: text.slice(0, 60)
        };
      }

      case 'location': {
        const lat = get('lat');
        const lng = get('lng');
        if (!lat || !lng) return strict ? { error: 'يرجى إدخال خط العرض وخط الطول.' } : null;
        const uri = `https://maps.google.com/?q=${encodeURIComponent(lat)},${encodeURIComponent(lng)}`;
        return {
          kind: 'location',
          label: 'موقع خرائط',
          emoji: '📍',
          uri,
          summary: `${lat}, ${lng}`
        };
      }
    }
    return null;
  }

  function updateLivePreviewAndCapacity() {
    const payload = getFormPayload(false);
    const previewEl = $('#live-preview');

    if (!payload) {
      previewEl.innerHTML = `<p class="muted">أدخل البيانات لرؤية معاينة ما سيحدث عند لمس القطعة...</p>`;
    } else if (payload.kind === 'wifi') {
      previewEl.innerHTML = `
        <div class="preview-kv"><span>الإجراء</span><strong>اتصال تلقائي بـ Wi-Fi</strong></div>
        <div class="preview-kv"><span>اسم الشبكة</span><strong dir="ltr">${escapeHtml(payload.wifi.ssid)}</strong></div>
        <div class="preview-kv"><span>الحماية</span><strong>${escapeHtml(payload.wifi.auth)}</strong></div>
      `;
    } else if (payload.kind === 'vcard') {
      previewEl.innerHTML = `
        <div class="preview-kv"><span>الإجراء</span><strong>إضافة جهة اتصال</strong></div>
        <div class="preview-kv"><span>الاسم</span><strong>${escapeHtml(payload.vcard.fullName || '—')}</strong></div>
        <div class="preview-kv"><span>الجوال</span><strong dir="ltr">${escapeHtml(payload.vcard.phone || '—')}</strong></div>
        ${payload.vcard.org ? `<div class="preview-kv"><span>الجهة</span><strong>${escapeHtml(payload.vcard.org)}</strong></div>` : ''}
      `;
    } else if (payload.kind === 'text') {
      previewEl.innerHTML = `
        <div class="preview-kv"><span>الإجراء</span><strong>عرض نص محفوظ</strong></div>
        <p style="margin-top:6px;white-space:pre-wrap">${escapeHtml(payload.text)}</p>
      `;
    } else {
      previewEl.innerHTML = `
        <div class="preview-kv"><span>النوع</span><strong>${escapeHtml(payload.label)}</strong></div>
        <div style="margin-top:6px;direction:ltr;text-align:left;color:var(--cyan);font-size:0.82rem">${escapeHtml(payload.uri)}</div>
      `;
    }

    // Capacity Calculation
    const itemsToMeasure = payload ? [...state.queue, payload] : [...state.queue];
    const records = itemsToMeasure.map(NFCCore.buildNDEFRecord);
    const bytes = NFCCore.estimateNDEFBytes(records);

    $('#payload-bytes').textContent = `${bytes} بايت`;
    const pct = Math.min(100, Math.round((bytes / 888) * 100));
    const fill = $('#capacity-fill');
    fill.style.width = `${pct}%`;
    fill.classList.toggle('warn', bytes > 504);

    updateChipTag('#chip-213', bytes, 144);
    updateChipTag('#chip-215', bytes, 504);
    updateChipTag('#chip-216', bytes, 888);
  }

  function updateChipTag(selector, bytes, max) {
    const el = $(selector);
    el.classList.remove('ok', 'over');
    if (bytes === 0) return;
    el.classList.add(bytes <= max ? 'ok' : 'over');
  }

  // ==================== MULTI-RECORD QUEUE ====================
  function renderQueue() {
    const list = $('#queue-list');
    const count = $('#queue-count');
    const clearBtn = $('#btn-clear-queue');
    const writeBtn = $('#btn-write-queue');

    count.textContent = state.queue.length;
    clearBtn.hidden = state.queue.length === 0;
    writeBtn.hidden = state.queue.length === 0;

    if (state.queue.length === 0) {
      list.innerHTML = '';
      return;
    }

    list.innerHTML = state.queue
      .map(
        (item, idx) => `
      <li class="queue-item">
        <div class="queue-item-info">
          <strong>${item.emoji || '🏷️'} ${escapeHtml(item.label)}</strong>
          <span>${escapeHtml(item.summary)}</span>
        </div>
        <button type="button" class="text-btn danger" data-remove-queue="${idx}">حذف</button>
      </li>
    `
      )
      .join('');

    list.querySelectorAll('[data-remove-queue]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.queue.splice(Number(btn.dataset.removeQueue), 1);
        renderQueue();
        updateLivePreviewAndCapacity();
      });
    });
  }

  // ==================== NFC BOTTOM SHEET CONTROLLER ====================
  function openNFCSheet({ title, subtitle, onSimulate }) {
    $('#nfc-sheet-title').textContent = title;
    $('#nfc-sheet-subtitle').textContent = subtitle;
    $('#sheet-core-icon').classList.remove('success');
    $('#sheet-sim-action').hidden = !state.simulation;
    state.pendingSimCallback = onSimulate || null;
    $('#nfc-sheet-backdrop').hidden = false;
  }

  function closeNFCSheet() {
    $('#nfc-sheet-backdrop').hidden = true;
    state.pendingSimCallback = null;
    if (state.activeAbortController) {
      state.activeAbortController.abort();
      state.activeAbortController = null;
    }
  }

  function markSheetSuccess(title, subtitle) {
    $('#sheet-core-icon').classList.add('success');
    $('#nfc-sheet-title').textContent = title;
    $('#nfc-sheet-subtitle').textContent = subtitle;
    $('#sheet-sim-action').hidden = true;
    vibrate([60, 40, 80]);
    setTimeout(() => {
      $('#nfc-sheet-backdrop').hidden = true;
    }, 1100);
  }

  // ==================== WRITE EXECUTION ====================
  async function executeWrite(items) {
    if (!items || !items.length) return;

    const env = NFCCore.getEnvironmentStatus();
    if (!state.simulation && !env.supported) {
      showToast('متصفحك لا يدعم NFC المباشر حالياً. فعّل "وضع المحاكاة" أو افتح الرابط عبر Chrome على أندرويد بـ HTTPS.', 'error');
      return;
    }

    if (state.simulation) {
      openNFCSheet({
        title: 'محاكاة: قرّب قطعة الـ NFC',
        subtitle: `جاهز لكتابة ${items.length} سجل على القطعة الافتراضية...`,
        onSimulate: () => {
          const current = NFCCore.loadVirtualTag();
          if (current.locked) {
            closeNFCSheet();
            showToast('القطعة الافتراضية مقفلة للقراءة فقط! امسح بيانات المتصفح لإعادة ضبطها.', 'error');
            return;
          }
          NFCCore.saveVirtualTag(items, false);
          addHistoryEntry('write', items);
          markSheetSuccess('تمت البرمجة بنجاح! 🎉', 'تم حفظ البيانات على القطعة الافتراضية.');
          showToast('تمت برمجة قطعة الـ NFC بنجاح (وضع المحاكاة).', 'success');
        }
      });
      return;
    }

    // Real Web NFC Write
    state.activeAbortController = new AbortController();
    openNFCSheet({
      title: 'قرّب قطعة الـ NFC الآن',
      subtitle: 'ثبّت القطعة على ظهر الجوال حتى تكتمل البرمجة...'
    });

    try {
      await NFCCore.writeRealNFC(items, state.activeAbortController.signal);
      state.activeAbortController = null;
      addHistoryEntry('write', items);
      markSheetSuccess('تمت البرمجة بنجاح! 🎉', 'قطعة الـ NFC جاهزة للاستخدام الآن.');
      showToast('تمت كتابة البيانات على قطعة الـ NFC بنجاح!', 'success');
    } catch (err) {
      state.activeAbortController = null;
      if (err && err.name === 'AbortError') return;
      closeNFCSheet();
      showToast(err.message || 'حدث خطأ أثناء الكتابة. تأكد من تفعيل NFC وقرب القطعة.', 'error');
    }
  }

  // ==================== READ, ERASE, LOCK ====================
  async function executeRead() {
    const env = NFCCore.getEnvironmentStatus();
    if (!state.simulation && !env.supported) {
      showToast('فعّل "وضع المحاكاة" للتجربة أو افتح الموقع عبر Chrome على أندرويد.', 'error');
      return;
    }

    if (state.simulation) {
      openNFCSheet({
        title: 'محاكاة: قرّب قطعة للقراءة',
        subtitle: 'اضغط زر المحاكاة لقراءة آخر قطعة قمت ببرمجتها...',
        onSimulate: () => {
          const vtag = NFCCore.loadVirtualTag();
          const records = vtag.items.map((it) => ({
            recordType: it.kind,
            label: it.label || it.kind,
            display:
              it.kind === 'wifi'
                ? `اسم الشبكة: ${it.wifi.ssid}\nكلمة المرور: ${it.wifi.password || '(بدون)'}\nالحماية: ${it.wifi.auth}`
                : it.kind === 'vcard'
                ? NFCCore.encodeVCard(it.vcard)
                : it.uri || it.text || it.summary,
            href: it.uri || null,
            rawText: it.uri || it.text || it.summary
          }));
          displayReadResult({ serialNumber: vtag.serialNumber, records, rawItems: vtag.items });
          addHistoryEntry('read', vtag.items);
          markSheetSuccess('تمت قراءة القطعة! 📡', `تم العثور على ${records.length} سجل.`);
        }
      });
      return;
    }

    state.activeAbortController = new AbortController();
    openNFCSheet({
      title: 'قرّب قطعة الـ NFC للقراءة',
      subtitle: 'ضع القطعة على ظهر الجوال لفحص محتواها...'
    });

    try {
      const result = await NFCCore.readRealNFC(state.activeAbortController.signal);
      state.activeAbortController = null;
      displayReadResult(result);
      addHistoryEntry('read', [
        {
          kind: 'text',
          emoji: '📡',
          label: 'قراءة قطعة',
          summary: result.records[0] ? result.records[0].display.slice(0, 60) : 'قطعة فارغة'
        }
      ]);
      markSheetSuccess('تمت القراءة بنجاح! 📡', `تم العثور على ${result.records.length} سجل.`);
    } catch (err) {
      state.activeAbortController = null;
      if (err && err.name === 'AbortError') return;
      closeNFCSheet();
      showToast(err.message || 'تعذرت قراءة القطعة.', 'error');
    }
  }

  function displayReadResult(result) {
    state.lastReadResult = result;
    const card = $('#read-result-card');
    card.hidden = false;

    $('#read-meta-summary').textContent = `تم الفحص في ${new Date().toLocaleTimeString('ar-SA')}`;
    $('#read-meta-grid').innerHTML = `
      <div class="meta-tile"><span>الرقم التسلسلي (UID)</span><strong dir="ltr">${escapeHtml(result.serialNumber)}</strong></div>
      <div class="meta-tile"><span>عدد السجلات</span><strong>${result.records.length}</strong></div>
    `;

    $('#read-records-list').innerHTML = result.records
      .map(
        (rec, i) => `
      <div class="record-item">
        <div class="record-head">
          <span class="badge">سجل #${i + 1} — ${escapeHtml(rec.label)}</span>
          ${rec.href ? `<a href="${escapeHtml(rec.href)}" target="_blank" rel="noopener" class="text-btn">فتح الرابط ↗</a>` : ''}
        </div>
        <div class="record-content">${escapeHtml(rec.display)}</div>
      </div>
    `
      )
      .join('');

    card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  async function executeErase() {
    const env = NFCCore.getEnvironmentStatus();
    if (!state.simulation && !env.supported) {
      showToast('فعّل "وضع المحاكاة" أو افتح الموقع عبر Chrome على أندرويد.', 'error');
      return;
    }

    if (state.simulation) {
      openNFCSheet({
        title: 'محاكاة: مسح وتهيئة القطعة',
        subtitle: 'سيتم تفريغ جميع السجلات على القطعة الافتراضية...',
        onSimulate: () => {
          NFCCore.saveVirtualTag([], false);
          markSheetSuccess('تم المسح بنجاح ✨', 'القطعة الافتراضية الآن فارغة.');
          showToast('تم مسح القطعة الافتراضية.', 'success');
        }
      });
      return;
    }

    state.activeAbortController = new AbortController();
    openNFCSheet({
      title: 'قرّب القطعة لمسحها',
      subtitle: 'سيتم الكتابة بسجل فارغ لمسح البيانات السابقة...'
    });
    try {
      await NFCCore.eraseRealNFC(state.activeAbortController.signal);
      state.activeAbortController = null;
      markSheetSuccess('تم المسح بنجاح ✨', 'تمت تهيئة القطعة بنجاح.');
      showToast('تم مسح القطعة بنجاح!', 'success');
    } catch (err) {
      state.activeAbortController = null;
      if (err && err.name === 'AbortError') return;
      closeNFCSheet();
      showToast(err.message || 'تعذر مسح القطعة.', 'error');
    }
  }

  async function executeLock() {
    $('#lock-modal-backdrop').hidden = true;
    const env = NFCCore.getEnvironmentStatus();
    if (!state.simulation && !env.supported) {
      showToast('فعّل "وضع المحاكاة" أو افتح الموقع عبر Chrome على أندرويد.', 'error');
      return;
    }

    if (state.simulation) {
      openNFCSheet({
        title: 'محاكاة: قفل القطعة للقراءة فقط',
        subtitle: 'اضغط زر المحاكاة لقفل القطعة الافتراضية...',
        onSimulate: () => {
          const cur = NFCCore.loadVirtualTag();
          NFCCore.saveVirtualTag(cur.items, true);
          markSheetSuccess('تم القفل 🔒', 'القطعة الافتراضية أصبحت للقراءة فقط.');
        }
      });
      return;
    }

    state.activeAbortController = new AbortController();
    openNFCSheet({
      title: 'قرّب القطعة لقفلها نهائياً 🔒',
      subtitle: 'تذكير: لا يمكن التراجع عن القفل بعد إتمامه...'
    });
    try {
      await NFCCore.lockRealNFC(state.activeAbortController.signal);
      state.activeAbortController = null;
      markSheetSuccess('تم القفل بنجاح 🔒', 'القطعة الآن محمية للقراءة فقط.');
      showToast('تم قفل القطعة للقراءة فقط بنجاح.', 'success');
    } catch (err) {
      state.activeAbortController = null;
      if (err && err.name === 'AbortError') return;
      closeNFCSheet();
      showToast(err.message || 'تعذر قفل القطعة.', 'error');
    }
  }

  // ==================== IDEAS LIBRARY ====================
  function renderIdeas() {
    const grid = $('#ideas-grid');
    const q = state.ideaSearch.trim().toLowerCase();
    const filtered = (window.NFC_IDEAS || []).filter((idea) => {
      const catOk = state.ideaCategory === 'all' || idea.category === state.ideaCategory;
      const searchOk =
        !q ||
        idea.title.toLowerCase().includes(q) ||
        idea.desc.toLowerCase().includes(q) ||
        idea.tip.toLowerCase().includes(q);
      return catOk && searchOk;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><span>🔍</span><p>لم نجد أفكاراً مطابقة لبحثك. جرّب كلمة أخرى!</p></div>`;
      return;
    }

    grid.innerHTML = filtered
      .map(
        (idea) => `
      <article class="idea-card">
        <div>
          <div class="idea-top">
            <div class="idea-emoji">${idea.emoji}</div>
            <span class="idea-chip">الأنسب: ${idea.chip}</span>
          </div>
          <h3>${escapeHtml(idea.title)}</h3>
          <p>${escapeHtml(idea.desc)}</p>
          <p class="idea-tip">💡 ${escapeHtml(idea.tip)}</p>
        </div>
        <div class="idea-footer">
          <button type="button" class="btn-primary btn-sm full-width" data-use-idea="${idea.id}">
            جرّب الفكرة الآن ←
          </button>
        </div>
      </article>
    `
      )
      .join('');

    grid.querySelectorAll('[data-use-idea]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idea = window.NFC_IDEAS.find((x) => x.id === btn.dataset.useIdea);
        if (!idea) return;
        switchTab('write');
        selectWriteType(idea.presetType, idea.presetValues);
        showToast(`تم تجهيز قالب "${idea.title}" — عدّل البيانات ثم اضغط كتابة!`, 'success');
      });
    });
  }

  function initIdeasControls() {
    $('#ideas-search').addEventListener('input', (e) => {
      state.ideaSearch = e.target.value;
      renderIdeas();
    });

    $$('#ideas-filter-pills .filter-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        state.ideaCategory = pill.dataset.cat;
        $$('#ideas-filter-pills .filter-pill').forEach((p) =>
          p.classList.toggle('active', p === pill)
        );
        renderIdeas();
      });
    });
  }

  // ==================== HISTORY ====================
  function loadHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveHistory() {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(state.history.slice(0, 60)));
  }

  function addHistoryEntry(action, items) {
    const first = items[0] || { emoji: '🏷️', label: 'سجل', summary: '' };
    const entry = {
      id: Date.now().toString(36),
      action,
      timestamp: new Date().toISOString(),
      emoji: first.emoji || (action === 'read' ? '📡' : '🏷️'),
      title:
        action === 'write'
          ? items.length > 1
            ? `برمجة حزمة (${items.length} سجلات)`
            : `برمجة: ${first.label}`
          : `قراءة: ${first.label}`,
      summary: first.summary || '',
      items
    };
    state.history.unshift(entry);
    saveHistory();
    renderHistory();
  }

  function renderHistory() {
    const list = $('#history-list');
    if (state.history.length === 0) {
      list.innerHTML = `
        <div class="empty-state">
          <span>🗂️</span>
          <h3>السجل فارغ حالياً</h3>
          <p>ستظهر هنا تلقائياً كل القطع التي تبرمجها أو تقرأها لإعادة استخدامها بسرعة.</p>
        </div>
      `;
      return;
    }

    list.innerHTML = state.history
      .map((item) => {
        const dateStr = new Date(item.timestamp).toLocaleString('ar-SA', {
          dateStyle: 'medium',
          timeStyle: 'short'
        });
        return `
        <div class="history-item">
          <div class="history-main">
            <div class="history-icon">${item.emoji}</div>
            <div class="history-text">
              <strong>${escapeHtml(item.title)}</strong>
              <p>${escapeHtml(item.summary)}</p>
              <span class="history-time">${dateStr}</span>
            </div>
          </div>
          <div class="history-actions">
            ${
              item.action === 'write'
                ? `<button type="button" class="btn-secondary btn-sm" data-rewrite-id="${item.id}">إعادة البرمجة</button>`
                : ''
            }
            <button type="button" class="text-btn danger" data-del-history="${item.id}">حذف</button>
          </div>
        </div>
      `;
      })
      .join('');

    list.querySelectorAll('[data-rewrite-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const entry = state.history.find((h) => h.id === btn.dataset.rewriteId);
        if (entry && entry.items) executeWrite(entry.items);
      });
    });

    list.querySelectorAll('[data-del-history]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.history = state.history.filter((h) => h.id !== btn.dataset.delHistory);
        saveHistory();
        renderHistory();
      });
    });
  }

  // ==================== PWA INSTALL PROMPT ====================
  function initPWA() {
    const installBtn = $('#btn-install-pwa');
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      installBtn.hidden = false;
    });

    installBtn.addEventListener('click', async () => {
      if (!state.deferredInstallPrompt) return;
      state.deferredInstallPrompt.prompt();
      const { outcome } = await state.deferredInstallPrompt.userChoice;
      if (outcome === 'accepted') {
        installBtn.hidden = true;
        showToast('تم تثبيت نبض NFC على شاشة جوالك!', 'success');
      }
      state.deferredInstallPrompt = null;
    });
  }

  // ==================== BIND EVENTS & BOOT ====================
  function bindEvents() {
    // Write form submit
    $('#nfc-write-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const payload = getFormPayload(true);
      if (payload.error) {
        showToast(payload.error, 'error');
        return;
      }
      executeWrite([payload]);
    });

    // Clear form
    $('#btn-clear-form').addEventListener('click', () => {
      renderDynamicForm(state.activeType, {});
      updateLivePreviewAndCapacity();
    });

    // Queue actions
    $('#btn-add-to-queue').addEventListener('click', () => {
      const payload = getFormPayload(true);
      if (payload.error) {
        showToast(payload.error, 'error');
        return;
      }
      state.queue.push(payload);
      renderQueue();
      updateLivePreviewAndCapacity();
      showToast('تمت الإضافة إلى حزمة السجلات المتعددة.', 'success');
    });

    $('#btn-clear-queue').addEventListener('click', () => {
      state.queue = [];
      renderQueue();
      updateLivePreviewAndCapacity();
    });

    $('#btn-write-queue').addEventListener('click', () => {
      if (state.queue.length === 0) return;
      executeWrite([...state.queue]);
    });

    // Read tab actions
    $('#btn-start-read').addEventListener('click', executeRead);
    $('#btn-erase-tag').addEventListener('click', executeErase);
    $('#btn-lock-tag').addEventListener('click', () => {
      $('#lock-modal-backdrop').hidden = false;
    });

    $('#btn-copy-read').addEventListener('click', async () => {
      if (!state.lastReadResult) return;
      const text = state.lastReadResult.records.map((r) => r.display).join('\n---\n');
      try {
        await navigator.clipboard.writeText(text);
        showToast('تم نسخ محتوى القطعة بنجاح.', 'success');
      } catch {
        showToast('تعذر النسخ التلقائي.', 'error');
      }
    });

    $('#btn-clone-tag').addEventListener('click', () => {
      if (!state.lastReadResult || !state.lastReadResult.records.length) return;
      const items =
        state.lastReadResult.rawItems ||
        state.lastReadResult.records.map((r) =>
          r.href
            ? { kind: 'url', emoji: '🔗', label: 'رابط مستنسخ', uri: r.href, summary: r.href }
            : { kind: 'text', emoji: '📝', label: 'نص مستنسخ', text: r.display, summary: r.display }
        );
      executeWrite(items);
    });

    // Sheet buttons
    $('#btn-cancel-nfc').addEventListener('click', closeNFCSheet);
    $('#btn-sim-tap').addEventListener('click', () => {
      if (typeof state.pendingSimCallback === 'function') {
        state.pendingSimCallback();
      }
    });

    // Guide modal
    $('#btn-guide').addEventListener('click', () => {
      $('#guide-modal-backdrop').hidden = false;
    });
    $('#btn-close-guide').addEventListener('click', () => {
      $('#guide-modal-backdrop').hidden = true;
    });
    $('#guide-modal-backdrop').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) $('#guide-modal-backdrop').hidden = true;
    });

    // Lock modal
    $('#btn-close-lock').addEventListener('click', () => {
      $('#lock-modal-backdrop').hidden = true;
    });
    $('#btn-cancel-lock').addEventListener('click', () => {
      $('#lock-modal-backdrop').hidden = true;
    });
    $('#btn-confirm-lock').addEventListener('click', executeLock);

    // History controls
    $('#btn-clear-history').addEventListener('click', () => {
      if (state.history.length === 0) return;
      state.history = [];
      saveHistory();
      renderHistory();
      showToast('تم مسح السجل بالكامل.', 'info');
    });

    $('#btn-export-history').addEventListener('click', () => {
      if (state.history.length === 0) {
        showToast('لا توجد سجلات لتصديرها.', 'info');
        return;
      }
      const blob = new Blob([JSON.stringify(state.history, null, 2)], {
        type: 'application/json'
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nabd-nfc-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('تم تحميل نسخة احتياطية من السجل.', 'success');
    });
  }

  // ==================== INIT ====================
  function init() {
    initTheme();
    initEnvironment();
    initNavigation();
    renderTypeGrid();
    selectWriteType('url');
    renderQueue();
    initIdeasControls();
    renderIdeas();
    renderHistory();
    initPWA();
    bindEvents();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
