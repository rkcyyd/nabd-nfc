/**
 * نبض NFC — Core Web NFC Engine, WSC Wi-Fi, vCard, AAR, UID Analyzer & Chip Database
 */
(function (global) {
  'use strict';

  const encoder = new TextEncoder();
  const decoder = new TextDecoder('utf-8');
  const SIM_STORAGE_KEY = 'nabd_nfc_virtual_tag_v2';

  // ==================== NFC CHIP DATABASE ====================
  const NFC_CHIPS = [
    {
      id: 'ntag213',
      name: 'NTAG213',
      manufacturer: 'NXP Semiconductors',
      standard: 'ISO 14443-A • NFC Forum Type 2',
      capacity: 144,
      tier: 'الأكثر انتشاراً',
      security: 'كلمة مرور 32-bit + قفل دائم',
      compatibility: 'ممتازة (أندرويد وآيفون 100%)',
      summary:
        'الشريحة القياسية والأكثر شيوعاً في العالم لملصقات وبطاقات الـ NFC اليومية. تجمع بين السعر الاقتصادي، سرعة القراءة العالية، والتوافق الكامل مع جميع الجوالات الحديثة.',
      highlights: [
        'استجابة فورية وسريعة جداً عند تقريب الجوال.',
        'تدعم الحماية بكلمة مرور (32-bit) لمنع التعديل غير المصرح به.',
        'تدعم عدّاد القراءات (NFC Counter) وميزة التوقيع الأصلي (Originality Signature).',
        'متوفرة بأشكال كثيرة: ملصقات، بطاقات PVC، ميداليات، وقطع Anti-Metal.'
      ],
      advantage:
        'تتفوق على باقي الشرائح في التوازن المثالي بين السعر الرخيص جداً والأداء السريع؛ هي الخيار رقم 1 عندما لا تحتاج مساحة ضخمة (مثل الروابط، الواتساب، Wi-Fi، وتقييم جوجل).',
      shortAdvantage: 'أفضل سعر مقابل أداء وسرعة قراءة',
      bestUses: ['روابط المواقع والمتاجر', 'واي فاي الضيوف', 'تقييم جوجل', 'واتساب وحسابات التواصل', 'المنيو الإلكتروني']
    },
    {
      id: 'ntag215',
      name: 'NTAG215',
      manufacturer: 'NXP Semiconductors',
      standard: 'ISO 14443-A • NFC Forum Type 2',
      capacity: 504,
      tier: 'الأنسب لبطاقات الأعمال',
      security: 'كلمة مرور 32-bit + قفل دائم',
      compatibility: 'ممتازة (أندرويد وآيفون + Nintendo)',
      summary:
        'النسخة المتوسطة والمحبوبة من عائلة NTAG بمساحة 504 بايت (أكثر من 3 أضعاف NTAG213). مثالية لبطاقات التواصل الكاملة وحزم السجلات المتعددة.',
      highlights: [
        'مساحة رحبة (504 بايت) تكفي لبطاقة vCard مفصلة مع عدة روابط.',
        'الشريحة الوحيدة المتوافقة مع شخصيات Nintendo Amiibo.',
        'تحتفظ بنفس سرعة القراءة العالية وتوافق أندرويد وآيفون الكامل.',
        'ممتازة لكتابة سجلين أو ثلاثة معاً على نفس القطعة.'
      ],
      advantage:
        'تتفوق على NTAG213 بمساحة تفوقها بـ 3.5 مرات مع فارق سعر بسيط، وتتفوق على NTAG216 بكونها الخيار المتوازن والأشهر لبطاقات الأعمال الذكية والألعاب.',
      shortAdvantage: 'مساحة مثالية لـ vCard + دعم Amiibo',
      bestUses: ['بطاقات العمل الذكية (vCard)', 'حزم السجلات المتعددة', 'بطاقات الطوارئ الطبية', 'الألعاب والـ Amiibo']
    },
    {
      id: 'ntag216',
      name: 'NTAG216',
      manufacturer: 'NXP Semiconductors',
      standard: 'ISO 14443-A • NFC Forum Type 2',
      capacity: 888,
      tier: 'أكبر سعة قياسية',
      security: 'كلمة مرور 32-bit + قفل دائم',
      compatibility: 'ممتازة (أندرويد وآيفون 100%)',
      summary:
        'أعلى شريحة سعةً في عائلة NTAG21x بمساحة 888 بايت قابلة للكتابة. مصممة للمحتوى النصي الطويل، بطاقات الأعمال الغنية جداً، وبيانات المطورين.',
      highlights: [
        'سعة ضخمة (888 بايت) تتيح تخزين نصوص عربية طويلة أو JSON أو عدة سجلات.',
        'مثالية للبطاقات التي تجمع vCard كامل + روابط تواصل + ملاحظة تعريفية.',
        'توافق تام مع جميع أنظمة الهواتف بدون أي تطبيقات إضافية.'
      ],
      advantage:
        'تتفوق على NTAG213 و NTAG215 بالسعة التخزينية القصوى ضمن معيار NFC Forum Type 2؛ لن تقلق من امتلاء الشريحة أبداً حتى مع النصوص العربية الطويلة.',
      shortAdvantage: 'أعلى سعة (888B) للنصوص والبطاقات المفصلة',
      bestUses: ['بطاقات عمل مفصلة بالكامل', 'نصوص ومذكرات طويلة', 'بيانات JSON للمطورين', 'تعليمات صيانة الأجهزة']
    },
    {
      id: 'ntag424',
      name: 'NTAG424 DNA',
      manufacturer: 'NXP Semiconductors',
      standard: 'ISO 14443-A • NFC Forum Type 4',
      capacity: 256,
      tier: 'أمان وتشفير بنكي',
      security: 'تشفير AES-128 + رابط ديناميكي SUN',
      compatibility: 'ممتازة (أندرويد وآيفون)',
      summary:
        'شريحة الجيل الجديد للأمان العالي ومكافحة التزوير. تقوم بتوليد رمز تحقق مشفّر ومتغير (SUN) في كل مرة تُلمس فيها القطعة لمنع نسخها أو تزويرها.',
      highlights: [
        'تشفير عسكري/بنكي AES-128 لحماية البيانات والتحقق من الأصالة.',
        'تولّد رابطاً مشفراً مختلفاً في كل لمسة (Dynamic URL / SUN) لا يمكن استنساخه.',
        'بعض إصداراتها (TagTamper) تكشف إذا تم فتح العبوة أو العبث بالملصق.'
      ],
      advantage:
        'تتفوق على جميع شرائح NTAG العادية في الأمان المطلق ومكافحة التزوير؛ مستحيل نسخها بشرائح مقلدة، مما يجعلها خيار البراندات الفاخرة والتذاكر الآمنة.',
      shortAdvantage: 'تشفير AES-128 ومضادة للاستنساخ تماماً',
      bestUses: ['توثيق المنتجات الأصلية', 'تذاكر الفعاليات والمؤتمرات', 'بطاقات العضوية VIP', 'حماية العبوات من الفتح']
    },
    {
      id: 'ultralight',
      name: 'MIFARE Ultralight EV1',
      manufacturer: 'NXP Semiconductors',
      standard: 'ISO 14443-A • NFC Forum Type 2',
      capacity: 128,
      tier: 'اقتصادية للاستخدام السريع',
      security: 'كلمة مرور 32-bit + عدادات',
      compatibility: 'عالية (أندرويد وآيفون)',
      summary:
        'شريحة خفيفة واقتصادية جداً مصممة للتذاكر الورقية، الأساور المؤقتة، والبطاقات التي تُوزّع بكميات ضخمة لروابط قصيرة أو دخول الفعاليات.',
      highlights: [
        'أقل تكلفة عند الشراء بكميات كبيرة (مئات أو آلاف القطع).',
        'زمن استجابة سريع جداً يناسب البوابات والأساور.',
        'تدعم عدادات أحادية الاتجاه لمنع إعادة استخدام التذاكر.'
      ],
      advantage:
        'تتفوق في التكلفة المنخفضة جداً للمشاريع الكبيرة والفعاليات المؤقتة، حيث توفر الميزانية مقارنة بـ NTAG215/216 عند طباعة آلاف التذاكر.',
      shortAdvantage: 'أقل تكلفة للفعاليات والتوزيع الكمي',
      bestUses: ['تذاكر المواصلات والفعاليات', 'أساور الدخول', 'روابط قصيرة مختصرة', 'بطاقات الفنادق المؤقتة']
    },
    {
      id: 'mifare_classic_1k',
      name: 'MIFARE Classic 1K',
      manufacturer: 'NXP Semiconductors',
      standard: 'ISO 14443-A • Classic (Proprietary)',
      capacity: 716,
      tier: 'أنظمة الدخول القديمة',
      security: 'تشفير Crypto-1 (مفاتيح A/B)',
      compatibility: 'محدودة (تعمل على بعض أجهزة أندرويد فقط، ولا تعمل على آيفون)',
      summary:
        'البطاقة الكلاسيكية الشهيرة المستخدمة في أبواب العمائر، مواقف السيارات، وبطاقات الموظفين القديمة. تعتمد على بروتوكول خاص وليست معيار NFC Forum القياسي.',
      highlights: [
        'مساحة جيدة (716 بايت NDEF) مقسمة إلى 16 قطاعاً (Sectors).',
        'منتشرة بكثرة في أقفال الأبواب الإلكترونية والمصاعد القديمة.',
        'تدعم تخصيص صلاحيات مختلفة لكل قطاع.'
      ],
      advantage:
        'تتفوق في التوافق مع قارئات الأبواب وأنظمة البصمة والدخول التقليدية المنتشرة في المباني؛ لكنها أقل توافقاً مع الجوالات الحديثة مقارنة بسلسلة NTAG.',
      shortAdvantage: 'متوافقة مع أنظمة الأبواب والمباني التقليدية',
      bestUses: ['بطاقات دخول المباني والمكاتب', 'ميداليات الأبواب الذكية', 'أنظمة الحضور والانصراف القديمة']
    },
    {
      id: 'desfire',
      name: 'MIFARE DESFire EV3',
      manufacturer: 'NXP Semiconductors',
      standard: 'ISO 14443-A • NFC Forum Type 4',
      capacity: 4096,
      tier: 'احترافية للشركات والنقل',
      security: 'تشفير AES-128 / 3DES / EAL5+',
      compatibility: 'عالية (أندرويد وآيفون)',
      summary:
        'شريحة مؤسسية فائقة الأمان والسعة (تصل حتى 8 كيلوبايت) تُستخدم في بطاقات المترو، الجامعات، والشركات الكبرى لإدارة عدة تطبيقات على بطاقة واحدة.',
      highlights: [
        'سعة تخزينية ضخمة جداً (2K / 4K / 8K بايت).',
        'تشفير متقدم بمستوى شهادة الأمان EAL5+.',
        'تدعم تشغيل حتى 28 تطبيقاً مستقلاً داخل بطاقة واحدة (دخول + دفع + طباعة).'
      ],
      advantage:
        'تتفوق على جميع الشرائح الأخرى في الجمع بين السعة الهائلة والأمان المؤسسي المتعدد التطبيقات؛ هي المعيار الذهبي لبطاقات الموظفين والجامعات والنقل العام.',
      shortAdvantage: 'سعة ضخمة + أمان EAL5+ لتطبيقات متعددة',
      bestUses: ['بطاقات الموظفين والجامعات', 'بطاقات المترو والنقل', 'الأنظمة الأمنية الحساسة', 'الدفع المغلق']
    },
    {
      id: 'icode_slix',
      name: 'ICODE SLIX',
      manufacturer: 'NXP Semiconductors',
      standard: 'ISO 15693 • NFC Forum Type 5',
      capacity: 112,
      tier: 'مدى قراءة أبعد',
      security: 'حماية كلمة مرور + خصوصية EAS',
      compatibility: 'جيدة (أندرويد وآيفون iOS 13+)',
      summary:
        'شريحة تعمل بمعيار ISO 15693 (المدى المتوسط) بدلاً من القريب جداً، مما يتيح قراءتها من مسافة أبعد قليلاً وبزاوية أسهل، وتشتهر في المكتبات والمستودعات.',
      highlights: [
        'مدى قراءة أطول مقارنة بشرائح ISO 14443-A التقليدية.',
        'تدعم ميزة EAS لمنع السرقة في المكتبات والمتاجر.',
        'ثبات عالٍ عند القراءة عبر الأغلفة السميكة.'
      ],
      advantage:
        'تتفوق على شرائح NTAG في مدى القراءة الأبعد والأكثر تسامحاً مع المسافة، مما يجعلها مثالية لجرد الكتب والمخزون والمنتجات داخل الصناديق.',
      shortAdvantage: 'مدى قراءة أبعد (ISO 15693) للمخزون والكتب',
      bestUses: ['إدارة المكتبات والكتب', 'تتبع المخزون والمستودعات', 'الأجهزة الطبية', 'ملصقات خلف الأغطية السميكة']
    }
  ];

  // ISO/IEC 7816-6 Manufacturer Prefix Map
  const UID_VENDORS = {
    '01': 'Motorola',
    '02': 'STMicroelectronics',
    '03': 'Hitachi',
    '04': 'NXP Semiconductors',
    '05': 'Infineon Technologies',
    '06': 'Cylink',
    '07': 'Texas Instruments',
    '08': 'Fujitsu',
    '16': 'Sony (FeliCa)',
    '1D': 'Fudan Microelectronics',
    'E0': 'ISO 15693 (ICODE / ST25TV)'
  };

  function getChipById(id) {
    return NFC_CHIPS.find((c) => c.id === id) || NFC_CHIPS[0];
  }

  /**
   * Analyze scanned UID & records to infer vendor, used bytes, and most probable chip
   */
  function analyzeScannedTag(serialNumber, records, rawByteSize = null) {
    const cleanUid = String(serialNumber || '').toUpperCase().replace(/[^0-9A-F:]/g, '');
    const hexBytes = cleanUid.includes(':')
      ? cleanUid.split(':').filter(Boolean)
      : cleanUid.match(/.{1,2}/g) || [];

    const firstByte = hexBytes[0] || '';
    const vendor = UID_VENDORS[firstByte] || 'شركة تصنيع NFC قياسية';
    const uidLen = hexBytes.length;

    // Calculate used bytes
    let usedBytes = rawByteSize;
    if (usedBytes === null) {
      usedBytes = 0;
      for (const r of records || []) {
        const txt = r.rawText || r.display || '';
        usedBytes += encoder.encode(txt).length + 7;
      }
      if (usedBytes > 0) usedBytes += 4;
    }

    // Heuristic chip matching
    let matchedChipId = 'ntag213';
    let confidenceNote = 'تم التحديد التلقائي بناءً على الـ UID وحجم البيانات (يمكنك التبديل يدوياً للمقارنة).';

    if (firstByte === 'E0' || uidLen === 8) {
      matchedChipId = 'icode_slix';
      confidenceNote = 'تم رصد معيار ISO 15693 (UID من 8 بايت) — مطابق لعائلة ICODE SLIX.';
    } else if (uidLen === 4) {
      matchedChipId = 'mifare_classic_1k';
      confidenceNote = 'تم رصد UID من 4 بايت — غالباً شريحة MIFARE Classic 1K.';
    } else if (usedBytes > 888) {
      matchedChipId = 'desfire';
      confidenceNote = 'حجم البيانات يتجاوز 888 بايت — يشير إلى شريحة عالية السعة مثل MIFARE DESFire.';
    } else if (usedBytes > 504) {
      matchedChipId = 'ntag216';
      confidenceNote = 'حجم البيانات يتجاوز 504 بايت — الشريحة هي NTAG216 (أو أعلى).';
    } else if (usedBytes > 144) {
      matchedChipId = 'ntag215';
      confidenceNote = 'حجم البيانات يتجاوز 144 بايت — الشريحة هي NTAG215 أو NTAG216.';
    } else if (firstByte === '04') {
      matchedChipId = 'ntag213';
      confidenceNote = 'تم رصد شركة NXP Semiconductors (بداية 04:) — عائلة NTAG213/215/216.';
    }

    return {
      serialNumber: serialNumber || 'غير متوفر',
      vendor,
      uidLen,
      usedBytes,
      matchedChipId,
      confidenceNote
    };
  }

  /**
   * Check Web NFC capability & environment
   */
  function getEnvironmentStatus() {
    const hasNDEF = typeof window !== 'undefined' && 'NDEFReader' in window;
    const isSecure = typeof window !== 'undefined' && window.isSecureContext;
    const ua = navigator.userAgent || '';
    const isAndroid = /Android/i.test(ua);
    const isIOS = /iPhone|iPad|iPod/i.test(ua);

    if (hasNDEF && isSecure) {
      return {
        supported: true,
        short: 'NFC مباشر مفعل',
        title: 'جاهز للبرمجة والفحص المباشر',
        desc: 'متصفحك يدعم Web NFC بالكامل.'
      };
    }
    if (!isSecure) {
      return {
        supported: false,
        short: 'يتطلب HTTPS',
        title: 'الاتصال غير آمن (بدون HTTPS)',
        desc: 'افتح الموقع عبر رابط https:// على Chrome للأندرويد أو استخدم وضع المحاكاة.'
      };
    }
    if (isIOS) {
      return {
        supported: false,
        short: 'آيفون (محاكاة)',
        title: 'متصفح آيفون لا يدعم Web NFC حالياً',
        desc: 'للبرمجة الحقيقية استخدم Chrome على أندرويد، أو استكشف الموقع بوضع المحاكاة.'
      };
    }
    if (!isAndroid) {
      return {
        supported: false,
        short: 'وضع الكمبيوتر',
        title: 'أنت تتصفح من الكمبيوتر',
        desc: 'وضع المحاكاة مفعل لتجربة كل الميزات، وللبرمجة الفعلية افتح الرابط من جوالك الأندرويد.'
      };
    }
    return {
      supported: false,
      short: 'استخدم Chrome',
      title: 'المتصفح الحالي لا يدعم Web NFC',
      desc: 'يرجى فتح الموقع عبر متصفح Google Chrome على أندرويد.'
    };
  }

  // ==================== WSC WI-FI BINARY ENCODER / DECODER ====================
  function encodeWifiWSC({ ssid, password = '', auth = 'WPA2' }) {
    const ssidBytes = encoder.encode(ssid);
    const passBytes = encoder.encode(password);

    let authCode = 0x0022;
    let encCode = 0x000C;
    if (auth === 'OPEN') { authCode = 0x0001; encCode = 0x0001; }
    else if (auth === 'WEP') { authCode = 0x0001; encCode = 0x0002; }
    else if (auth === 'WPA') { authCode = 0x0002; encCode = 0x0004; }
    else if (auth === 'WPA2') { authCode = 0x0020; encCode = 0x0008; }

    const parts = [];
    const pushTLV = (type, bytes) => {
      const buf = new Uint8Array(4 + bytes.length);
      buf[0] = (type >> 8) & 0xff;
      buf[1] = type & 0xff;
      buf[2] = (bytes.length >> 8) & 0xff;
      buf[3] = bytes.length & 0xff;
      buf.set(bytes, 4);
      parts.push(buf);
    };

    pushTLV(0x1026, new Uint8Array([0x01]));
    pushTLV(0x1045, ssidBytes);
    pushTLV(0x1003, new Uint8Array([(authCode >> 8) & 0xff, authCode & 0xff]));
    pushTLV(0x100F, new Uint8Array([(encCode >> 8) & 0xff, encCode & 0xff]));
    if (auth !== 'OPEN' && passBytes.length > 0) pushTLV(0x1027, passBytes);
    pushTLV(0x1020, new Uint8Array([0xff, 0xff, 0xff, 0xff, 0xff, 0xff]));

    const innerLen = parts.reduce((sum, b) => sum + b.length, 0);
    const credential = new Uint8Array(4 + innerLen);
    credential[0] = 0x10;
    credential[1] = 0x0E;
    credential[2] = (innerLen >> 8) & 0xff;
    credential[3] = innerLen & 0xff;

    let offset = 4;
    for (const part of parts) {
      credential.set(part, offset);
      offset += part.length;
    }
    return credential;
  }

  function decodeWifiWSC(dataView) {
    try {
      const bytes = new Uint8Array(dataView.buffer, dataView.byteOffset, dataView.byteLength);
      const result = { ssid: '', password: '', auth: 'WPA2' };
      const parseBlock = (start, end) => {
        let i = start;
        while (i + 4 <= end) {
          const type = (bytes[i] << 8) | bytes[i + 1];
          const len = (bytes[i + 2] << 8) | bytes[i + 3];
          i += 4;
          if (i + len > end) break;
          const slice = bytes.subarray(i, i + len);
          if (type === 0x100E) parseBlock(i, i + len);
          else if (type === 0x1045) result.ssid = decoder.decode(slice);
          else if (type === 0x1027) result.password = decoder.decode(slice);
          else if (type === 0x1003 && len >= 2) {
            const code = (slice[0] << 8) | slice[1];
            result.auth = code === 0x0001 ? 'مفتوحة' : code === 0x0002 ? 'WPA' : 'WPA2';
          }
          i += len;
        }
      };
      parseBlock(0, bytes.length);
      return result;
    } catch {
      return null;
    }
  }

  function encodeVCard({ fullName, phone, email, org, title, website }) {
    const lines = ['BEGIN:VCARD', 'VERSION:3.0'];
    if (fullName) {
      lines.push(`FN:${fullName.trim()}`);
      lines.push(`N:;${fullName.trim()};;;`);
    }
    if (org) lines.push(`ORG:${org.trim()}`);
    if (title) lines.push(`TITLE:${title.trim()}`);
    if (phone) lines.push(`TEL;TYPE=CELL:${phone.trim()}`);
    if (email) lines.push(`EMAIL:${email.trim()}`);
    if (website) {
      let url = website.trim();
      if (url && !/^https?:\/\//i.test(url)) url = 'https://' + url;
      lines.push(`URL:${url}`);
    }
    lines.push('END:VCARD');
    return lines.join('\r\n');
  }

  function buildNDEFRecord(item) {
    if (item.ndefType === 'url') {
      return { recordType: 'url', data: item.uri };
    }
    if (item.ndefType === 'text') {
      return { recordType: 'text', lang: item.lang || 'ar', data: item.text };
    }
    if (item.ndefType === 'wifi') {
      return { recordType: 'mime', mediaType: 'application/vnd.wfa.wsc', data: encodeWifiWSC(item.wifi) };
    }
    if (item.ndefType === 'vcard') {
      return { recordType: 'mime', mediaType: 'text/vcard', data: encoder.encode(encodeVCard(item.vcard)) };
    }
    if (item.ndefType === 'aar') {
      return { recordType: 'android.com:pkg', data: encoder.encode(item.packageName) };
    }
    if (item.ndefType === 'mime') {
      return { recordType: 'mime', mediaType: item.mediaType || 'application/json', data: encoder.encode(item.content || '') };
    }
    return { recordType: 'text', data: String(item.summary || '') };
  }

  function estimateNDEFBytes(records) {
    if (!records || !records.length) return 0;
    let total = 4;
    for (const rec of records) {
      total += 5;
      if (rec.recordType === 'mime') total += (rec.mediaType ? rec.mediaType.length : 0);
      else if (rec.recordType === 'android.com:pkg') total += 15;
      else if (rec.recordType === 'text') total += 3;

      if (typeof rec.data === 'string') {
        let len = encoder.encode(rec.data).length;
        if (rec.recordType === 'url' && /^https?:\/\/(www\.)?/i.test(rec.data)) len = Math.max(1, len - 7);
        total += len;
      } else if (rec.data && rec.data.byteLength !== undefined) {
        total += rec.data.byteLength;
      }
    }
    return total;
  }

  function decodeNDEFMessage(message) {
    const decoded = [];
    for (const record of message.records) {
      const entry = {
        recordType: record.recordType,
        mediaType: record.mediaType || '',
        label: 'بيانات',
        display: '',
        href: null,
        rawText: ''
      };
      try {
        if (record.recordType === 'text') {
          const txt = new TextDecoder(record.encoding || 'utf-8').decode(record.data);
          entry.label = 'نص محفوظ';
          entry.display = txt;
          entry.rawText = txt;
        } else if (record.recordType === 'url') {
          const url = decoder.decode(record.data);
          entry.label = 'رابط / URI';
          entry.display = url;
          entry.href = url;
          entry.rawText = url;
        } else if (record.recordType === 'android.com:pkg') {
          const pkg = decoder.decode(record.data);
          entry.label = 'تشغيل تطبيق أندرويد (AAR)';
          entry.display = `معرّف التطبيق: ${pkg}`;
          entry.rawText = pkg;
        } else if (record.recordType === 'mime') {
          if (record.mediaType === 'application/vnd.wfa.wsc') {
            const wifi = decodeWifiWSC(record.data);
            entry.label = 'شبكة Wi-Fi';
            entry.display = wifi && wifi.ssid
              ? `اسم الشبكة: ${wifi.ssid}\nكلمة المرور: ${wifi.password || '(بدون)'}\nالحماية: ${wifi.auth}`
              : 'بيانات شبكة Wi-Fi (WSC)';
            entry.rawText = entry.display;
          } else if (record.mediaType === 'text/vcard' || record.mediaType === 'text/x-vcard') {
            const vc = decoder.decode(record.data);
            entry.label = 'بطاقة تواصل (vCard)';
            entry.display = vc;
            entry.rawText = vc;
          } else {
            const txt = decoder.decode(record.data);
            entry.label = `بيانات (${record.mediaType})`;
            entry.display = txt;
            entry.rawText = txt;
          }
        } else if (record.recordType === 'empty') {
          entry.label = 'قطعة فارغة';
          entry.display = 'القطعة فارغة ولا تحتوي على بيانات.';
        } else {
          const txt = record.data ? decoder.decode(record.data) : '';
          entry.label = record.recordType;
          entry.display = txt || '(بيانات ثنائية)';
          entry.rawText = txt;
        }
      } catch {
        entry.display = '(تعذر قراءة السجل)';
      }
      decoded.push(entry);
    }
    return decoded;
  }

  // ==================== VIRTUAL TAG (SIMULATION) ====================
  function saveVirtualTag(items, locked = false) {
    const records = items.map(buildNDEFRecord);
    const payload = {
      serialNumber: '04:B7:2A:8E:51:4C:80',
      locked,
      byteSize: estimateNDEFBytes(records),
      updatedAt: new Date().toISOString(),
      items
    };
    localStorage.setItem(SIM_STORAGE_KEY, JSON.stringify(payload));
    return payload;
  }

  function loadVirtualTag() {
    try {
      const raw = localStorage.getItem(SIM_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    const defaultItems = [
      {
        serviceId: 'url',
        ndefType: 'url',
        label: 'رابط موقع',
        uri: 'https://rkcyyd.github.io/nabd-nfc/',
        summary: 'https://rkcyyd.github.io/nabd-nfc/'
      }
    ];
    return {
      serialNumber: '04:B7:2A:8E:51:4C:80',
      locked: false,
      byteSize: estimateNDEFBytes(defaultItems.map(buildNDEFRecord)),
      updatedAt: new Date().toISOString(),
      items: defaultItems
    };
  }

  // ==================== REAL WEB NFC OPERATIONS ====================
  async function writeRealNFC(items, signal) {
    if (!('NDEFReader' in window)) throw new Error('Web NFC غير مدعوم في هذا المتصفح.');
    const ndef = new NDEFReader();
    const records = items.map(buildNDEFRecord);
    await ndef.write({ records }, { signal });
    return { byteSize: estimateNDEFBytes(records) };
  }

  function readRealNFC(signal) {
    return new Promise(async (resolve, reject) => {
      if (!('NDEFReader' in window)) {
        reject(new Error('Web NFC غير مدعوم في هذا المتصفح.'));
        return;
      }
      try {
        const ndef = new NDEFReader();
        await ndef.scan({ signal });

        const cleanup = () => {
          ndef.removeEventListener('reading', onReading);
          ndef.removeEventListener('readingerror', onError);
          if (signal) signal.removeEventListener('abort', onAbort);
        };
        const onReading = (event) => {
          cleanup();
          const records = decodeNDEFMessage(event.message);
          let rawByteSize = 4;
          for (const r of event.message.records) {
            rawByteSize += 5 + (r.data ? r.data.byteLength : 0) + (r.mediaType ? r.mediaType.length : 0);
          }
          resolve({
            serialNumber: event.serialNumber || 'غير متوفر',
            records,
            rawByteSize
          });
        };
        const onError = () => {
          cleanup();
          reject(new Error('تعذرت قراءة القطعة. ثبّت القطعة على ظهر الجوال وحاول مجدداً.'));
        };
        const onAbort = () => {
          cleanup();
          reject(Object.assign(new Error('تم إلغاء العملية'), { name: 'AbortError' }));
        };

        ndef.addEventListener('reading', onReading);
        ndef.addEventListener('readingerror', onError);
        if (signal) signal.addEventListener('abort', onAbort);
      } catch (err) {
        reject(err);
      }
    });
  }

  async function eraseRealNFC(signal) {
    if (!('NDEFReader' in window)) throw new Error('Web NFC غير مدعوم.');
    const ndef = new NDEFReader();
    await ndef.write({ records: [{ recordType: 'empty' }] }, { signal });
  }

  async function lockRealNFC(signal) {
    if (!('NDEFReader' in window)) throw new Error('Web NFC غير مدعوم.');
    const ndef = new NDEFReader();
    if (typeof ndef.makeReadOnly !== 'function') {
      throw new Error('ميزة القفل النهائي غير مدعومة في هذا الإصدار من المتصفح.');
    }
    await ndef.makeReadOnly({ signal });
  }

  global.NFCCore = {
    NFC_CHIPS,
    getChipById,
    analyzeScannedTag,
    getEnvironmentStatus,
    encodeWifiWSC,
    decodeWifiWSC,
    encodeVCard,
    buildNDEFRecord,
    estimateNDEFBytes,
    decodeNDEFMessage,
    saveVirtualTag,
    loadVirtualTag,
    writeRealNFC,
    readRealNFC,
    eraseRealNFC,
    lockRealNFC
  };
})(window);
