/**
 * نبض NFC — مكتبة الأفكار والقوالب العملية (20 فكرة)
 */
window.NFC_IDEAS = [
  {
    id: 'guest-wifi',
    category: 'home',
    icon: 'wifi',
    title: 'واي فاي الضيوف بلمسة واحدة',
    desc: 'ثبت قطعة NFC في المجلس؛ يتصل الضيف بشبكة الواي فاي تلقائياً بدون كتابة كلمة المرور.',
    chip: 'NTAG213',
    tip: 'تعمل فوراً على أجهزة أندرويد بنظام WSC.',
    presetType: 'wifi',
    presetValues: { ssid: 'Majlis_Guest_5G', password: '', auth: 'WPA2' }
  },
  {
    id: 'digital-vcard',
    category: 'business',
    icon: 'vcard',
    title: 'بطاقة عمل رقمية ذكية',
    desc: 'بطاقة أنيقة تحفظ اسمك، رقمك، وظيفتك، وإيميلك مباشرة في جهات اتصال العميل بلمسة.',
    chip: 'NTAG215',
    tip: 'شريحة NTAG215 مثالية لبطاقات vCard الكاملة.',
    presetType: 'vcard',
    presetValues: { fullName: 'اسمك الكريم', title: 'المدير التنفيذي', org: 'شركتك', phone: '+966500000000', email: 'hello@example.com' }
  },
  {
    id: 'google-review',
    category: 'business',
    icon: 'star',
    title: 'ستاند تقييم جوجل للمتجر والكافيه',
    desc: 'ارفع تقييمات نشاطك التجاري بوضع قطعة NFC عند الكاشير تفتح نافذة التقييم مباشرة.',
    chip: 'NTAG213',
    tip: 'احصل على رابط التقييم المباشر من Google Business Profile.',
    presetType: 'review',
    presetValues: { reviewUrl: 'https://g.page/r/YOUR-BUSINESS-ID/review' }
  },
  {
    id: 'launch-app-car',
    category: 'tech',
    icon: 'app',
    title: 'تشغيل خرائط جوجل أو Spotify في السيارة',
    desc: 'ثبت قطعة على حامل الجوال في السيارة؛ بمجرد وضع جوالك يُفتح تطبيق الخرائط أو الصوتيات تلقائياً.',
    chip: 'NTAG213',
    tip: 'استخدم قطعة Anti-Metal إذا كان الحامل مغناطيسياً.',
    presetType: 'app',
    presetValues: { packageName: 'com.google.android.apps.maps' }
  },
  {
    id: 'medical-ice',
    category: 'personal',
    icon: 'heart',
    title: 'بطاقة الطوارئ الطبية (ICE)',
    desc: 'قطعة في المحفظة أو خوذة الدراجة تحفظ فصيلة الدم، الحساسية، ورقم التواصل في الطوارئ.',
    chip: 'NTAG215',
    tip: 'تُقرأ حتى بدون إنترنت في الحالات الطارئة.',
    presetType: 'ice',
    presetValues: { name: 'الاسم الكامل', blood: 'O+', allergies: 'لا يوجد', contact: '0500000000' }
  },
  {
    id: 'restaurant-menu',
    category: 'business',
    icon: 'menu',
    title: 'منيو إلكتروني على طاولات المطعم',
    desc: 'قطعة NFC مقاومة للماء على كل طاولة تفتح المنيو الرقمي فوراً وتسمح بتحديث الأسعار بأي وقت.',
    chip: 'NTAG213',
    tip: 'اختر ملصقات Epoxy أو PVC المقاومة للسوائل.',
    presetType: 'menu',
    presetValues: { url: 'https://example.com/menu' }
  },
  {
    id: 'whatsapp-support',
    category: 'business',
    icon: 'whatsapp',
    title: 'واتساب خدمة العملاء برسالة مجهزة',
    desc: 'يفتح محادثة واتساب مباشرة مع رسالة جاهزة لتسهيل الطلبات والاستفسارات.',
    chip: 'NTAG213',
    tip: 'أدخل الرقم مع رمز الدولة بدون علامة +.',
    presetType: 'whatsapp',
    presetValues: { phone: '966500000000', message: 'السلام عليكم، أرغب بالاستفسار عن الطلب' }
  },
  {
    id: 'payment-tip',
    category: 'business',
    icon: 'pay',
    title: 'رابط دفع سريع أو تحويل فوري',
    desc: 'سهّل عملية الدفع أو التحويل بلمسة واحدة تفتح رابط الدفع أو الفاتورة مباشرة.',
    chip: 'NTAG213',
    tip: 'مناسب للمتاجر المنزلية، المعارض، والمستقلين.',
    presetType: 'payment',
    presetValues: { url: 'https://paypal.me/username' }
  },
  {
    id: 'social-hub',
    category: 'business',
    icon: 'social',
    title: 'حساب إنستغرام أو سناب شات فوري',
    desc: 'ضاعف متابعينك بلمسة واحدة تفتح حسابك مباشرة في المعارض أو خلف جوالك.',
    chip: 'NTAG213',
    tip: 'يعمل مع إنستغرام، سناب، تيك توك، X، وتيليجرام.',
    presetType: 'social',
    presetValues: { platform: 'instagram', username: 'your_username' }
  },
  {
    id: 'meeting-room',
    category: 'business',
    icon: 'video',
    title: 'انضمام فوري لاجتماع Zoom / Meet',
    desc: 'ضع قطعة على طاولة قاعة الاجتماعات لينضم الحضور فوراً للرابط المشترك أو العرض التقديمي.',
    chip: 'NTAG213',
    tip: 'تختصر وقت إرسال الروابط للموظفين والضيوف.',
    presetType: 'meeting',
    presetValues: { url: 'https://meet.google.com/' }
  },
  {
    id: 'drive-brochure',
    category: 'business',
    icon: 'file',
    title: 'بروشور رقمي أو سيرة ذاتية PDF',
    desc: 'شارك ملف كتالوج المنتجات أو سيرتك الذاتية المرفوعة على Google Drive بلمسة واحدة.',
    chip: 'NTAG213',
    tip: 'تأكد من ضبط صلاحية الملف إلى "أي شخص لديه الرابط".',
    presetType: 'file',
    presetValues: { url: 'https://drive.google.com/file/d/YOUR_FILE_ID/view' }
  },
  {
    id: 'lost-keys',
    category: 'personal',
    icon: 'whatsapp',
    title: 'ميدالية استرجاع المفاتيح المفقودة',
    desc: 'علّق ميدالية NFC مع مفاتيحك؛ إذا ضاعت ولمسها أي شخص يفتح له واتساب مباشر لإعادتها لك.',
    chip: 'NTAG213',
    tip: 'لا تضع عنوان منزلك حفاظاً على خصوصيتك.',
    presetType: 'whatsapp',
    presetValues: { phone: '966500000000', message: 'مرحباً، وجدت مفاتيحك المفقودة وأرغب بإعادتها لك' }
  },
  {
    id: 'home-location',
    category: 'home',
    icon: 'location',
    title: 'مشاركة موقع المنزل أو الاستراحة',
    desc: 'احفظ إحداثيات الموقع لفتح خرائط جوجل مباشرة ومشاركتها مع الضيوف أو المناديب.',
    chip: 'NTAG213',
    tip: 'اضغط زر "تحديد موقعي" لتعبئة الإحداثيات تلقائياً.',
    presetType: 'location',
    presetValues: { lat: '24.7136', lng: '46.6753' }
  },
  {
    id: 'car-sms',
    category: 'personal',
    icon: 'sms',
    title: 'ملصق زجاج السيارة للتواصل عند الوقوف',
    desc: 'بدل ترك رقمك مكشوفاً على ورقة، ملصق NFC صغير يجهز رسالة SMS فورية لتحريك السيارة.',
    chip: 'NTAG213',
    tip: 'أنيق وعملي ويحافظ على مظهر السيارة.',
    presetType: 'sms',
    presetValues: { phone: '0500000000', body: 'السلام عليكم، فضلاً أحتاج تحريك سيارتك' }
  },
  {
    id: 'quran-bedside',
    category: 'home',
    icon: 'url',
    title: 'أذكار الصباح والقرآن بجانب السرير',
    desc: 'ملصق بجانب السرير أو باب المنزل يفتح صفحة أذكارك اليومية أو تلاوتك المفضلة فوراً.',
    chip: 'NTAG213',
    tip: 'يساعدك على الالتزام بالعادة اليومية بدون تشتيت.',
    presetType: 'url',
    presetValues: { url: 'https://quran.com' }
  },
  {
    id: 'music-desk',
    category: 'tech',
    icon: 'music',
    title: 'تشغيل قائمة صوتيات التركيز على المكتب',
    desc: 'المس قطعتك على المكتب لتشغيل قائمة صوتية للعمل أو الدراسة على يوتيوب أو سبوتيفاي.',
    chip: 'NTAG213',
    tip: 'يمكنك أيضاً برمجة سجل AAR لفتح التطبيق مباشرة.',
    presetType: 'media',
    presetValues: { url: 'https://open.spotify.com/' }
  },
  {
    id: 'appliance-log',
    category: 'home',
    icon: 'text',
    title: 'سجل صيانة الفلتر والمكيفات',
    desc: 'الصق قطعة خلف الجهاز لتسجيل تاريخ آخر صيانة ورقم الفني وتحديثها كل مرة.',
    chip: 'NTAG213',
    tip: 'تعمل بدون إنترنت وتبقى محفوظة داخل الشريحة.',
    presetType: 'text',
    presetValues: { text: 'سجل صيانة فلتر المياه\nآخر صيانة: 2026/12/01\nموعد التغيير القادم: بعد 6 أشهر' }
  },
  {
    id: 'quick-call',
    category: 'personal',
    icon: 'phone',
    title: 'اتصال سريع لكبار السن والأطفال',
    desc: 'برمج بطاقات ملونة بأسماء العائلة للاتصال المباشر بلمسة واحدة بدون البحث في الأسماء.',
    chip: 'NTAG213',
    tip: 'فكرة بسيطة وعملية جداً في البيت.',
    presetType: 'phone',
    presetValues: { phone: '0500000000' }
  },
  {
    id: 'email-feedback',
    category: 'business',
    icon: 'email',
    title: 'صندوق مقترحات وشكاوى بالبريد',
    desc: 'يفتح تطبيق البريد مع المستلم وعنوان الرسالة جاهزاً لاستقبال ملاحظات العملاء أو الموظفين.',
    chip: 'NTAG213',
    tip: 'تحديد عنوان موحّد للموضوع يسهّل فرز الرسائل.',
    presetType: 'email',
    presetValues: { to: 'feedback@example.com', subject: 'مقترح جديد', body: 'السلام عليكم،' }
  },
  {
    id: 'dev-json',
    category: 'tech',
    icon: 'code',
    title: 'بيانات JSON مخصصة للمطورين والأتمتة',
    desc: 'تخزين كائن JSON أو نوع MIME مخصص لربطه مع تطبيقاتك الخاصة أو مشاريع إنترنت الأشياء.',
    chip: 'NTAG216',
    tip: 'استخدم شريحة NTAG215 أو NTAG216 للبيانات الكبيرة.',
    presetType: 'custom',
    presetValues: { mediaType: 'application/json', content: '{"device":"desk-lamp","action":"toggle"}' }
  }
];
