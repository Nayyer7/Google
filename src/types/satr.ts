export type PlatformStyleId =
  | 'poster'
  | 'magazine'
  | 'gallery'
  | 'cinema'
  | 'monologue'
  | 'spotlight'
  | 'lockscreen'
  | 'twitter'
  | 'editorial'
  | 'podcast'
  | 'breaking'
  | 'quote'
  | 'polaroid'
  | 'imessage'
  | 'spotify'
  | 'letter';

export type StyleCategoryId = 'cinematic' | 'social' | 'global';
export type LockWallpaperId = 'titanium' | 'dusk' | 'photo';
export type ExportFormatId = 'story' | 'portrait' | 'square';
export type BackdropId = 'obsidian' | 'midnight' | 'stone' | 'forest' | 'alabaster';
export type BadgeStyleId = 'cobalt' | 'gold' | 'ink' | 'none';
export type HighlightColorId = 'gold' | 'ivory' | 'azure' | 'terracotta';
export type TextAlignId = 'center' | 'right';
export type FontFamilyId = 'editorial' | 'modern' | 'sans';
export type FontScaleId = 'sm' | 'md' | 'lg';
export type PhotoFilterId = 'normal' | 'bw' | 'warm' | 'cool';
export type FrameBorderId = 'none' | 'thin' | 'double';
export type AppTab = 'studio' | 'feed' | 'profile';

export interface Profile {
  name: string;
  handle: string;
  bio: string;
  city: string;
  avatarUrl: string;
  badge: BadgeStyleId;
  platformMark: string;
  defaultStyle: PlatformStyleId;
}

export interface EngagementCounts {
  likes: number;
  replies: number;
  reposts: number;
  views: number;
}

export interface PostItem {
  id: string;
  editionNumber: number;
  content: string;
  replyContent: string; // Optional quiet subtitle / context line / follow-up note
  showReply: boolean;
  topic: string;
  mood: string;
  attachmentUrl: string;
  style: PlatformStyleId;
  format: ExportFormatId;
  backdrop: BackdropId;
  highlightColor: HighlightColorId;
  textAlign: TextAlignId;
  fontFamily: FontFamilyId;
  fontScale: FontScaleId;
  photoFilter: PhotoFilterId;
  filmGrain: boolean;
  frameBorder: FrameBorderId;
  cardTilt: number; // -3 to +3 degrees (floating cards: lockscreen, polaroid, editorial)
  overlayStrength: number; // 20 to 85 (photo scrim darkness %)
  cinemaTimecode: string; // e.g. "01:42:19"
  issueLabel: string; // e.g. "العدد الرابع · شتاء ٢٠٢٦"
  lockTime: string; // e.g. "22:41" (for lockscreen)
  lockWallpaper: LockWallpaperId; // iPhone wallpaper choice (titanium / dusk / photo)
  breakingLabel: string; // e.g. "بيان خاص" (for breaking)
  podcastEpisode: string; // e.g. "الحلقة 014" (for podcast / spotify)
  sourceLabel: string; // e.g. book/place/year (for quote, polaroid, editorial, letter)
  customTimeLabel: string; // Optional custom timestamp/place override
  showTimestamp: boolean;
  showEdition: boolean;
  showAvatar: boolean;
  showPhoneOverlay: boolean;
  showEngagement: boolean; // OFF by default; optional toggle for social-post style
  engagement: EngagementCounts;
  pinned: boolean;
  bookmarked: boolean;
  liked: boolean;
  createdAt: string; // ISO string
}

export interface StyleOption {
  id: PlatformStyleId;
  category: StyleCategoryId;
  label: string;
  tagline: string;
  defaultBackdrop: BackdropId;
  defaultHighlight: HighlightColorId;
  defaultIssueLabel: string;
  defaultAlign: TextAlignId;
  defaultPhotoUrl?: string;
}

export interface FormatOption {
  id: ExportFormatId;
  label: string;
  ratioLabel: string;
  width: number;
  height: number;
}

export interface BackdropOption {
  id: BackdropId;
  label: string;
  cssBg: string;
  gradientStart: string;
  gradientEnd: string;
  swatchHex: string;
  isDark: boolean;
  textColor: string;
  mutedColor: string;
  ruleColor: string;
}

export interface HighlightOption {
  id: HighlightColorId;
  label: string;
  hex: string; // On dark surfaces
  lightBgHex: string; // On alabaster light surfaces
  swatchHex: string;
}

export interface PromptIdea {
  topic: string;
  mood: string;
  style: PlatformStyleId;
  issueLabel: string;
  text: string;
  subtitle: string;
  attachmentUrl?: string;
  sourceLabel?: string;
}

export const DEFAULT_ENGAGEMENT: EngagementCounts = {
  likes: 12400,
  replies: 380,
  reposts: 1920,
  views: 84500,
};

export const PRESET_AVATARS: Array<{ id: string; label: string; url: string }> = [
  {
    id: 'writer',
    label: 'صورة تحريرية دافئة',
    url: '/src/assets/images/avatar_writer_portrait_1798344132119.jpg',
  },
  {
    id: 'mono',
    label: 'أبيض وأسود كلاسيكي',
    url: '/src/assets/images/avatar_alt_minimal_1798344131743.jpg',
  },
];

export const PRESET_ATTACHMENTS: Array<{ id: string; label: string; url: string }> = [
  {
    id: 'night-arch',
    label: 'قوس الليل',
    url: '/src/assets/images/editorial_night_arch_1798345463839.jpg',
  },
  {
    id: 'light-shadow',
    label: 'ضوء وظل',
    url: '/src/assets/images/editorial_light_shadow_1798345464812.jpg',
  },
  {
    id: 'cinema-rain',
    label: 'شارع ممطر',
    url: '/src/assets/images/post_cinema_rain_1798345173953.jpg',
  },
  {
    id: 'evening',
    label: 'شرفة مسائية',
    url: '/src/assets/images/post_evening_city_1798344132531.jpg',
  },
  {
    id: 'coffee',
    label: 'قهوة الصباح',
    url: '/src/assets/images/post_coffee_desk_1798344132610.jpg',
  },
];

export const STYLE_OPTIONS: StyleOption[] = [
  // Group 1: Cinematic & Editorial (6)
  {
    id: 'poster',
    category: 'cinematic',
    label: 'بوستر سينمائي',
    tagline: 'صورة كاملة وحضور هادئ',
    defaultBackdrop: 'obsidian',
    defaultHighlight: 'gold',
    defaultIssueLabel: 'فصل جديد · شتاء ٢٠٢٦',
    defaultAlign: 'center',
    defaultPhotoUrl: PRESET_ATTACHMENTS[0].url,
  },
  {
    id: 'magazine',
    category: 'cinematic',
    label: 'غلاف مجلة',
    tagline: 'تصميم تحريري فاخر',
    defaultBackdrop: 'stone',
    defaultHighlight: 'gold',
    defaultIssueLabel: 'العدد الخاص · ٢٠٢٦',
    defaultAlign: 'right',
    defaultPhotoUrl: PRESET_ATTACHMENTS[1].url,
  },
  {
    id: 'gallery',
    category: 'cinematic',
    label: 'لوحة معرض',
    tagline: 'إطار عاجي وصمت فني',
    defaultBackdrop: 'alabaster',
    defaultHighlight: 'terracotta',
    defaultIssueLabel: 'مختارات العرض الدائم',
    defaultAlign: 'center',
    defaultPhotoUrl: PRESET_ATTACHMENTS[1].url,
  },
  {
    id: 'cinema',
    category: 'cinematic',
    label: 'مشهد عريض',
    tagline: 'إطار فيلم بترجمة نقية',
    defaultBackdrop: 'obsidian',
    defaultHighlight: 'gold',
    defaultIssueLabel: 'المشهد الرابع',
    defaultAlign: 'center',
    defaultPhotoUrl: PRESET_ATTACHMENTS[2].url,
  },
  {
    id: 'monologue',
    category: 'cinematic',
    label: 'بيان ليلي',
    tagline: 'كلمات فقط بدون تشويش',
    defaultBackdrop: 'midnight',
    defaultHighlight: 'gold',
    defaultIssueLabel: 'رسالة موجزة',
    defaultAlign: 'center',
  },
  {
    id: 'spotlight',
    category: 'cinematic',
    label: 'بطاقة تقديمية',
    tagline: 'صورتك مع فكرتك بوضوح',
    defaultBackdrop: 'obsidian',
    defaultHighlight: 'ivory',
    defaultIssueLabel: 'من اليوميات',
    defaultAlign: 'right',
    defaultPhotoUrl: PRESET_ATTACHMENTS[4].url,
  },

  // Group 2: Restored Iconic Formats & New Post Options (6)
  {
    id: 'lockscreen',
    category: 'social',
    label: 'شاشة القفل',
    tagline: 'إشعار أنيق بساعة الهاتف',
    defaultBackdrop: 'midnight',
    defaultHighlight: 'gold',
    defaultIssueLabel: 'رسالة اليوم',
    defaultAlign: 'right',
    defaultPhotoUrl: PRESET_ATTACHMENTS[0].url,
  },
  {
    id: 'editorial',
    category: 'social',
    label: 'منشور موثّق',
    tagline: 'بطاقة حساب شهير أنيقة',
    defaultBackdrop: 'obsidian',
    defaultHighlight: 'azure',
    defaultIssueLabel: 'منشور يومي',
    defaultAlign: 'right',
    defaultPhotoUrl: PRESET_ATTACHMENTS[4].url,
  },
  {
    id: 'podcast',
    category: 'social',
    label: 'مقتطف صوتي',
    tagline: 'موجات صوت وحلقة مميزة',
    defaultBackdrop: 'forest',
    defaultHighlight: 'gold',
    defaultIssueLabel: 'مقتطف صوتي',
    defaultAlign: 'center',
    defaultPhotoUrl: PRESET_ATTACHMENTS[3].url,
  },
  {
    id: 'breaking',
    category: 'social',
    label: 'بيان عاجل',
    tagline: 'شريط خبر تحريري بارز',
    defaultBackdrop: 'obsidian',
    defaultHighlight: 'terracotta',
    defaultIssueLabel: 'تحديث خاص',
    defaultAlign: 'right',
    defaultPhotoUrl: PRESET_ATTACHMENTS[2].url,
  },
  {
    id: 'quote',
    category: 'social',
    label: 'اقتباس أدبي',
    tagline: 'أقواس كلاسيكية وتوقيع',
    defaultBackdrop: 'alabaster',
    defaultHighlight: 'terracotta',
    defaultIssueLabel: 'مقتطف مختار',
    defaultAlign: 'center',
  },
  {
    id: 'polaroid',
    category: 'social',
    label: 'صورة بولارويد',
    tagline: 'طباعة فورية بذكرى مكتوبة',
    defaultBackdrop: 'stone',
    defaultHighlight: 'gold',
    defaultIssueLabel: 'لقطة اليوم',
    defaultAlign: 'center',
    defaultPhotoUrl: PRESET_ATTACHMENTS[4].url,
  },
  // Group 3: Global Iconic Platforms (4 NEW!)
  {
    id: 'twitter',
    category: 'global',
    label: 'منشور إكس / تويتر',
    tagline: 'تغريدة مع إعجابات ومشاركات',
    defaultBackdrop: 'obsidian',
    defaultHighlight: 'azure',
    defaultIssueLabel: 'تغريدة مختارة',
    defaultAlign: 'right',
    defaultPhotoUrl: '',
  },
  {
    id: 'imessage',
    category: 'global',
    label: 'رسالة آيفون',
    tagline: 'فقاعة محادثة iMessage أنيقة',
    defaultBackdrop: 'alabaster',
    defaultHighlight: 'azure',
    defaultIssueLabel: 'تم التسليم',
    defaultAlign: 'right',
  },
  {
    id: 'spotify',
    category: 'global',
    label: 'كلمات سبوتيفاي',
    tagline: 'بطاقة تشغيل موسيقي عالمية',
    defaultBackdrop: 'forest',
    defaultHighlight: 'ivory',
    defaultIssueLabel: 'كلمات اللحظة',
    defaultAlign: 'right',
    defaultPhotoUrl: PRESET_ATTACHMENTS[0].url,
  },
  {
    id: 'letter',
    category: 'global',
    label: 'رسالة صحفية',
    tagline: 'عمود مطبوع وتوقيع كلاسيكي',
    defaultBackdrop: 'alabaster',
    defaultHighlight: 'terracotta',
    defaultIssueLabel: 'مقالة قصيرة',
    defaultAlign: 'right',
  },
];

export const IPHONE_WALLPAPERS: Array<{ id: LockWallpaperId; label: string; url: string }> = [
  {
    id: 'titanium',
    label: 'تيتانيوم آيفون',
    url: '/src/assets/images/iphone_wallpaper_titanium_1798346161006.jpg',
  },
  {
    id: 'dusk',
    label: 'شفق آيفون',
    url: '/src/assets/images/iphone_wallpaper_dusk_1798346161962.jpg',
  },
  {
    id: 'photo',
    label: 'صورتي الحالية',
    url: '',
  },
];

export const FORMAT_OPTIONS: FormatOption[] = [
  { id: 'story', label: 'ستوري / ريلز', ratioLabel: '9:16', width: 1080, height: 1920 },
  { id: 'portrait', label: 'منشور', ratioLabel: '4:5', width: 1080, height: 1350 },
  { id: 'square', label: 'مربّع', ratioLabel: '1:1', width: 1080, height: 1080 },
];

export const BACKDROP_OPTIONS: BackdropOption[] = [
  {
    id: 'obsidian',
    label: 'فحمي سينمائي',
    cssBg: 'linear-gradient(165deg, #17181C 0%, #0A0B0D 100%)',
    gradientStart: '#17181C',
    gradientEnd: '#0A0B0D',
    swatchHex: '#121316',
    isDark: true,
    textColor: '#F5F3EE',
    mutedColor: 'rgba(245, 243, 238, 0.62)',
    ruleColor: 'rgba(245, 243, 238, 0.18)',
  },
  {
    id: 'midnight',
    label: 'ليل أزرق',
    cssBg: 'linear-gradient(165deg, #152544 0%, #080E1C 100%)',
    gradientStart: '#152544',
    gradientEnd: '#080E1C',
    swatchHex: '#12213D',
    isDark: true,
    textColor: '#F2F5FA',
    mutedColor: 'rgba(242, 245, 250, 0.62)',
    ruleColor: 'rgba(242, 245, 250, 0.18)',
  },
  {
    id: 'stone',
    label: 'حجر دافئ',
    cssBg: 'linear-gradient(165deg, #2A2520 0%, #14110E 100%)',
    gradientStart: '#2A2520',
    gradientEnd: '#14110E',
    swatchHex: '#241F1B',
    isDark: true,
    textColor: '#F7F3EC',
    mutedColor: 'rgba(247, 243, 236, 0.65)',
    ruleColor: 'rgba(247, 243, 236, 0.2)',
  },
  {
    id: 'forest',
    label: 'أخضر غابة',
    cssBg: 'linear-gradient(165deg, #172721 0%, #0A120F 100%)',
    gradientStart: '#172721',
    gradientEnd: '#0A120F',
    swatchHex: '#14231D',
    isDark: true,
    textColor: '#F0F4F1',
    mutedColor: 'rgba(240, 244, 241, 0.62)',
    ruleColor: 'rgba(240, 244, 241, 0.18)',
  },
  {
    id: 'alabaster',
    label: 'ورق عاجي',
    cssBg: 'linear-gradient(165deg, #FAF8F3 0%, #EFECE4 100%)',
    gradientStart: '#FAF8F3',
    gradientEnd: '#EFECE4',
    swatchHex: '#F3F0E8',
    isDark: false,
    textColor: '#161618',
    mutedColor: 'rgba(22, 22, 24, 0.56)',
    ruleColor: 'rgba(22, 22, 24, 0.14)',
  },
];

export const HIGHLIGHT_OPTIONS: HighlightOption[] = [
  { id: 'gold', label: 'ذهبي', hex: '#E8C587', lightBgHex: '#926220', swatchHex: '#D8B16D' },
  { id: 'ivory', label: 'عاجي', hex: '#FFFFFF', lightBgHex: '#141518', swatchHex: '#EAE6DD' },
  { id: 'azure', label: 'سماوي', hex: '#93C5FD', lightBgHex: '#1D4ED8', swatchHex: '#3B82F6' },
  { id: 'terracotta', label: 'نحاسي', hex: '#E69C7B', lightBgHex: '#A64D2B', swatchHex: '#C26A45' },
];

export const FONT_FAMILY_OPTIONS: Array<{
  id: FontFamilyId;
  label: string;
  cssFamily: string;
  canvasFamily: string;
}> = [
  {
    id: 'editorial',
    label: 'أدبي',
    cssFamily: '"Amiri", Georgia, serif',
    canvasFamily: '"Amiri", Georgia, serif',
  },
  {
    id: 'modern',
    label: 'حديث',
    cssFamily: '"Readex Pro", "IBM Plex Sans Arabic", sans-serif',
    canvasFamily: '"Readex Pro", "IBM Plex Sans Arabic", sans-serif',
  },
  {
    id: 'sans',
    label: 'صحفي',
    cssFamily: '"IBM Plex Sans Arabic", system-ui, sans-serif',
    canvasFamily: '"IBM Plex Sans Arabic", sans-serif',
  },
];

export const FONT_SCALE_OPTIONS: Array<{ id: FontScaleId; label: string; factor: number }> = [
  { id: 'sm', label: 'صغير', factor: 0.88 },
  { id: 'md', label: 'متوازن', factor: 1 },
  { id: 'lg', label: 'كبير', factor: 1.15 },
];

export const PHOTO_FILTER_OPTIONS: Array<{ id: PhotoFilterId; label: string; css: string }> = [
  { id: 'normal', label: 'أصلي', css: 'none' },
  { id: 'bw', label: 'أبيض وأسود', css: 'grayscale(1) contrast(1.08)' },
  { id: 'warm', label: 'دافئ', css: 'sepia(0.24) saturate(1.12) contrast(1.04)' },
  { id: 'cool', label: 'ليلي', css: 'saturate(0.82) hue-rotate(8deg) contrast(1.08) brightness(0.95)' },
];

export const FRAME_BORDER_OPTIONS: Array<{ id: FrameBorderId; label: string }> = [
  { id: 'none', label: 'بلا إطار' },
  { id: 'thin', label: 'خط رفيع' },
  { id: 'double', label: 'مزدوج' },
];

export const TOPICS = [
  'رؤية وتأمل',
  'تقديم مشروع',
  'قصة شخصية',
  'لحظة سينمائية',
  'فلسفة يومية',
  'مبادئ العمل',
  'مقتطف هادئ',
  'إعلان خاص',
];

export const DAILY_PROMPTS: PromptIdea[] = [
  {
    topic: 'رؤية وتأمل',
    mood: 'هادئ',
    style: 'poster',
    issueLabel: 'فصل جديد · شتاء ٢٠٢٦',
    text: 'الأشياء التي تدوم لا تُصنع تحت *الضجيج*، بل في ساعات *الهدوء الطويلة*.',
    subtitle: 'ملاحظة عن الصبر والإتقان وبناء أثر حقيقي.',
    attachmentUrl: PRESET_ATTACHMENTS[0].url,
  },
  {
    topic: 'مبادئ العمل',
    mood: 'تحريري',
    style: 'magazine',
    issueLabel: 'العدد الخاص · ٢٠٢٦',
    text: 'البساطة ليست نقصاً في التفاصيل، بل *شجاعة* في حذف كل ما لا يستحق البقاء.',
    subtitle: 'في التصميم، كما في الحياة اليومية.',
    attachmentUrl: PRESET_ATTACHMENTS[1].url,
  },
  {
    topic: 'لحظة سينمائية',
    mood: 'شاعري',
    style: 'cinema',
    issueLabel: 'المشهد الرابع',
    text: 'أجمل الأبواب هي التي لا تفتحها *الصدفة*، بل يفتحها *حضورك الصادق*.',
    subtitle: 'لقطة ليلية بعد المطر.',
    attachmentUrl: PRESET_ATTACHMENTS[2].url,
  },
  {
    topic: 'فلسفة يومية',
    mood: 'متأمل',
    style: 'gallery',
    issueLabel: 'مختارات العرض',
    text: 'كل ما نراه اليوم *عادياً*، سيكون يوماً ما أكثر اللحظات التي *نشتاق إليها*.',
    subtitle: 'توقّف لثانية واحتفظ بالصورة.',
    attachmentUrl: PRESET_ATTACHMENTS[1].url,
  },
  {
    topic: 'قصة شخصية',
    mood: 'عميق',
    style: 'lockscreen',
    issueLabel: 'تذكير هادئ',
    text: 'لا تُقِس يومك بكمّية ما *أنجزته*، بل بمدى *هدوئك* وأنت تعيشه.',
    subtitle: 'تذكير وصلني في وقت متأخر من الليل.',
    attachmentUrl: PRESET_ATTACHMENTS[0].url,
  },
  {
    topic: 'تقديم مشروع',
    mood: 'واثق',
    style: 'editorial',
    issueLabel: 'فكرة اليوم',
    text: 'نعمل على فكرة مختلفة، وهدفنا بسيط: أن نصنع عملاً *يستحق وقتك* لا مجرّد لفت انتباهك.',
    subtitle: 'التفاصيل الأولى تُنشر قريباً عبر هذه الصفحة.',
    attachmentUrl: PRESET_ATTACHMENTS[4].url,
  },
  {
    topic: 'رؤية وتأمل',
    mood: 'عميق',
    style: 'podcast',
    issueLabel: 'مقتطف صوتي',
    text: 'أحياناً لا تحتاج إلى *خطة جديدة*، بل إلى ساعة واحدة من *الصمت الحقيقي*.',
    subtitle: 'من جلسة حديث عن التركيز والوضوح.',
    attachmentUrl: PRESET_ATTACHMENTS[3].url,
  },
  {
    topic: 'إعلان خاص',
    mood: 'راقٍ',
    style: 'breaking',
    issueLabel: 'بيان خاص',
    text: 'بعض المشاريع لا تحتاج إلى *ضجة إعلانية*، يكفي أن تصل إلى *الأشخاص الصح*.',
    subtitle: 'ترقّبوا الكشف الكامل هذا الأسبوع.',
    attachmentUrl: PRESET_ATTACHMENTS[2].url,
  },
  {
    topic: 'مقتطف هادئ',
    mood: 'أدبي',
    style: 'quote',
    issueLabel: 'اقتباس مختار',
    text: 'الجودة الحقيقية تشعر بها فوراً، حتى قبل أن تعرف *كيف* صُنعت.',
    subtitle: 'ذوقٌ يُرى في التفاصيل الصغيرة.',
    sourceLabel: 'مفكّرة المساء · ٢٠٢٦',
  },
  {
    topic: 'قصة شخصية',
    mood: 'حميمي',
    style: 'polaroid',
    issueLabel: 'لقطة اليوم',
    text: 'قهوة هادئة، دفتر مفتوح، و*فكرة واحدة* تكفي لتغيير مسار الأسبوع.',
    subtitle: 'بدايات بسيطة تصنع فرقاً كبيراً.',
    attachmentUrl: PRESET_ATTACHMENTS[4].url,
    sourceLabel: 'عمّان · صباح السبت',
  },
  {
    topic: 'مبادئ العمل',
    mood: 'واضح',
    style: 'twitter',
    issueLabel: 'تغريدة مختارة',
    text: 'أكبر خطأ نقع فيه هو الخلط بين *السرعة* و*التقدّم*.\nأحياناً أفضل قرار تتخذه هو أن تتوقف ساعة لتفكّر بوضوح.',
    subtitle: '',
    sourceLabel: 'من يوميات العمل',
  },
  {
    topic: 'قصة شخصية',
    mood: 'صادق',
    style: 'imessage',
    issueLabel: 'تم التسليم',
    text: 'لا تنسَ أن تُراجع كم *تغيّرت* منذ العام الماضي قبل أن تلوم نفسك على ما لم يكتمل بعد.',
    subtitle: 'وصلتني في وقتها تماماً، شكراً.',
  },
  {
    topic: 'لحظة سينمائية',
    mood: 'شاعري',
    style: 'spotify',
    issueLabel: 'كلمات اللحظة',
    text: 'بعض الأيام لا تُقاس بالضوء الذي فيها،\nبل بالهدوء الذي *بقي معك* بعدما انتهت.',
    subtitle: 'موسيقى منتصف الليل',
    attachmentUrl: PRESET_ATTACHMENTS[0].url,
  },
  {
    topic: 'رؤية وتأمل',
    mood: 'أدبي',
    style: 'letter',
    issueLabel: 'مقالة قصيرة',
    text: 'في عالم يتسابق فيه الجميع نحو *الضجيج*، تصبح الكلمة الهادئة والعميقة هي *الامتياز الحقيقي*.',
    subtitle: 'رسالة إلى من يؤمن بأن التفاصيل تصنع الفارق.',
    sourceLabel: 'رسالة الأسبوع · ٢٠٢٦',
  },
];

export const DEFAULT_PROFILE: Profile = {
  name: 'طارق المنصور',
  handle: 'tariq.writes',
  bio: 'أشارك صوراً وأفكاراً هادئة عن الإتقان، الجمال، وبناء ما يستحق البقاء.',
  city: 'عمّان',
  avatarUrl: PRESET_AVATARS[0].url,
  badge: 'gold',
  platformMark: 'سَطْر',
  defaultStyle: 'poster',
};

function daysAgoIso(daysAgo: number, hour = 20, minute = 15): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export const SEED_POSTS: PostItem[] = [
  {
    id: 'post-seed-3',
    editionNumber: 12,
    content: 'الأشياء التي تدوم لا تُصنع تحت *الضجيج*، بل في ساعات *الهدوء الطويلة*.',
    replyContent: 'ملاحظة عن الصبر والإتقان وبناء أثر حقيقي.',
    showReply: true,
    topic: 'رؤية وتأمل',
    mood: 'هادئ',
    attachmentUrl: PRESET_ATTACHMENTS[0].url,
    style: 'poster',
    format: 'story',
    backdrop: 'obsidian',
    highlightColor: 'gold',
    textAlign: 'center',
    fontFamily: 'editorial',
    fontScale: 'md',
    photoFilter: 'normal',
    filmGrain: false,
    frameBorder: 'none',
    cardTilt: 0,
    overlayStrength: 54,
    cinemaTimecode: '01:42:19',
    issueLabel: 'فصل جديد · شتاء ٢٠٢٦',
    lockTime: '22:41',
    lockWallpaper: 'titanium',
    breakingLabel: 'بيان خاص',
    podcastEpisode: 'الحلقة 014',
    sourceLabel: 'مفكّرة المساء · ٢٠٢٦',
    customTimeLabel: '',
    showTimestamp: true,
    showEdition: true,
    showAvatar: true,
    showPhoneOverlay: false,
    showEngagement: false,
    engagement: { ...DEFAULT_ENGAGEMENT },
    pinned: true,
    bookmarked: true,
    liked: true,
    createdAt: daysAgoIso(0, 19, 40),
  },
  {
    id: 'post-seed-2',
    editionNumber: 11,
    content: 'البساطة ليست نقصاً في التفاصيل، بل *شجاعة* في حذف كل ما لا يستحق البقاء.',
    replyContent: 'في التصميم، كما في الحياة اليومية.',
    showReply: true,
    topic: 'مبادئ العمل',
    mood: 'تحريري',
    attachmentUrl: PRESET_ATTACHMENTS[1].url,
    style: 'gallery',
    format: 'portrait',
    backdrop: 'alabaster',
    highlightColor: 'terracotta',
    textAlign: 'center',
    fontFamily: 'editorial',
    fontScale: 'md',
    photoFilter: 'normal',
    filmGrain: false,
    frameBorder: 'none',
    cardTilt: 0,
    overlayStrength: 40,
    cinemaTimecode: '00:54:08',
    issueLabel: 'مختارات العرض',
    lockTime: '22:41',
    lockWallpaper: 'titanium',
    breakingLabel: 'بيان خاص',
    podcastEpisode: 'الحلقة 013',
    sourceLabel: 'عمّان · شتاء ٢٠٢٦',
    customTimeLabel: '',
    showTimestamp: true,
    showEdition: true,
    showAvatar: true,
    showPhoneOverlay: false,
    showEngagement: false,
    engagement: { ...DEFAULT_ENGAGEMENT },
    pinned: false,
    bookmarked: true,
    liked: true,
    createdAt: daysAgoIso(1, 18, 10),
  },
  {
    id: 'post-seed-1',
    editionNumber: 10,
    content: 'أجمل الأبواب هي التي لا تفتحها *الصدفة*، بل يفتحها *حضورك الصادق*.',
    replyContent: 'لقطة ليلية بعد المطر.',
    showReply: true,
    topic: 'لحظة سينمائية',
    mood: 'شاعري',
    attachmentUrl: PRESET_ATTACHMENTS[2].url,
    style: 'cinema',
    format: 'story',
    backdrop: 'obsidian',
    highlightColor: 'gold',
    textAlign: 'center',
    fontFamily: 'editorial',
    fontScale: 'md',
    photoFilter: 'normal',
    filmGrain: true,
    frameBorder: 'none',
    cardTilt: 0,
    overlayStrength: 58,
    cinemaTimecode: '01:18:42',
    issueLabel: 'المشهد الرابع',
    lockTime: '23:12',
    lockWallpaper: 'dusk',
    breakingLabel: 'لحظة سينمائية',
    podcastEpisode: 'الحلقة 012',
    sourceLabel: 'مشهد ليلي · ٣٥مم',
    customTimeLabel: '',
    showTimestamp: true,
    showEdition: true,
    showAvatar: true,
    showPhoneOverlay: false,
    showEngagement: false,
    engagement: { ...DEFAULT_ENGAGEMENT },
    pinned: false,
    bookmarked: false,
    liked: false,
    createdAt: daysAgoIso(2, 22, 5),
  },
];
