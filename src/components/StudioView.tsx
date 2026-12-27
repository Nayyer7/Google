import { useRef, useState } from 'react';
import {
  AlignCenter,
  AlignRight,
  Bell,
  Check,
  Copy,
  Download,
  Film,
  Hash,
  Highlighter,
  ImagePlus,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Scan,
  Send,
  Shuffle,
  Smartphone,
  Type,
  X,
} from 'lucide-react';
import {
  BACKDROP_OPTIONS,
  DAILY_PROMPTS,
  DEFAULT_ENGAGEMENT,
  FONT_FAMILY_OPTIONS,
  FONT_SCALE_OPTIONS,
  FORMAT_OPTIONS,
  FRAME_BORDER_OPTIONS,
  HIGHLIGHT_OPTIONS,
  IPHONE_WALLPAPERS,
  PHOTO_FILTER_OPTIONS,
  PRESET_ATTACHMENTS,
  STYLE_OPTIONS,
  TOPICS,
  type PostItem,
  type Profile,
  type PromptIdea,
} from '../types/satr';
import {
  buildInstagramCaption,
  estimateReadingLabel,
  formatEditionNumber,
  pickNextViralCombo,
} from '../utils/postUtils';
import { readImageAsDataUrl } from '../utils/storage';
import { PlatformCard } from './PlatformCard';

interface StudioViewProps {
  draft: PostItem;
  profile: Profile;
  editingPostId: string | null;
  validationError: string;
  isExporting: boolean;
  isRecordingReel: boolean;
  animateReel: boolean;
  onToggleAnimateReel: () => void;
  onUpdateDraft: (patch: Partial<PostItem>) => void;
  onPublish: () => void;
  onCancelEdit: () => void;
  onExportPng: () => void;
  onExportReel: () => void;
  onCopyText: () => void;
  copied: boolean;
  onNotify: (msg: string) => void;
}

export function StudioView({
  draft,
  profile,
  editingPostId,
  validationError,
  isExporting,
  isRecordingReel,
  animateReel,
  onToggleAnimateReel,
  onUpdateDraft,
  onPublish,
  onCancelEdit,
  onExportPng,
  onExportReel,
  onCopyText,
  copied,
  onNotify,
}: StudioViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [promptIndex, setPromptIndex] = useState(0);
  const [showIdeas, setShowIdeas] = useState(false);
  const [showCaption, setShowCaption] = useState(false);
  const [captionCopied, setCaptionCopied] = useState(false);
  const [showSafeZone, setShowSafeZone] = useState(false);
  const [sceneReplayKey, setSceneReplayKey] = useState(0);

  const eng = draft.engagement ?? DEFAULT_ENGAGEMENT;

  const applyIdea = (idea: PromptIdea) => {
    const targetStyle = STYLE_OPTIONS.find((s) => s.id === idea.style);
    onUpdateDraft({
      content: idea.text,
      replyContent: idea.subtitle,
      topic: idea.topic,
      mood: idea.mood,
      style: idea.style,
      backdrop: targetStyle?.defaultBackdrop ?? draft.backdrop,
      highlightColor: targetStyle?.defaultHighlight ?? draft.highlightColor,
      textAlign: targetStyle?.defaultAlign ?? draft.textAlign,
      issueLabel: idea.issueLabel,
      sourceLabel: idea.sourceLabel ?? draft.sourceLabel,
      attachmentUrl:
        idea.attachmentUrl !== undefined ? idea.attachmentUrl : draft.attachmentUrl,
      showReply: Boolean(idea.subtitle),
    });
    setShowIdeas(false);
    onNotify('تم تحميل الفكرة مع التصميم المناسب لها.');
  };

  const handleUsePrompt = () => {
    const idea = DAILY_PROMPTS[promptIndex % DAILY_PROMPTS.length];
    applyIdea(idea);
    setPromptIndex((prev) => prev + 1);
  };

  const handleShuffleLook = () => {
    const next = pickNextViralCombo(draft.backdrop, draft.highlightColor);
    onUpdateDraft({
      backdrop: next.backdrop,
      highlightColor: next.highlightColor,
      textAlign: next.textAlign,
      cardTilt: next.cardTilt,
    });
  };

  const handleReplayWakeScene = () => {
    if (!animateReel) {
      onToggleAnimateReel();
    }
    setSceneReplayKey((k) => k + 1);
    onNotify('يعمل الآن مشهد استيقاظ الآيفون ووصول الإشعار.');
  };

  const handleWrapSelection = () => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    const value = draft.content;
    if (start === end) {
      const inserted = `${value} *كلمة*`.trim();
      onUpdateDraft({ content: inserted });
      onNotify('أحيط الكلمة المهمة بنجمتين *هكذا* لتلوينها داخل التصميم.');
      return;
    }
    const selected = value.slice(start, end);
    const wrapped =
      selected.startsWith('*') && selected.endsWith('*')
        ? selected.slice(1, -1)
        : `*${selected}*`;
    const next = value.slice(0, start) + wrapped + value.slice(end);
    onUpdateDraft({ content: next });
    window.setTimeout(() => {
      el.focus();
      el.setSelectionRange(start, start + wrapped.length);
    }, 10);
  };

  const handleAttachPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageAsDataUrl(file, 1080);
      onUpdateDraft({
        attachmentUrl: dataUrl,
        ...(draft.style === 'lockscreen' ? { lockWallpaper: 'photo' as const } : {}),
      });
      onNotify('تمت إضافة صورتك بنجاح.');
    } catch {
      onNotify('تعذّر قراءة ملف الصورة.');
    } finally {
      e.target.value = '';
    }
  };

  const handleCopyCaption = async () => {
    const caption = buildInstagramCaption(draft, profile);
    try {
      await navigator.clipboard.writeText(caption);
      setCaptionCopied(true);
      onNotify('تم نسخ الكابشن والهاشتاجات للحافظة.');
      window.setTimeout(() => setCaptionCopied(false), 2000);
    } catch {
      onNotify('تعذّر النسخ التلقائي.');
    }
  };

  const handleUpdateEngagement = (key: keyof typeof DEFAULT_ENGAGEMENT, raw: string) => {
    const cleaned = Number(raw.replace(/[^0-9]/g, ''));
    const safe = Number.isFinite(cleaned) ? Math.max(0, Math.min(99_999_999, cleaned)) : 0;
    onUpdateDraft({
      engagement: { ...eng, [key]: safe },
    });
  };

  const cinematicStyles = STYLE_OPTIONS.filter((s) => s.category === 'cinematic');
  const socialStyles = STYLE_OPTIONS.filter((s) => s.category === 'social');
  const globalStyles = STYLE_OPTIONS.filter((s) => s.category === 'global');

  const usesPhoto =
    draft.style !== 'monologue' &&
    draft.style !== 'quote' &&
    draft.style !== 'imessage' &&
    draft.style !== 'letter';

  const showsEngagementControls =
    draft.style === 'twitter' || (draft.style === 'editorial' && draft.showEngagement);

  const showsTiltControl =
    draft.style === 'lockscreen' ||
    draft.style === 'editorial' ||
    draft.style === 'polaroid' ||
    draft.style === 'twitter';

  const showsScrimControl =
    draft.style === 'poster' ||
    draft.style === 'magazine' ||
    draft.style === 'lockscreen' ||
    draft.style === 'podcast' ||
    draft.style === 'breaking';

  const captionText = buildInstagramCaption(draft, profile);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Right Column (RTL first): Focused Controls */}
        <section className="lg:col-span-7 space-y-6">
          {/* Edit banner */}
          {editingPostId && (
            <div className="flex items-center justify-between bg-[#1D4ED8]/8 border border-[#1D4ED8]/20 text-[#141518] rounded-xl px-4 py-2.5 text-sm">
              <span>تعديل منشور محفوظ (#{formatEditionNumber(draft.editionNumber)})</span>
              <button
                type="button"
                onClick={onCancelEdit}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                إلغاء التعديل
              </button>
            </div>
          )}

          {/* Primary writing canvas */}
          <div className="bg-white rounded-2xl border border-[#E4E2DC] shadow-sm p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="font-display text-lg font-bold text-[#141518]">
                  اكتب سطرك اليوم
                </h1>
                <p className="text-xs text-[#646873]">
                  ضع *كلمة* بين نجمتين لإبرازها بلون التمييز داخل البطاقة
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowIdeas((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5F4F0] hover:bg-[#EAE8E1] text-xs font-medium text-[#141518] transition-colors cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-[#A66A22]" />
                  <span>نماذج جاهزة</span>
                </button>
                <button
                  type="button"
                  onClick={handleUsePrompt}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4E2DC] hover:bg-[#F5F4F0] text-xs font-medium text-[#141518] transition-colors cursor-pointer"
                >
                  <span>فكرة ملهمة</span>
                </button>
              </div>
            </div>

            {showIdeas && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 rounded-xl bg-[#FAF9F6] border border-[#E8E6DF] max-h-60 overflow-y-auto">
                {DAILY_PROMPTS.map((idea, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => applyIdea(idea)}
                    className="text-right p-2.5 rounded-lg bg-white border border-[#E4E2DC] hover:border-[#1D4ED8]/50 hover:shadow-sm transition-all cursor-pointer space-y-1"
                  >
                    <div className="flex items-center justify-between text-[10px] text-[#646873]">
                      <span className="font-medium text-[#1D4ED8]">{idea.issueLabel}</span>
                      <span>{STYLE_OPTIONS.find((s) => s.id === idea.style)?.label}</span>
                    </div>
                    <p className="text-xs text-[#141518] line-clamp-2 leading-relaxed">
                      {idea.text.replace(/\*/g, '')}
                    </p>
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-2">
              <textarea
                ref={textareaRef}
                data-testid="post-content-input"
                value={draft.content}
                onChange={(e) => onUpdateDraft({ content: e.target.value })}
                rows={4}
                placeholder="اكتب فكرة، اقتباس، أو مشهد يستحق التوقّف..."
                className="w-full rounded-xl border border-[#DFDDD6] bg-[#FCFBF8] focus:bg-white focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15 px-4 py-3 text-[15px] leading-relaxed text-[#141518] resize-none transition-colors"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#646873]">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleWrapSelection}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F5F4F0] hover:bg-[#EAE8E1] text-[#141518] font-medium transition-colors cursor-pointer"
                  >
                    <Highlighter className="w-3.5 h-3.5" />
                    <span>إبراز الكلمة المظلّلة</span>
                  </button>
                  <span>{estimateReadingLabel(draft.content, draft.replyContent)}</span>
                </div>
                <span className="tabular-nums">{draft.content.length} / 420</span>
              </div>
              {validationError && (
                <p role="alert" className="text-xs font-medium text-rose-600">
                  {validationError}
                </p>
              )}
            </div>

            {/* Optional subtitle / reply line */}
            <div className="pt-2 border-t border-[#EEEDE8] space-y-2">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#141518] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.showReply}
                  onChange={(e) => onUpdateDraft({ showReply: e.target.checked })}
                  className="rounded border-[#C8C5BC] text-[#1D4ED8] focus:ring-[#1D4ED8]"
                />
                <span>
                  {draft.style === 'imessage'
                    ? 'إضافة فقاعة رد في المحادثة'
                    : 'إضافة سطر توضيحي هادئ أسفل الفكرة'}
                </span>
              </label>
              {draft.showReply && (
                <input
                  type="text"
                  value={draft.replyContent}
                  onChange={(e) => onUpdateDraft({ replyContent: e.target.value })}
                  placeholder={
                    draft.style === 'imessage'
                      ? 'اكتب رد المحادثة هنا...'
                      : 'ملاحظة قصيرة أو سياق يرافق المنشور...'
                  }
                  className="w-full rounded-xl border border-[#DFDDD6] bg-[#FCFBF8] focus:bg-white focus:border-[#1D4ED8] focus:outline-none px-3.5 py-2 text-sm text-[#141518]"
                />
              )}
            </div>
          </div>

          {/* Template Picker: ALL 16 Styles in 3 Groups */}
          <div className="bg-white rounded-2xl border border-[#E4E2DC] shadow-sm p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[#141518]">
                اختر القالب ({STYLE_OPTIONS.length})
              </h2>
              <button
                type="button"
                onClick={handleShuffleLook}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5F4F0] hover:bg-[#EAE8E1] text-xs font-medium text-[#141518] transition-colors cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>تنسيق عشوائي</span>
              </button>
            </div>

            {[
              { title: 'سينمائي وتحريري (6)', list: cinematicStyles },
              { title: 'منصات وأفكار إضافية (6)', list: socialStyles },
              { title: 'أنماط عالمية (4)', list: globalStyles },
            ].map((group) => (
              <div key={group.title} className="space-y-2.5">
                <p className="text-[11px] font-semibold text-[#646873]">{group.title}</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {group.list.map((opt) => {
                    const active = draft.style === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          onUpdateDraft({
                            style: opt.id,
                            backdrop: opt.defaultBackdrop,
                            highlightColor: opt.defaultHighlight,
                            textAlign: opt.defaultAlign,
                            issueLabel: opt.defaultIssueLabel,
                            ...(opt.id === 'lockscreen'
                              ? { lockWallpaper: draft.lockWallpaper || 'titanium' }
                              : {}),
                            ...(opt.defaultPhotoUrl !== undefined
                              ? { attachmentUrl: opt.defaultPhotoUrl }
                              : {}),
                          });
                        }}
                        className={`text-right p-2.5 rounded-xl border transition-all cursor-pointer ${
                          active
                            ? 'bg-[#141518] text-white border-[#141518] shadow-sm'
                            : 'bg-[#FAF9F6] text-[#141518] border-[#E4E2DC] hover:border-[#141518]/35'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="block text-xs font-display font-semibold truncate">
                            {opt.label}
                          </span>
                          {opt.id === 'lockscreen' && (
                            <Bell
                              className={`w-3 h-3 shrink-0 ${
                                active ? 'text-[#E8C587]' : 'text-[#646873]'
                              }`}
                            />
                          )}
                        </div>
                        <span
                          className={`block text-[10px] mt-0.5 truncate ${
                            active ? 'text-white/70' : 'text-[#646873]'
                          }`}
                        >
                          {opt.tagline}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Style-specific & Photo/Typography Controls */}
          <div className="bg-white rounded-2xl border border-[#E4E2DC] shadow-sm p-5 sm:p-6 space-y-5">
            {/* iPhone Lockscreen Wallpaper + Clock + Wake-Up Scene Hint */}
            {draft.style === 'lockscreen' && (
              <div className="space-y-3 pb-4 border-b border-[#EEEDE8]">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-[#141518]">
                    خلفية شاشة الآيفون
                  </label>
                  <button
                    type="button"
                    onClick={handleReplayWakeScene}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1D4ED8]/10 hover:bg-[#1D4ED8]/18 text-[#1D4ED8] text-[11px] font-semibold transition-colors cursor-pointer"
                  >
                    <Bell className="w-3 h-3" />
                    <span>تشغيل مشهد الإشعار</span>
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {IPHONE_WALLPAPERS.map((wp) => {
                    const active = (draft.lockWallpaper || 'titanium') === wp.id;
                    return (
                      <button
                        key={wp.id}
                        type="button"
                        onClick={() => onUpdateDraft({ lockWallpaper: wp.id })}
                        className={`text-center px-2.5 py-2 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                          active
                            ? 'bg-[#141518] text-white border-[#141518]'
                            : 'bg-[#FAF9F6] text-[#141518] border-[#E4E2DC] hover:border-[#141518]/30'
                        }`}
                      >
                        {wp.label}
                      </button>
                    );
                  })}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-[#646873] mb-1">
                      ساعة شاشة الآيفون
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={draft.lockTime}
                      onChange={(e) => onUpdateDraft({ lockTime: e.target.value })}
                      placeholder="22:41"
                      className="w-full rounded-xl border border-[#DFDDD6] bg-[#FCFBF8] px-3 py-1.5 text-sm font-mono-code text-center text-[#141518]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#646873] mb-1">
                      عنوان جانبي أسفل الشاشة
                    </label>
                    <input
                      type="text"
                      value={draft.issueLabel}
                      onChange={(e) => onUpdateDraft({ issueLabel: e.target.value })}
                      placeholder="رسالة اليوم"
                      className="w-full rounded-xl border border-[#DFDDD6] bg-[#FCFBF8] px-3 py-1.5 text-sm text-[#141518]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Live Editable Engagement Numbers (Twitter / Editorial) */}
            {draft.style === 'editorial' && (
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#141518] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.showEngagement}
                  onChange={(e) => onUpdateDraft({ showEngagement: e.target.checked })}
                  className="rounded border-[#C8C5BC] text-[#1D4ED8]"
                />
                <span>إظهار شريط الإعجابات والمشاركات</span>
              </label>
            )}

            {showsEngagementControls && (
              <div className="space-y-2.5 pb-4 border-b border-[#EEEDE8]">
                <p className="text-xs font-semibold text-[#141518]">
                  أعداد الإعجابات والمشاركات والمشاهدات
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { id: 'eng-likes', key: 'likes' as const, label: 'إعجابات' },
                    { id: 'eng-reposts', key: 'reposts' as const, label: 'مشاركات' },
                    { id: 'eng-replies', key: 'replies' as const, label: 'ردود' },
                    { id: 'eng-views', key: 'views' as const, label: 'مشاهدات' },
                  ].map((field) => (
                    <div key={field.id}>
                      <label
                        htmlFor={field.id}
                        className="block text-[11px] text-[#646873] mb-1"
                      >
                        {field.label}
                      </label>
                      <input
                        id={field.id}
                        data-testid={field.id}
                        type="number"
                        min={0}
                        dir="ltr"
                        value={eng[field.key]}
                        onChange={(e) => handleUpdateEngagement(field.key, e.target.value)}
                        className="w-full rounded-xl border border-[#DFDDD6] bg-[#FCFBF8] px-2.5 py-1.5 text-sm font-mono-code text-center text-[#141518] tabular-nums"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Format, Backdrop, Highlight */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[#141518]">المقاس</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {FORMAT_OPTIONS.map((f) => {
                    const active = draft.format === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => onUpdateDraft({ format: f.id })}
                        className={`py-2 px-2 rounded-xl border text-center transition-all cursor-pointer ${
                          active
                            ? 'bg-[#141518] text-white border-[#141518]'
                            : 'bg-[#FAF9F6] text-[#141518] border-[#E4E2DC] hover:border-[#141518]/30'
                        }`}
                      >
                        <span className="block text-[11px] font-semibold">{f.label}</span>
                        <span
                          dir="ltr"
                          className={`block text-[10px] font-mono-code ${
                            active ? 'text-white/70' : 'text-[#646873]'
                          }`}
                        >
                          {f.ratioLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[#141518]">لون التمييز</span>
                <div className="flex items-center gap-2 pt-1">
                  {HIGHLIGHT_OPTIONS.map((hl) => {
                    const active = draft.highlightColor === hl.id;
                    return (
                      <button
                        key={hl.id}
                        type="button"
                        onClick={() => onUpdateDraft({ highlightColor: hl.id })}
                        title={hl.label}
                        className={`flex-1 py-2 px-2 rounded-xl border flex flex-col items-center gap-1 transition-all cursor-pointer ${
                          active
                            ? 'border-[#141518] bg-[#F5F4F0]'
                            : 'border-[#E4E2DC] bg-white hover:border-[#141518]/30'
                        }`}
                      >
                        <span
                          style={{ backgroundColor: hl.swatchHex }}
                          className="w-4 h-4 rounded-full ring-1 ring-black/15"
                        />
                        <span className="text-[10px] font-medium text-[#141518]">
                          {hl.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Backdrop palette */}
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-[#141518]">الخلفية والمزاج</span>
              <div className="grid grid-cols-5 gap-2">
                {BACKDROP_OPTIONS.map((bg) => {
                  const active = draft.backdrop === bg.id;
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => onUpdateDraft({ backdrop: bg.id })}
                      className={`p-2 rounded-xl border flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                        active
                          ? 'border-[#141518] bg-[#F5F4F0]'
                          : 'border-[#E4E2DC] bg-white hover:border-[#141518]/30'
                      }`}
                    >
                      <span
                        style={{ backgroundColor: bg.swatchHex }}
                        className="w-6 h-6 rounded-full ring-1 ring-black/15"
                      />
                      <span className="text-[10px] font-medium text-[#141518] truncate w-full text-center">
                        {bg.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Typography & alignment */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#EEEDE8]">
              <div className="space-y-1.5">
                <span className="flex items-center gap-1 text-xs font-semibold text-[#141518]">
                  <Type className="w-3.5 h-3.5" />
                  الخط
                </span>
                <div className="grid grid-cols-3 gap-1">
                  {FONT_FAMILY_OPTIONS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => onUpdateDraft({ fontFamily: f.id })}
                      className={`py-1.5 rounded-lg border text-[11px] font-medium cursor-pointer ${
                        draft.fontFamily === f.id
                          ? 'bg-[#141518] text-white border-[#141518]'
                          : 'bg-[#FAF9F6] text-[#141518] border-[#E4E2DC]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[#141518]">الحجم</span>
                <div className="grid grid-cols-3 gap-1">
                  {FONT_SCALE_OPTIONS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onUpdateDraft({ fontScale: s.id })}
                      className={`py-1.5 rounded-lg border text-[11px] font-medium cursor-pointer ${
                        draft.fontScale === s.id
                          ? 'bg-[#141518] text-white border-[#141518]'
                          : 'bg-[#FAF9F6] text-[#141518] border-[#E4E2DC]'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[#141518]">المحاذاة</span>
                <div className="grid grid-cols-2 gap-1">
                  <button
                    type="button"
                    onClick={() => onUpdateDraft({ textAlign: 'center' })}
                    className={`py-1.5 rounded-lg border inline-flex items-center justify-center gap-1 text-[11px] font-medium cursor-pointer ${
                      draft.textAlign === 'center'
                        ? 'bg-[#141518] text-white border-[#141518]'
                        : 'bg-[#FAF9F6] text-[#141518] border-[#E4E2DC]'
                    }`}
                  >
                    <AlignCenter className="w-3.5 h-3.5" />
                    وسط
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateDraft({ textAlign: 'right' })}
                    className={`py-1.5 rounded-lg border inline-flex items-center justify-center gap-1 text-[11px] font-medium cursor-pointer ${
                      draft.textAlign === 'right'
                        ? 'bg-[#141518] text-white border-[#141518]'
                        : 'bg-[#FAF9F6] text-[#141518] border-[#E4E2DC]'
                    }`}
                  >
                    <AlignRight className="w-3.5 h-3.5" />
                    يمين
                  </button>
                </div>
              </div>
            </div>

            {/* Photo picker & filters */}
            {usesPhoto && (
              <div className="space-y-3 pt-2 border-t border-[#EEEDE8]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#141518]">
                    {draft.style === 'lockscreen'
                      ? 'صورة خلفية مخصّصة'
                      : draft.style === 'twitter'
                      ? 'صورة مرفقة بالتغريدة (اختياري)'
                      : 'صورة الخلفية'}
                  </span>
                  <div className="flex items-center gap-2">
                    {draft.attachmentUrl && draft.style === 'twitter' && (
                      <button
                        type="button"
                        onClick={() => onUpdateDraft({ attachmentUrl: '' })}
                        className="text-[11px] text-rose-600 hover:underline cursor-pointer"
                      >
                        إزالة الصورة
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F5F4F0] hover:bg-[#EAE8E1] text-[11px] font-medium text-[#141518] cursor-pointer"
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                      <span>رفع صورة</span>
                    </button>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAttachPhoto}
                    className="hidden"
                  />
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {PRESET_ATTACHMENTS.map((p) => {
                    const active = draft.attachmentUrl === p.url;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() =>
                          onUpdateDraft({
                            attachmentUrl: p.url,
                            ...(draft.style === 'lockscreen'
                              ? { lockWallpaper: 'photo' as const }
                              : {}),
                          })
                        }
                        title={p.label}
                        className={`relative aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                          active ? 'border-[#1D4ED8]' : 'border-transparent opacity-80 hover:opacity-100'
                        }`}
                      >
                        <img src={p.url} alt={p.label} className="w-full h-full object-cover" />
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  {PHOTO_FILTER_OPTIONS.map((flt) => (
                    <button
                      key={flt.id}
                      type="button"
                      onClick={() => onUpdateDraft({ photoFilter: flt.id })}
                      className={`py-1.5 rounded-lg border text-[11px] font-medium cursor-pointer ${
                        draft.photoFilter === flt.id
                          ? 'bg-[#141518] text-white border-[#141518]'
                          : 'bg-[#FAF9F6] text-[#141518] border-[#E4E2DC]'
                      }`}
                    >
                      {flt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Fine finishing controls */}
            <div className="space-y-3 pt-2 border-t border-[#EEEDE8]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {showsScrimControl && (
                  <label className="space-y-1.5 block">
                    <div className="flex items-center justify-between text-xs text-[#646873]">
                      <span>تعتيم الخلفية</span>
                      <span className="tabular-nums">{draft.overlayStrength}%</span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={85}
                      value={draft.overlayStrength}
                      onChange={(e) =>
                        onUpdateDraft({ overlayStrength: Number(e.target.value) })
                      }
                      className="w-full accent-[#141518]"
                    />
                  </label>
                )}

                {showsTiltControl && (
                  <label className="space-y-1.5 block">
                    <div className="flex items-center justify-between text-xs text-[#646873]">
                      <span>إمالة البطاقة</span>
                      <span className="tabular-nums" dir="ltr">
                        {draft.cardTilt}°
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-3}
                      max={3}
                      step={0.5}
                      value={draft.cardTilt}
                      onChange={(e) => onUpdateDraft({ cardTilt: Number(e.target.value) })}
                      className="w-full accent-[#141518]"
                    />
                  </label>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-4 text-xs text-[#141518]">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.filmGrain}
                      onChange={(e) => onUpdateDraft({ filmGrain: e.target.checked })}
                      className="rounded border-[#C8C5BC]"
                    />
                    <span>حبوب سينمائية</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.showAvatar}
                      onChange={(e) => onUpdateDraft({ showAvatar: e.target.checked })}
                      className="rounded border-[#C8C5BC]"
                    />
                    <span>الصورة الشخصية</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.showEdition}
                      onChange={(e) => onUpdateDraft({ showEdition: e.target.checked })}
                      className="rounded border-[#C8C5BC]"
                    />
                    <span>رقم العدد</span>
                  </label>
                </div>

                <div className="flex items-center gap-1">
                  {FRAME_BORDER_OPTIONS.map((fb) => (
                    <button
                      key={fb.id}
                      type="button"
                      onClick={() => onUpdateDraft({ frameBorder: fb.id })}
                      className={`px-2 py-1 rounded-lg border text-[10.5px] font-medium cursor-pointer ${
                        draft.frameBorder === fb.id
                          ? 'bg-[#141518] text-white border-[#141518]'
                          : 'bg-[#FAF9F6] text-[#141518] border-[#E4E2DC]'
                      }`}
                    >
                      {fb.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Topic & Label row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] text-[#646873] mb-1">
                    الموضوع (للكابشن والهاشتاجات)
                  </label>
                  <select
                    value={draft.topic}
                    onChange={(e) => onUpdateDraft({ topic: e.target.value })}
                    className="w-full rounded-xl border border-[#DFDDD6] bg-[#FCFBF8] px-3 py-1.5 text-sm text-[#141518]"
                  >
                    {TOPICS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-[#646873] mb-1">
                    {draft.style === 'podcast'
                      ? 'اسم الحلقة'
                      : draft.style === 'breaking'
                      ? 'عنوان الشريط العاجل'
                      : 'المصدر أو المكان'}
                  </label>
                  <input
                    type="text"
                    value={
                      draft.style === 'podcast'
                        ? draft.podcastEpisode
                        : draft.style === 'breaking'
                        ? draft.breakingLabel
                        : draft.sourceLabel
                    }
                    onChange={(e) =>
                      onUpdateDraft(
                        draft.style === 'podcast'
                          ? { podcastEpisode: e.target.value }
                          : draft.style === 'breaking'
                          ? { breakingLabel: e.target.value }
                          : { sourceLabel: e.target.value },
                      )
                    }
                    placeholder="اختياري..."
                    className="w-full rounded-xl border border-[#DFDDD6] bg-[#FCFBF8] px-3 py-1.5 text-sm text-[#141518]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Caption & Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onPublish}
              data-testid="publish-post-button"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#141518] hover:bg-[#272A31] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{editingPostId ? 'حفظ التعديلات' : 'حفظ في يومياتي'}</span>
            </button>
            <button
              type="button"
              onClick={onExportPng}
              disabled={isExporting}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#DFDDD6] hover:bg-[#FAF9F6] text-sm font-medium text-[#141518] disabled:opacity-60 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>صورة PNG</span>
            </button>
            <button
              type="button"
              onClick={onExportReel}
              disabled={isRecordingReel}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-medium disabled:opacity-60 cursor-pointer"
            >
              <Film className="w-4 h-4" />
              <span>{isRecordingReel ? 'جارٍ التسجيل...' : 'فيديو ريلز'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowCaption((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-[#DFDDD6] hover:bg-[#FAF9F6] text-xs font-medium text-[#141518] cursor-pointer"
            >
              <Hash className="w-3.5 h-3.5" />
              <span>كابشن</span>
            </button>
            <button
              type="button"
              onClick={onCopyText}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-[#DFDDD6] hover:bg-[#FAF9F6] text-xs font-medium text-[#141518] cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'تم النسخ' : 'نسخ النص'}</span>
            </button>
          </div>

          {showCaption && (
            <div className="bg-white rounded-2xl border border-[#E4E2DC] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#141518]">
                  كابشن جاهز للّصق في إنستغرام
                </span>
                <button
                  type="button"
                  onClick={handleCopyCaption}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141518] text-white text-xs font-medium cursor-pointer"
                >
                  {captionCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{captionCopied ? 'تم النسخ' : 'نسخ الكابشن'}</span>
                </button>
              </div>
              <pre className="whitespace-pre-wrap text-xs leading-relaxed text-[#353841] bg-[#FAF9F6] border border-[#EAE8E1] rounded-xl p-3 font-sans">
                {captionText}
              </pre>
            </div>
          )}
        </section>

        {/* Left Column (RTL second): Live Preview Stage */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
          <div className="max-w-[380px] mx-auto w-full flex flex-wrap items-center justify-center gap-1.5">
              <button
                type="button"
                data-testid="toggle-reel-animation"
                onClick={() => {
                  onToggleAnimateReel();
                  setSceneReplayKey((k) => k + 1);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                  animateReel
                    ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                    : 'bg-white text-[#141518] border-[#DFDDD6] hover:bg-[#FAF9F6]'
                }`}
              >
                {animateReel ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{animateReel ? 'إيقاف الحركة' : 'حركة سينمائية'}</span>
              </button>

              {draft.style === 'lockscreen' && (
                <button
                  type="button"
                  data-testid="replay-iphone-scene"
                  onClick={handleReplayWakeScene}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#DFDDD6] bg-white hover:bg-[#FAF9F6] text-xs font-medium text-[#141518] transition-colors cursor-pointer"
                >
                  {animateReel ? (
                    <RotateCcw className="w-3.5 h-3.5 text-[#1D4ED8]" />
                  ) : (
                    <Bell className="w-3.5 h-3.5 text-[#1D4ED8]" />
                  )}
                  <span>{animateReel ? 'إعادة المشهد' : 'مشهد الإشعار'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onUpdateDraft({ showPhoneOverlay: !draft.showPhoneOverlay })}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                  draft.showPhoneOverlay
                    ? 'bg-[#141518] text-white border-[#141518]'
                    : 'bg-white text-[#646873] border-[#DFDDD6] hover:text-[#141518]'
                }`}
                title="معاينة ستوري"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">معاينة ستوري</span>
              </button>

              <button
                type="button"
                onClick={() => setShowSafeZone((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                  showSafeZone
                    ? 'bg-amber-500 text-white border-amber-500'
                    : 'bg-white text-[#646873] border-[#DFDDD6] hover:text-[#141518]'
                }`}
                title="منطقة الأمان"
              >
                <Scan className="w-3.5 h-3.5" />
              </button>
          </div>

          <div className="max-w-[380px] mx-auto w-full">
            <PlatformCard
              key={`${draft.style}-${animateReel ? `play-${sceneReplayKey}` : 'static'}`}
              post={draft}
              profile={profile}
              framed
              animateReel={animateReel}
              showSafeZone={showSafeZone}
            />
          </div>

          {draft.style === 'lockscreen' && animateReel && (
            <p className="text-center text-[11px] font-medium text-[#1D4ED8]">
              مشهد حي: ينطفئ الهاتف ثم يضيء عند وصول الإشعار — جاهز لتصدير فيديو ريلز.
            </p>
          )}
        </aside>
      </div>
    </main>
  );
}
