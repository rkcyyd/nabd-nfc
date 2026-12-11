/**
 * نبض NFC — مكتبة الأفكار والاقتراحات العملية
 */
window.NFC_IDEAS = [
  {
    id: 'guest-wifi',
    category: 'home',
    emoji: '📶',
    title: 'واي فاي الضيوف بلمسة واحدة',
    desc: 'ضع قطعة NFC أنيقة في المجلس أو الصالة؛ بمجرد ما يقرّب الضيف جواله يتصل بشبكة الواي فاي تلقائياً بدون كتابة كلمة السر.',
    chip: 'NTAG213',
    tip: 'تعمل بشكل فوري على أجهزة أندرويد بنظام WSC.',
    presetType: 'wifi',
    presetValues: {
      ssid: 'Majlis_Guest_5G',
      password: '',
      auth: 'WPA2'
    }
  },
  {
    id: 'digital-business-card',
    category: 'business',
    emoji: '🪪',
    title: 'بطاقة عمل رقمية ذكية (vCard)',
    desc: 'برمج بطاقة NFC تحمل اسمك ورقمك وإيميلك وموقعك؛ عند لمسها بجوال العميل تنفتح نافذة "حفظ جهة اتصال" مباشرة.',
    chip: 'NTAG215',
    tip: 'يفضل شريحة NTAG215 أو NTAG216 لأن بطاقات vCard تحتاج سعة أكبر.',
    presetType: 'vcard',
    presetValues: {
      fullName: 'اسمك الكريم',
      title: 'مؤسس ومصمم',
      org: 'اسم الشركة أو المشروع',
      phone: '+966500000000',
      email: 'hello@example.com',
      website: 'https://example.com'
    }
  },
  {
    id: 'google-review',
    category: 'business',
    emoji: '⭐',
    title: 'ستاند تقييم جوجل للمتجر أو الكافيه',
    desc: 'ضاعف تقييمات عملائك على خرائط جوجل بوضع قطعة NFC عند الكاشير تفتح صفحة التقييم مباشرة بلمسة.',
    chip: 'NTAG213',
    tip: 'أحضر رابط التقييم المباشر من ملف نشاطك التجاري في Google.',
    presetType: 'url',
    presetValues: {
      url: 'https://g.page/r/YOUR-BUSINESS-ID/review'
    }
  },
  {
    id: 'restaurant-menu',
    category: 'business',
    emoji: '🍽️',
    title: 'منيو إلكتروني على طاولات المطعم',
    desc: 'بدلاً من المنيو الورقي، ثبت قطعة NFC على كل طاولة تفتح قائمة الطعام الرقمية فوراً وتقدر تحدث الرابط بأي وقت.',
    chip: 'NTAG213',
    tip: 'استخدم ملصقات NFC مقاومة للماء (Epoxy أو PVC).',
    presetType: 'url',
    presetValues: {
      url: 'https://example.com/menu'
    }
  },
  {
    id: 'whatsapp-support',
    category: 'business',
    emoji: '💬',
    title: 'واتساب خدمة العملاء برسالة جاهزة',
    desc: 'اجعل العميل يتواصل معك على الواتساب برسالة مجهزة مسبقاً مثل "أرغب بالاستفسار عن الطلب" بلمسة واحدة.',
    chip: 'NTAG213',
    tip: 'أدخل الرقم مع رمز الدولة بدون أصفار أو علامة +.',
    presetType: 'whatsapp',
    presetValues: {
      phone: '966500000000',
      message: 'السلام عليكم، أرغب بالاستفسار عن خدماتكم'
    }
  },
  {
    id: 'social-follow',
    category: 'business',
    emoji: '📱',
    title: 'زيادة متابعين إنستغرام / سناب شات',
    desc: 'ضع قطعة NFC على مكتبك أو في المعارض أو خلف جوالك لفتح حسابك في إنستغرام أو سناب أو تيك توك فوراً.',
    chip: 'NTAG213',
    tip: 'يمكنك استخدام رابط شجرة الروابط (Linktree) لجمع كل حساباتك.',
    presetType: 'social',
    presetValues: {
      platform: 'instagram',
      username: 'your_username'
    }
  },
  {
    id: 'emergency-ice',
    category: 'personal',
    emoji: '🚑',
    title: 'بطاقة طوارئ طبية (ICE)',
    desc: 'قطعة صغيرة في المحفظة أو ميدالية المفاتيح أو خوذة الدراجة تحتوي على فصيلة الدم، الحساسية، ورقم شخص للطوارئ.',
    chip: 'NTAG215',
    tip: 'يمكنك كتابة سجلين معاً: رقم اتصال سريع + نص بالمعلومات الطبية.',
    presetType: 'text',
    presetValues: {
      text: 'بطاقة طوارئ (ICE)\nالاسم: ...\nفصيلة الدم: O+\nالحساسية: لا يوجد\nللتواصل عند الطوارئ: 05XXXXXXXX'
    }
  },
  {
    id: 'lost-keys',
    category: 'personal',
    emoji: '🔑',
    title: 'استرجاع المفاتيح أو الشنطة المفقودة',
    desc: 'علّق ميدالية NFC مع مفاتيحك أو شنطة اللابتوب؛ إذا ضاعت ولمسها أي شخص يفتح له واتساب مباشر للتواصل معك.',
    chip: 'NTAG213',
    tip: 'لا تضع عنوان منزلك حفاظاً على الخصوصية، اكتفِ برسالة واتساب.',
    presetType: 'whatsapp',
    presetValues: {
      phone: '966500000000',
      message: 'مرحباً، وجدت أغراضك المفقودة وأرغب بإعادتها لك'
    }
  },
  {
    id: 'home-location',
    category: 'home',
    emoji: '📍',
    title: 'مشاركة موقع البيت أو الاستراحة',
    desc: 'قطعة NFC لحفظ إحداثيات موقع المنزل أو الاستراحة أو المخيم لفتحها فوراً على خرائط جوجل ومشاركتها بسهولة.',
    chip: 'NTAG213',
    tip: 'اضغط زر "تحديد موقعي الحالي" في نموذج الموقع الجغرافي.',
    presetType: 'location',
    presetValues: {
      lat: '24.7136',
      lng: '46.6753'
    }
  },
  {
    id: 'morning-adhkar',
    category: 'home',
    emoji: '🕌',
    title: 'أذكار الصباح والقرآن بجانب السرير',
    desc: 'ثبت ملصق NFC على الكومودينة أو عند باب الخروج؛ بلمسة واحدة يفتح صفحة أذكار الصباح والمساء أو تلاوتك المفضلة.',
    chip: 'NTAG213',
    tip: 'ممتاز لبناء عادة يومية بدون تشتيت.',
    presetType: 'url',
    presetValues: {
      url: 'https://quran.com'
    }
  },
  {
    id: 'car-parking-sms',
    category: 'personal',
    emoji: '🚗',
    title: 'ملصق على زجاج السيارة للتواصل',
    desc: 'بدل كتابة رقمك بورقة على طبلون السيارة، ضع ملصق NFC صغير؛ لو أوقفت سيارتك بمكان ضيق يلمسه الشخص ويرسل لك رسالة.',
    chip: 'NTAG213',
    tip: 'استخدم رسالة SMS جاهزة مثل "يرجى تحريك سيارتك".',
    presetType: 'sms',
    presetValues: {
      phone: '0500000000',
      body: 'السلام عليكم، فضلاً أحتاج تحريك سيارتك'
    }
  },
  {
    id: 'youtube-playlist',
    category: 'tech',
    emoji: '🎵',
    title: 'تشغيل بودكاست أو قائمة صوتية في السيارة',
    desc: 'ثبت قطعة NFC على حامل الجوال في السيارة؛ بمجرد وضع الجوال تفتح قناتك أو قائمة البودكاست المفضلة تلقائياً.',
    chip: 'NTAG213',
    tip: 'استخدم قطعة Anti-Metal إذا كان حامل الجوال مغناطيسياً أو معدنياً.',
    presetType: 'url',
    presetValues: {
      url: 'https://music.youtube.com'
    }
  },
  {
    id: 'smart-checklist',
    category: 'home',
    emoji: '✅',
    title: 'مذكرة صيانة أو تعليمات الأجهزة',
    desc: 'الصق قطعة NFC خلف الراوتر أو الفلتر أو الغسالة واحفظ فيها تاريخ آخر صيانة أو رابط كتيب الاستخدام أو رقم الفني.',
    chip: 'NTAG213',
    tip: 'تقدر تعدّل التاريخ والملاحظة كل ما سويت صيانة جديدة.',
    presetType: 'text',
    presetValues: {
      text: 'سجل صيانة فلتر المياه\nآخر تغيير للشمعات: 2026/12/01\nموعد التغيير القادم: بعد 6 أشهر'
    }
  },
  {
    id: 'quick-call-elderly',
    category: 'personal',
    emoji: '📞',
    title: 'اتصال سريع لكبار السن والأطفال',
    desc: 'برمج قطع NFC ملونة بأسماء وصور أفراد العائلة؛ بلمسة واحدة يتصل الجوال مباشرة بالرقم المطلوب بدون البحث في الأسماء.',
    chip: 'NTAG213',
    tip: 'فكرة رائعة وبسيطة جداً للاستخدام اليومي في المنزل.',
    presetType: 'phone',
    presetValues: {
      phone: '0500000000'
    }
  },
  {
    id: 'email-feedback',
    category: 'business',
    emoji: '✉️',
    title: 'صندوق اقتراحات وشكاوى بالبريد',
    desc: 'ملصق في المكتب أو القاعة يفتح بريد إلكتروني مجهز بالعنوان والموضوع لإرسال الملاحظات والمقترحات فوراً.',
    chip: 'NTAG213',
    tip: 'اكتب موضوع البريد مسبقاً لتسهيل فرز الرسائل الواردة.',
    presetType: 'email',
    presetValues: {
      to: 'feedback@example.com',
      subject: 'ملاحظة / اقتراح جديد',
      body: 'السلام عليكم، أود مشاركة الاقتراح التالي:'
    }
  },
  {
    id: 'portfolio-cv',
    category: 'tech',
    emoji: '🚀',
    title: 'مشاركة السيرة الذاتية أو معرض الأعمال',
    desc: 'في المقابلات والمعارض التقنية، دع مسؤول التوظيف يلمس بطاقتك لفتح سيرتك الذاتية أو حسابك على LinkedIn / GitHub مباشرة.',
    chip: 'NTAG213',
    tip: 'أبهر مسؤولي التوظيف بطريقة احترافية وعصرية.',
    presetType: 'social',
    presetValues: {
      platform: 'linkedin',
      username: 'in/your-name'
    }
  }
];
