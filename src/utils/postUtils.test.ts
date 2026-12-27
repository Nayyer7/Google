import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildInitials,
  buildInstagramCaption,
  buildRecentCalendar,
  calculateWritingStreak,
  estimateReadingLabel,
  filterAndSortPosts,
  formatArabicDayDate,
  formatCompactCount,
  formatEditionNumber,
  formatReelTimestamp,
  getNextEditionNumber,
  isTrailingPunctuation,
  parseHighlightSegments,
  pickNextViralCombo,
  sanitizeHandle,
  stripHighlightMarkers,
  validatePostContent,
  validateProfile,
  wrapWordsByWidth,
} from './postUtils';
import type { PostItem } from '../types/satr';

function makePost(overrides: Partial<PostItem> = {}): PostItem {
  return {
    id: overrides.id ?? 'p1',
    editionNumber: overrides.editionNumber ?? 1,
    content: overrides.content ?? 'سطر تجريبي',
    replyContent: overrides.replyContent ?? '',
    showReply: overrides.showReply ?? false,
    topic: overrides.topic ?? 'رؤية وتأمل',
    mood: overrides.mood ?? 'هادئ',
    attachmentUrl: overrides.attachmentUrl ?? '',
    style: overrides.style ?? 'poster',
    format: overrides.format ?? 'portrait',
    backdrop: overrides.backdrop ?? 'obsidian',
    highlightColor: overrides.highlightColor ?? 'gold',
    textAlign: overrides.textAlign ?? 'center',
    fontFamily: overrides.fontFamily ?? 'editorial',
    fontScale: overrides.fontScale ?? 'md',
    photoFilter: overrides.photoFilter ?? 'normal',
    filmGrain: overrides.filmGrain ?? false,
    frameBorder: overrides.frameBorder ?? 'none',
    cardTilt: overrides.cardTilt ?? 0,
    overlayStrength: overrides.overlayStrength ?? 52,
    cinemaTimecode: overrides.cinemaTimecode ?? '01:42:19',
    issueLabel: overrides.issueLabel ?? 'فصل جديد',
    lockTime: overrides.lockTime ?? '22:41',
    lockWallpaper: overrides.lockWallpaper ?? 'titanium',
    breakingLabel: overrides.breakingLabel ?? 'بيان خاص',
    podcastEpisode: overrides.podcastEpisode ?? 'الحلقة 014',
    sourceLabel: overrides.sourceLabel ?? '',
    customTimeLabel: overrides.customTimeLabel ?? '',
    showTimestamp: true,
    showEdition: true,
    showAvatar: true,
    showPhoneOverlay: false,
    showEngagement: false,
    engagement: overrides.engagement ?? { likes: 1200, replies: 40, reposts: 90, views: 5000 },
    pinned: overrides.pinned ?? false,
    bookmarked: overrides.bookmarked ?? false,
    liked: overrides.liked ?? false,
    createdAt: overrides.createdAt ?? '2026-12-26T10:00:00.000Z',
  };
}

test('formatEditionNumber pads edition numbers cleanly', () => {
  assert.equal(formatEditionNumber(1), '001');
  assert.equal(formatEditionNumber(42), '042');
  assert.equal(formatEditionNumber(1234), '1234');
  assert.equal(formatEditionNumber(0), '001');
});

test('formatCompactCount formats thousands and millions', () => {
  assert.equal(formatCompactCount(450), '450');
  assert.equal(formatCompactCount(1480), '1.5K');
  assert.equal(formatCompactCount(2000), '2K');
  assert.equal(formatCompactCount(1500000), '1.5M');
});

test('sanitizeHandle strips @ and spaces and keeps safe characters', () => {
  assert.equal(sanitizeHandle('@Tariq Writes!!'), 'tariq.writes');
  assert.equal(sanitizeHandle('  my_handle-99  '), 'my_handle-99');
});

test('validatePostContent enforces non-empty and length cap', () => {
  assert.equal(validatePostContent('   ').valid, false);
  assert.equal(validatePostContent('فكرة جميلة').valid, true);
  assert.equal(validatePostContent('أ'.repeat(421)).valid, false);
});

test('validateProfile enforces display name and valid handle', () => {
  assert.equal(validateProfile({ name: '', handle: 'user' }).valid, false);
  assert.equal(validateProfile({ name: 'طارق', handle: '@@@' }).valid, false);
  assert.equal(validateProfile({ name: 'طارق', handle: '@tariq.dev' }).valid, true);
});

test('estimateReadingLabel returns natural Arabic word counts', () => {
  assert.equal(estimateReadingLabel(''), '0 كلمات');
  assert.equal(estimateReadingLabel('كلمة'), 'كلمة واحدة');
  assert.equal(estimateReadingLabel('سطر جديد'), 'كلمتان');
  assert.equal(estimateReadingLabel('هذه جملة من خمس كلمات'), '5 كلمات');
  assert.equal(estimateReadingLabel('كلمة '.repeat(12)), '12 كلمة');
});

test('getNextEditionNumber computes next sequential number', () => {
  assert.equal(getNextEditionNumber([]), 1);
  assert.equal(getNextEditionNumber([makePost({ editionNumber: 40 }), makePost({ editionNumber: 42 })]), 43);
});

test('calculateWritingStreak counts consecutive days including yesterday grace', () => {
  const now = new Date(2026, 11, 26, 12, 0, 0);
  const posts = [
    makePost({ id: 'a', createdAt: new Date(2026, 11, 26, 9, 0).toISOString() }),
    makePost({ id: 'b', createdAt: new Date(2026, 11, 25, 9, 0).toISOString() }),
    makePost({ id: 'c', createdAt: new Date(2026, 11, 24, 9, 0).toISOString() }),
    makePost({ id: 'd', createdAt: new Date(2026, 11, 20, 9, 0).toISOString() }),
  ];
  assert.equal(calculateWritingStreak(posts, now), 3);

  const yesterdayOnly = [
    makePost({ id: 'b', createdAt: new Date(2026, 11, 25, 9, 0).toISOString() }),
    makePost({ id: 'c', createdAt: new Date(2026, 11, 24, 9, 0).toISOString() }),
  ];
  assert.equal(calculateWritingStreak(yesterdayOnly, now), 2);
});

test('buildRecentCalendar returns exact day count with accurate activity counts', () => {
  const now = new Date(2026, 11, 26, 12, 0, 0);
  const posts = [
    makePost({ id: 'a', createdAt: new Date(2026, 11, 26, 8, 0).toISOString() }),
    makePost({ id: 'b', createdAt: new Date(2026, 11, 26, 15, 0).toISOString() }),
  ];
  const cells = buildRecentCalendar(posts, 7, now);
  assert.equal(cells.length, 7);
  assert.equal(cells[6].isToday, true);
  assert.equal(cells[6].count, 2);
  assert.equal(cells[5].count, 0);
});

test('filterAndSortPosts honors pinned first, query, style, and bookmarks', () => {
  const posts = [
    makePost({ id: 'old', content: 'صباح الهدوء', style: 'poster', createdAt: '2026-12-20T10:00:00.000Z' }),
    makePost({ id: 'pin', content: 'رسالة مثبتة', style: 'cinema', pinned: true, bookmarked: true, createdAt: '2026-12-21T10:00:00.000Z' }),
    makePost({ id: 'new', content: 'خاطرة المساء', style: 'poster', bookmarked: true, createdAt: '2026-12-25T10:00:00.000Z' }),
  ];
  assert.deepEqual(
    filterAndSortPosts(posts, '', 'all').map((p) => p.id),
    ['pin', 'new', 'old'],
  );
  assert.deepEqual(
    filterAndSortPosts(posts, '', 'poster').map((p) => p.id),
    ['new', 'old'],
  );
  assert.deepEqual(
    filterAndSortPosts(posts, 'المساء', 'all').map((p) => p.id),
    ['new'],
  );
  assert.deepEqual(
    filterAndSortPosts(posts, '', 'all', true).map((p) => p.id),
    ['pin', 'new'],
  );
});

test('wrapWordsByWidth wraps lines respecting max width and blank lines', () => {
  const measure = (line: string) => line.length * 10;
  const wrapped = wrapWordsByWidth('كلمة أولى ثانية\n\nثالثة رابعة', 110, measure);
  assert.deepEqual(wrapped, ['كلمة أولى', 'ثانية', '', 'ثالثة رابعة']);
});

test('buildInitials returns Arabic initials gracefully', () => {
  assert.equal(buildInitials('طارق المنصور'), 'طا');
  assert.equal(buildInitials('سارة'), 'س');
  assert.equal(buildInitials('   '), 'س');
});

test('parseHighlightSegments splits *highlighted* tokens accurately', () => {
  assert.deepEqual(parseHighlightSegments('لا تنتظر *الفرصة المثالية* اليوم'), [
    { text: 'لا تنتظر ', highlighted: false },
    { text: 'الفرصة المثالية', highlighted: true },
    { text: ' اليوم', highlighted: false },
  ]);
  assert.equal(stripHighlightMarkers('كن *أقوى* من *الخوف*'), 'كن أقوى من الخوف');
});

test('formatReelTimestamp formats mm:ss cleanly', () => {
  assert.equal(formatReelTimestamp(0), '00:00');
  assert.equal(formatReelTimestamp(65), '01:05');
  assert.equal(formatReelTimestamp(-4), '00:00');
});

test('formatArabicDayDate formats a valid date and falls back gracefully', () => {
  const formatted = formatArabicDayDate(new Date(2026, 11, 26));
  assert.ok(formatted.includes('·'));
  assert.equal(formatArabicDayDate('invalid-date'), 'اليوم');
});

test('isTrailingPunctuation detects Arabic and Latin trailing punctuation', () => {
  assert.equal(isTrailingPunctuation('.'), true);
  assert.equal(isTrailingPunctuation('،'), true);
  assert.equal(isTrailingPunctuation('؟'), true);
  assert.equal(isTrailingPunctuation('الانتظار'), false);
});

test('buildInstagramCaption strips markers, includes handle and hashtags', () => {
  const caption = buildInstagramCaption(
    {
      content: 'لا تنتظر *الإشارة*',
      replyContent: 'ابدأ اليوم',
      showReply: true,
      topic: 'لحظة سينمائية',
      style: 'cinema',
    },
    { handle: '@Tariq.Writes', platformMark: 'سَطْر' },
  );
  assert.ok(caption.includes('لا تنتظر الإشارة'));
  assert.ok(!caption.includes('*'));
  assert.ok(caption.includes('ابدأ اليوم'));
  assert.ok(caption.includes('@tariq.writes'));
  assert.ok(caption.includes('#سينما'));
});

test('pickNextViralCombo always changes backdrop and highlight color', () => {
  const combo = pickNextViralCombo('obsidian', 'gold', 4);
  assert.notEqual(combo.backdrop, 'obsidian');
  assert.notEqual(combo.highlightColor, 'gold');
  assert.ok(combo.textAlign === 'center' || combo.textAlign === 'right');
  assert.ok(combo.cardTilt >= -3 && combo.cardTilt <= 3);
});
