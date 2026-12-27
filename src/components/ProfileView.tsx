import { useEffect, useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import {
  PRESET_AVATARS,
  STYLE_OPTIONS,
  type BadgeStyleId,
  type PostItem,
  type Profile,
} from '../types/satr';
import { sanitizeHandle, validateProfile } from '../utils/postUtils';
import { readImageAsDataUrl } from '../utils/storage';
import { AvatarImg } from './AvatarImg';
import { PlatformCard } from './PlatformCard';
import { VerifiedBadge } from './VerifiedBadge';

interface ProfileViewProps {
  profile: Profile;
  previewPost: PostItem;
  onSaveProfile: (next: Profile) => void;
  onNotify: (msg: string) => void;
}

const BADGE_OPTIONS: Array<{ id: BadgeStyleId; label: string }> = [
  { id: 'cobalt', label: 'توثيق أزرق' },
  { id: 'gold', label: 'توثيق ذهبي' },
  { id: 'ink', label: 'توثيق أسود' },
  { id: 'none', label: 'بلا شارة' },
];

export function ProfileView({
  profile,
  previewPost,
  onSaveProfile,
  onNotify,
}: ProfileViewProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<Profile>(profile);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageAsDataUrl(file, 500);
      setForm((prev) => ({ ...prev, avatarUrl: dataUrl }));
      onNotify('تم تحديث صورتك الشخصية، اضغط حفظ لتأكيد التغييرات.');
    } catch {
      onNotify('تعذّرت قراءة الصورة.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateProfile(form);
    if (!check.valid) {
      setError(check.error);
      return;
    }
    setError('');
    const cleaned: Profile = {
      ...form,
      name: form.name.trim(),
      handle: sanitizeHandle(form.handle),
      city: form.city.trim(),
      bio: form.bio.trim(),
      platformMark: form.platformMark.trim() || 'سَطْر',
    };
    setForm(cleaned);
    onSaveProfile(cleaned);
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <div className="mb-6 pb-5 border-b border-[#E4E2DC]">
        <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#141518]">
          هويتك على المنصة
        </h1>
        <p className="mt-1 text-sm text-[#575A63]">
          اضبط اسمك، صورتك، المعرّف، ونوع التوثيق ليظهر تلقائياً على جميع منشوراتك اليومية.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white rounded-2xl border border-[#E4E2DC] p-6 space-y-6"
        >
          {/* Avatar upload & presets */}
          <div>
            <span className="block font-display font-semibold text-sm text-[#141518] mb-3">
              صورتك الشخصية
            </span>
            <div className="flex flex-wrap items-center gap-4">
              <AvatarImg
                src={form.avatarUrl}
                name={form.name}
                className="w-20 h-20 rounded-full ring-1 ring-black/10 shrink-0"
              />
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#141518] text-white text-xs font-medium hover:bg-[#272A31] transition-colors cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    رفع صورتك
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                    aria-label="رفع الصورة الشخصية"
                  />
                  {PRESET_AVATARS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, avatarUrl: preset.url }))}
                      className={`px-3 py-2 rounded-xl border text-xs transition-colors cursor-pointer ${
                        form.avatarUrl === preset.url
                          ? 'border-[#1D4ED8] bg-[#1D4ED8]/8 text-[#1D4ED8] font-medium'
                          : 'border-[#E4E2DC] text-[#43464E] hover:bg-[#FAF9F7]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-[#646873]">
                  تُحفظ صورتك محلياً في متصفحك فقط وتُدمج مباشرة عند تحميل بطاقات إنستغرام.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#F0EEE8]">
            <div>
              <label htmlFor="profile-name" className="block text-xs font-medium text-[#43464E] mb-1.5">
                الاسم الظاهر
              </label>
              <input
                id="profile-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                className="w-full rounded-xl border border-[#E4E2DC] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#141518] focus:outline-none focus:bg-white focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
            </div>
            <div>
              <label htmlFor="profile-handle" className="block text-xs font-medium text-[#43464E] mb-1.5">
                المعرّف (@handle)
              </label>
              <input
                id="profile-handle"
                type="text"
                dir="ltr"
                value={form.handle}
                onChange={(e) => setForm((prev) => ({ ...prev, handle: e.target.value }))}
                className="w-full rounded-xl border border-[#E4E2DC] bg-[#FAF9F7] px-3.5 py-2.5 text-sm font-mono-code text-[#141518] focus:outline-none focus:bg-white focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15 text-left"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="profile-city" className="block text-xs font-medium text-[#43464E] mb-1.5">
                المدينة (اختياري)
              </label>
              <input
                id="profile-city"
                type="text"
                value={form.city}
                onChange={(e) => setForm((prev) => ({ ...prev, city: e.target.value }))}
                placeholder="مثال: دبي، الرياض، عمّان..."
                className="w-full rounded-xl border border-[#E4E2DC] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#141518] focus:outline-none focus:bg-white focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
            </div>
            <div>
              <label htmlFor="profile-mark" className="block text-xs font-medium text-[#43464E] mb-1.5">
                اسم منصتك على البطاقة
              </label>
              <input
                id="profile-mark"
                type="text"
                value={form.platformMark}
                onChange={(e) => setForm((prev) => ({ ...prev, platformMark: e.target.value }))}
                placeholder="سَطْر"
                className="w-full rounded-xl border border-[#E4E2DC] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#141518] focus:outline-none focus:bg-white focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
            </div>
          </div>

          <div>
            <label htmlFor="profile-bio" className="block text-xs font-medium text-[#43464E] mb-1.5">
              نبذة قصيرة في صفحتك
            </label>
            <textarea
              id="profile-bio"
              rows={2}
              value={form.bio}
              onChange={(e) => setForm((prev) => ({ ...prev, bio: e.target.value }))}
              className="w-full rounded-xl border border-[#E4E2DC] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#141518] leading-relaxed focus:outline-none focus:bg-white focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15 resize-none"
            />
          </div>

          {/* Verified badge picker */}
          <div className="pt-4 border-t border-[#F0EEE8]">
            <span className="block text-xs font-medium text-[#43464E] mb-2.5">
              شارة التوثيق
            </span>
            <div className="flex flex-wrap gap-2">
              {BADGE_OPTIONS.map((opt) => {
                const active = form.badge === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setForm((prev) => ({ ...prev, badge: opt.id }))}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[#141518] bg-[#141518] text-white'
                        : 'border-[#E4E2DC] bg-[#FAF9F7] text-[#3F424A] hover:border-[#CFCBC2]'
                    }`}
                  >
                    {opt.id !== 'none' && <VerifiedBadge style={opt.id} size={14} />}
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="default-style" className="block text-xs font-medium text-[#43464E] mb-1.5">
              القالب الافتراضي للمنشورات الجديدة
            </label>
            <select
              id="default-style"
              value={form.defaultStyle}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  defaultStyle: e.target.value as Profile['defaultStyle'],
                }))
              }
              className="w-full sm:w-80 rounded-xl border border-[#E4E2DC] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#141518] focus:outline-none focus:border-[#1D4ED8]"
            >
              {STYLE_OPTIONS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label} — {s.tagline}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-rose-600">
              {error}
            </p>
          )}

          <div className="pt-2">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              حفظ الهوية
            </button>
          </div>
        </form>

        {/* Live card preview */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="mb-3 text-xs font-medium text-[#141518]">
            هكذا سيظهر اسمك وصورتك
          </div>
          <PlatformCard
            post={{ ...previewPost, style: form.defaultStyle }}
            profile={form}
            compact
          />
        </aside>
      </div>
    </main>
  );
}
