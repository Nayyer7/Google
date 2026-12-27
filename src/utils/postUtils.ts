import type { PlatformStyleId, PostItem, Profile } from '../types/satr';

export function formatEditionNumber(num: number): string {
  const safe = Math.max(1, Math.floor(num));
  return String(safe).padStart(3, '0');
}

export function formatCompactCount(value: number): string {
  const safe = Math.max(0, Math.round(value));
  if (safe >= 1_000_000) {
    return `${(safe / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (safe >= 1000) {
    return `${(safe / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return String(safe);
}

export function sanitizeHandle(raw: string): string {
  return raw
    .trim()
    .replace(/^@+/, '')
    .replace(/\s+/g, '.')
    .replace(/[^a-zA-Z0-9._-]/g, '')
    .toLowerCase();
}

export function validatePostContent(content: string): { valid: boolean; error: string } {
  const trimmed = content.trim();
  if (!trimmed) {
    return { valid: false, error: 'اكتب سطراً واحداً على الأقل قبل النشر أو التحميل.' };
  }
  if (trimmed.length > 420) {
    return { valid: false, error: 'النص أطول من الحد المثالي للبطاقة (420 حرفاً كحد أقصى).' };
  }
  return { valid: true, error: '' };
}

export function validateProfile(profile: Pick<Profile, 'name' | 'handle'>): {
  valid: boolean;
  error: string;
} {
  if (!profile.name.trim()) {
    return { valid: false, error: 'الرجاء إدخال الاسم الظاهر على البطاقة.' };
  }
  if (!sanitizeHandle(profile.handle)) {
    return { valid: false, error: 'الرجاء إدخال معرّف صحيح بالأحرف الإنجليزية أو الأرقام.' };
  }
  return { valid: true, error: '' };
}

export function estimateReadingLabel(content: string, replyContent = ''): string {
  const totalWords = `${content} ${replyContent}`.trim().split(/\s+/).filter(Boolean).length;
  if (totalWords === 0) return '0 كلمات';
  if (totalWords === 1) return 'كلمة واحدة';
  if (totalWords === 2) return 'كلمتان';
  if (totalWords <= 10) return `${totalWords} كلمات`;
  return `${totalWords} كلمة`;
}

export function getNextEditionNumber(posts: PostItem[]): number {
  if (posts.length === 0) return 1;
  return Math.max(...posts.map((p) => p.editionNumber)) + 1;
}

export function toLocalDateKey(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function calculateWritingStreak(posts: PostItem[], now: Date = new Date()): number {
  if (posts.length === 0) return 0;
  const activeDays = new Set(posts.map((p) => toLocalDateKey(p.createdAt)).filter(Boolean));
  let streak = 0;
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Allow streak to remain alive if the user wrote yesterday and hasn't written yet today
  if (!activeDays.has(toLocalDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (activeDays.has(toLocalDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export interface CalendarDayCell {
  dateKey: string;
  dayNumber: number;
  count: number;
  isToday: boolean;
}

export function buildRecentCalendar(
  posts: PostItem[],
  days = 28,
  now: Date = new Date(),
): CalendarDayCell[] {
  const counts = new Map<string, number>();
  for (const post of posts) {
    const key = toLocalDateKey(post.createdAt);
    if (key) {
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }

  const todayKey = toLocalDateKey(now);
  const cells: CalendarDayCell[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const key = toLocalDateKey(d);
    cells.push({
      dateKey: key,
      dayNumber: d.getDate(),
      count: counts.get(key) ?? 0,
      isToday: key === todayKey,
    });
  }
  return cells;
}

export function filterAndSortPosts(
  posts: PostItem[],
  query: string,
  styleFilter: PlatformStyleId | 'all',
  onlyBookmarked = false,
): PostItem[] {
  const needle = query.trim().toLowerCase();
  return posts
    .filter((post) => {
      if (styleFilter !== 'all' && post.style !== styleFilter) return false;
      if (onlyBookmarked && !post.bookmarked) return false;
      if (!needle) return true;
      return (
        post.content.toLowerCase().includes(needle) ||
        post.replyContent.toLowerCase().includes(needle) ||
        post.topic.toLowerCase().includes(needle)
      );
    })
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
}

export function formatArabicDateLabel(isoString: string): string {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return 'اليوم';
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(d);
  } catch {
    return toLocalDateKey(d);
  }
}

export function formatArabicTimeStamp(isoString: string): string {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return 'الآن';
  try {
    const datePart = new Intl.DateTimeFormat('ar-EG', {
      day: 'numeric',
      month: 'short',
    }).format(d);
    const timePart = new Intl.DateTimeFormat('ar-EG', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
    return `${datePart} · ${timePart}`;
  } catch {
    return toLocalDateKey(d);
  }
}

export function wrapWordsByWidth(
  text: string,
  maxWidth: number,
  measure: (line: string) => number,
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      lines.push('');
      continue;
    }
    const words = trimmed.split(/\s+/);
    let current = words[0];

    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (measure(candidate) <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

export function buildInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'س';
  if (parts.length === 1) return parts[0].slice(0, 1);
  return `${parts[0].slice(0, 1)}${parts[1].slice(0, 1)}`;
}

export interface TextSegment {
  text: string;
  highlighted: boolean;
}

export function parseHighlightSegments(raw: string): TextSegment[] {
  if (!raw) return [];
  const parts = raw.split(/(\*[^*]+\*)/g);
  const segments: TextSegment[] = [];
  for (const part of parts) {
    if (!part) continue;
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      segments.push({ text: part.slice(1, -1), highlighted: true });
    } else {
      segments.push({ text: part, highlighted: false });
    }
  }
  return segments;
}

export function stripHighlightMarkers(raw: string): string {
  return raw.replace(/\*([^*]+)\*/g, '$1');
}

export function formatReelTimestamp(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatArabicDayDate(isoOrDate: string | Date = new Date()): string {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return 'اليوم';
  try {
    const weekday = new Intl.DateTimeFormat('ar-EG', { weekday: 'long' }).format(d);
    const dayMonth = new Intl.DateTimeFormat('ar-EG', {
      day: 'numeric',
      month: 'long',
    }).format(d);
    return `${weekday} · ${dayMonth}`;
  } catch {
    return toLocalDateKey(d);
  }
}

export function isTrailingPunctuation(word: string): boolean {
  return /^[.,،؛:!؟.»"')]+$/.test(word);
}

const TOPIC_HASHTAGS: Record<string, string[]> = {
  'رؤية وتأمل': ['#تأملات', '#هدوء', '#تصوير_فني', '#محتوى_راقي', '#انستغرام', '#سطر'],
  'تقديم مشروع': ['#مشروع_جديد', '#تصميم', '#إبداع', '#هوية_بصرية', '#قصة_مشروع', '#سطر'],
  'قصة شخصية': ['#يوميات', '#قصة', '#إنسان', '#خواطر_هادئة', '#صدق', '#سطر'],
  'لحظة سينمائية': ['#سينما', '#تصوير_سينمائي', '#مشهد', '#ضوء_وظل', '#ريلز', '#سطر'],
  'فلسفة يومية': ['#فلسفة', '#بساطة', '#وعي', '#اقتباسات', '#جمال', '#سطر'],
  'مبادئ العمل': ['#إتقان', '#جودة', '#تركيز', '#تصميم_عربي', '#رؤية', '#سطر'],
  'مقتطف هادئ': ['#صمت', '#أدب', '#تصوير', '#تفاصيل', '#ذوق', '#سطر'],
  'إعلان خاص': ['#قريباً', '#إطلاق', '#إبداع_عربي', '#انستغرام', '#مشروع', '#سطر'],
};

const TOPIC_CTA: Record<string, string> = {
  'رؤية وتأمل': 'لحظة هدوء قبل مواصلة اليوم.',
  'تقديم مشروع': 'القادم يُبنى بعناية.',
  'قصة شخصية': 'كل تفصيلة تصنع الفارق.',
  'لحظة سينمائية': 'المشهد كما هو — بلا زيادة.',
  'فلسفة يومية': 'أبسط من الضجيج، وأقرب للحقيقة.',
  'مبادئ العمل': 'الإتقان يُرى قبل أن يُشرح.',
  'مقتطف هادئ': 'توقّف لثانية وتأمّل.',
  'إعلان خاص': 'التفاصيل الكاملة قريباً.',
};

export function buildInstagramCaption(
  post: Pick<PostItem, 'content' | 'replyContent' | 'showReply' | 'topic' | 'style'>,
  profile: Pick<Profile, 'handle' | 'platformMark'>,
): string {
  const cleanMain = stripHighlightMarkers(post.content).trim();
  const cleanReply = post.showReply ? stripHighlightMarkers(post.replyContent).trim() : '';
  const cta = TOPIC_CTA[post.topic] ?? 'لحظة تستحق التوقف.';
  const tags = TOPIC_HASHTAGS[post.topic] ?? ['#تأملات', '#تصميم', '#سينما', '#محتوى_عربي', '#سطر'];
  const mark = profile.platformMark.trim() || 'سَطْر';
  const handle = sanitizeHandle(profile.handle);

  const lines = [cleanMain];
  if (cleanReply) lines.push(cleanReply);
  lines.push('');
  lines.push(cta);
  if (handle) lines.push(`— ${mark} | @${handle}`);
  lines.push('');
  lines.push(tags.join(' '));
  return lines.join('\n');
}

export function pickNextViralCombo(
  currentBackdrop: PostItem['backdrop'],
  currentHighlight: PostItem['highlightColor'],
  seed?: number,
): {
  backdrop: PostItem['backdrop'];
  highlightColor: PostItem['highlightColor'];
  textAlign: PostItem['textAlign'];
  cardTilt: number;
} {
  const backdrops: PostItem['backdrop'][] = ['obsidian', 'midnight', 'stone', 'forest', 'alabaster'];
  const highlights: PostItem['highlightColor'][] = ['gold', 'ivory', 'azure', 'terracotta'];
  const aligns: PostItem['textAlign'][] = ['center', 'right'];
  const tilts = [-2, 0, 1.5, -1.5, 2];

  const r = seed !== undefined ? Math.abs(seed) : Math.floor(Math.random() * 10000);
  const bgPool = backdrops.filter((b) => b !== currentBackdrop);
  const hlPool = highlights.filter((h) => h !== currentHighlight);

  return {
    backdrop: bgPool[r % bgPool.length],
    highlightColor: hlPool[(r + 1) % hlPool.length],
    textAlign: aligns[(r + 2) % aligns.length],
    cardTilt: tilts[r % tilts.length],
  };
}
