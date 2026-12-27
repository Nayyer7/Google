import { useMemo, useState } from 'react';
import {
  Bookmark,
  Download,
  Pencil,
  Pin,
  Search,
  Trash2,
} from 'lucide-react';
import {
  STYLE_OPTIONS,
  type PlatformStyleId,
  type PostItem,
  type Profile,
} from '../types/satr';
import {
  buildRecentCalendar,
  calculateWritingStreak,
  filterAndSortPosts,
  formatEditionNumber,
  getNextEditionNumber,
} from '../utils/postUtils';
import { AvatarImg } from './AvatarImg';
import { PlatformCard } from './PlatformCard';
import { VerifiedBadge } from './VerifiedBadge';

interface FeedViewProps {
  posts: PostItem[];
  profile: Profile;
  onToggleBookmark: (id: string) => void;
  onTogglePin: (id: string) => void;
  onEditInStudio: (post: PostItem) => void;
  onExportPost: (post: PostItem) => void;
  onDeletePost: (id: string) => void;
  onStartNewPost: () => void;
}

export function FeedView({
  posts,
  profile,
  onToggleBookmark,
  onTogglePin,
  onEditInStudio,
  onExportPost,
  onDeletePost,
  onStartNewPost,
}: FeedViewProps) {
  const [query, setQuery] = useState('');
  const [styleFilter, setStyleFilter] = useState<PlatformStyleId | 'all'>('all');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  const streak = useMemo(() => calculateWritingStreak(posts), [posts]);
  const calendar = useMemo(() => buildRecentCalendar(posts, 28), [posts]);
  const bookmarkedCount = useMemo(() => posts.filter((p) => p.bookmarked).length, [posts]);
  const nextEdition = useMemo(() => getNextEditionNumber(posts), [posts]);

  const filteredPosts = useMemo(
    () => filterAndSortPosts(posts, query, styleFilter, onlyBookmarked),
    [posts, query, styleFilter, onlyBookmarked],
  );

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8">
      {/* Famous-platform personal profile card */}
      <section className="bg-white rounded-2xl border border-[#E4E2DC] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <AvatarImg
              src={profile.avatarUrl}
              name={profile.name}
              className="w-20 h-20 rounded-full shrink-0 ring-1 ring-black/8"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-[#141518] truncate">
                  {profile.name}
                </h1>
                <VerifiedBadge style={profile.badge} size={18} />
              </div>
              <div className="mt-1 flex items-center gap-2 text-xs text-[#646873]">
                <span dir="ltr" className="font-mono-code">
                  @{profile.handle}
                </span>
                {profile.city && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{profile.city}</span>
                  </>
                )}
                {profile.platformMark && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{profile.platformMark}</span>
                  </>
                )}
              </div>
              <p className="mt-2 text-sm text-[#3F424A] leading-relaxed max-w-xl">
                {profile.bio}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onStartNewPost}
            className="px-4 py-2 rounded-xl bg-[#141518] hover:bg-[#272A31] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            سطر جديد
          </button>
        </div>

        {/* Clean 4-stat row (real archive metrics) */}
        <div className="mt-6 pt-6 border-t border-[#F0EEE8] grid grid-cols-2 sm:grid-cols-4 gap-5">
          <div>
            <span className="block text-2xl font-display font-bold text-[#141518] tabular-nums">
              {posts.length}
            </span>
            <span className="text-xs text-[#646873]">منشور محفوظ</span>
          </div>
          <div>
            <span className="block text-2xl font-display font-bold text-[#1D4ED8] tabular-nums">
              {streak}
            </span>
            <span className="text-xs text-[#646873]">
              {streak === 1 ? 'يوم متواصل' : 'أيام متواصلة'}
            </span>
          </div>
          <div>
            <span className="block text-2xl font-display font-bold text-[#141518] tabular-nums">
              {bookmarkedCount}
            </span>
            <span className="text-xs text-[#646873]">في المحفوظات</span>
          </div>
          <div>
            <span className="block text-2xl font-display font-bold text-[#141518] tabular-nums">
              {formatEditionNumber(nextEdition)}
            </span>
            <span className="text-xs text-[#646873]">الإصدار القادم</span>
          </div>
        </div>

        {/* 28-day writing rhythm strip */}
        <div className="mt-6 pt-5 border-t border-[#F0EEE8]">
          <div className="flex items-center justify-between text-xs text-[#646873] mb-3">
            <span className="font-medium text-[#141518]">إيقاع الكتابة آخر ٢٨ يوماً</span>
            <span className="tabular-nums">اليوم</span>
          </div>
          <div
            className="grid grid-cols-14 sm:grid-cols-28 gap-1.5"
            aria-label="خريطة أيام الكتابة خلال آخر ٢٨ يوماً"
          >
            {calendar.map((cell) => {
              const intensity =
                cell.count >= 2
                  ? 'bg-[#1D4ED8] border-[#1D4ED8]'
                  : cell.count === 1
                  ? 'bg-[#1D4ED8]/55 border-[#1D4ED8]/55'
                  : 'bg-[#F0EEE8] border-[#E4E2DC]';
              return (
                <div
                  key={cell.dateKey}
                  title={`${cell.dateKey} — ${cell.count} منشور`}
                  className={`h-5 rounded-[5px] border transition-colors ${intensity} ${
                    cell.isToday ? 'ring-2 ring-offset-1 ring-[#141518]' : ''
                  }`}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* Search & Filter Toolbar */}
      <section aria-label="تصفية وبحث اليوميات" className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#8E929C] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث في سطورك أو تصنيفاتك..."
              aria-label="ابحث في يومياتك"
              className="w-full rounded-xl border border-[#E4E2DC] bg-white pr-10 pl-4 py-2.5 text-sm text-[#141518] placeholder:text-[#8E929C] focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
            />
          </div>

          <button
            type="button"
            aria-pressed={onlyBookmarked}
            onClick={() => setOnlyBookmarked((v) => !v)}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              onlyBookmarked
                ? 'border-[#1D4ED8] bg-[#1D4ED8]/8 text-[#1D4ED8]'
                : 'border-[#E4E2DC] bg-white text-[#43464E] hover:bg-[#FAF9F7]'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${onlyBookmarked ? 'fill-[#1D4ED8]' : ''}`} />
            المحفوظات فقط
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EAE8E1]/75 rounded-xl w-fit">
          <button
            type="button"
            onClick={() => setStyleFilter('all')}
            aria-pressed={styleFilter === 'all'}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              styleFilter === 'all'
                ? 'bg-white text-[#141518] shadow-sm'
                : 'text-[#575A63] hover:text-[#141518]'
            }`}
          >
            الكل
          </button>
          {STYLE_OPTIONS.map((style) => (
            <button
              key={style.id}
              type="button"
              onClick={() => setStyleFilter(style.id)}
              aria-pressed={styleFilter === style.id}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                styleFilter === style.id
                  ? 'bg-white text-[#141518] shadow-sm'
                  : 'text-[#575A63] hover:text-[#141518]'
              }`}
            >
              {style.label}
            </button>
          ))}
        </div>
      </section>

      {/* Feed list */}
      <section aria-label="سجل المنشورات اليومية">
        {filteredPosts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E4E2DC] py-14 px-6 text-center">
            <p className="font-display font-semibold text-base text-[#141518]">
              لا توجد منشورات تطابق اختيارك حالياً
            </p>
            <p className="text-sm text-[#646873] mt-1.5">
              جرّب تغيير كلمة البحث أو ابدأ بكتابة سطر جديد اليوم.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setStyleFilter('all');
                setOnlyBookmarked(false);
              }}
              className="mt-4 px-4 py-2 rounded-xl border border-[#D8D5CD] text-sm font-medium text-[#141518] hover:bg-[#FAF9F7] transition-colors cursor-pointer"
            >
              إظهار كل المنشورات
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {filteredPosts.map((post) => (
            <div key={post.id} className="space-y-2.5 max-w-[440px] w-full mx-auto">
              {post.pinned && (
                <div className="flex items-center gap-1.5 text-xs text-[#646873] px-1">
                  <Pin className="w-3.5 h-3.5 text-[#1D4ED8]" />
                  <span>منشور مثبّت في أعلى صفحتك</span>
                </div>
              )}

              <PlatformCard post={post} profile={profile} compact />

              <div className="flex items-center justify-between gap-1 px-0.5 text-[11px]">
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(post.id)}
                    aria-label={post.bookmarked ? 'إزالة من المحفوظات' : 'حفظ المنشور'}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      post.bookmarked
                        ? 'text-[#1D4ED8] bg-[#1D4ED8]/8'
                        : 'text-[#575A63] hover:bg-black/5'
                    }`}
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 ${post.bookmarked ? 'fill-[#1D4ED8]' : ''}`}
                    />
                    {post.bookmarked ? 'محفوظ' : 'حفظ'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onTogglePin(post.id)}
                    aria-label={post.pinned ? 'إلغاء التثبيت' : 'تثبيت في الأعلى'}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      post.pinned
                        ? 'text-[#141518] bg-black/8 font-medium'
                        : 'text-[#575A63] hover:bg-black/5'
                    }`}
                  >
                    <Pin className="w-3.5 h-3.5" />
                    {post.pinned ? 'مثبّت' : 'تثبيت'}
                  </button>
                </div>

                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    title="تعديل"
                    aria-label="تعديل المنشور"
                    onClick={() => onEditInStudio(post)}
                    className="inline-flex items-center justify-center p-1.5 rounded-lg text-[#43464E] hover:bg-black/5 transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    title="تحميل PNG"
                    aria-label="تحميل المنشور كصورة"
                    onClick={() => onExportPost(post)}
                    className="inline-flex items-center justify-center p-1.5 rounded-lg text-[#1D4ED8] hover:bg-[#1D4ED8]/8 transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    title="حذف"
                    onClick={() => onDeletePost(post.id)}
                    aria-label={`حذف الإصدار ${formatEditionNumber(post.editionNumber)}`}
                    className="inline-flex items-center justify-center p-1.5 rounded-lg text-[#646873] hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          </div>
        )}
      </section>
    </main>
  );
}
