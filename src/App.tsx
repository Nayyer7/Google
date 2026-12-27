import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { FeedView } from './components/FeedView';
import { ProfileView } from './components/ProfileView';
import { StudioView } from './components/StudioView';
import {
  DEFAULT_ENGAGEMENT,
  PRESET_ATTACHMENTS,
  STYLE_OPTIONS,
  type AppTab,
  type PostItem,
  type Profile,
} from './types/satr';
import { downloadPostCardPng, exportReelVideoWebm } from './utils/exportCard';
import {
  getNextEditionNumber,
  stripHighlightMarkers,
  validatePostContent,
} from './utils/postUtils';
import {
  loadDraft,
  loadPosts,
  loadProfile,
  saveDraft,
  savePosts,
  saveProfile,
} from './utils/storage';

function createFreshDraft(posts: PostItem[], profile: Profile): PostItem {
  const nowIso = new Date().toISOString();
  const defaultStyleMeta = STYLE_OPTIONS.find((s) => s.id === profile.defaultStyle) ?? STYLE_OPTIONS[0];
  return {
    id: `draft-${Date.now()}`,
    editionNumber: getNextEditionNumber(posts),
    content: 'الأشياء التي تدوم لا تُصنع تحت *الضجيج*، بل في ساعات *الهدوء الطويلة*.',
    replyContent: 'ملاحظة عن الصبر والإتقان وبناء أثر حقيقي.',
    showReply: true,
    topic: 'رؤية وتأمل',
    mood: 'هادئ',
    attachmentUrl: defaultStyleMeta.defaultPhotoUrl ?? PRESET_ATTACHMENTS[0].url,
    style: defaultStyleMeta.id,
    format: 'story',
    backdrop: defaultStyleMeta.defaultBackdrop,
    highlightColor: defaultStyleMeta.defaultHighlight,
    textAlign: defaultStyleMeta.defaultAlign,
    fontFamily: 'editorial',
    fontScale: 'md',
    photoFilter: 'normal',
    filmGrain: false,
    frameBorder: 'none',
    cardTilt: 0,
    overlayStrength: 54,
    cinemaTimecode: '01:42:19',
    issueLabel: defaultStyleMeta.defaultIssueLabel,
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
    pinned: false,
    bookmarked: false,
    liked: false,
    createdAt: nowIso,
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('studio');
  const [profile, setProfile] = useState<Profile>(() => loadProfile());
  const [posts, setPosts] = useState<PostItem[]>(() => loadPosts());
  const [draft, setDraft] = useState<PostItem>(() => {
    const saved = loadDraft();
    if (saved) return saved;
    const loadedPosts = loadPosts();
    const loadedProfile = loadProfile();
    return createFreshDraft(loadedPosts, loadedProfile);
  });
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [validationError, setValidationError] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [isRecordingReel, setIsRecordingReel] = useState(false);
  const [animateReel, setAnimateReel] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  useEffect(() => {
    savePosts(posts);
  }, [posts]);

  useEffect(() => {
    saveDraft(draft);
  }, [draft]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(''), 3400);
    return () => window.clearTimeout(t);
  }, [toast]);

  const notify = (msg: string) => setToast(msg);

  const handleUpdateDraft = (patch: Partial<PostItem>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    if (validationError && patch.content !== undefined) {
      const check = validatePostContent(patch.content);
      if (check.valid) setValidationError('');
    }
  };

  const handlePublish = () => {
    const check = validatePostContent(draft.content);
    if (!check.valid) {
      setValidationError(check.error);
      return;
    }
    setValidationError('');

    if (editingPostId) {
      setPosts((prev) =>
        prev.map((p) => (p.id === editingPostId ? { ...draft, id: editingPostId } : p)),
      );
      setEditingPostId(null);
      notify('تم حفظ تعديلات المنشور في يومياتك.');
      setActiveTab('feed');
      return;
    }

    const nowIso = new Date().toISOString();
    const newPost: PostItem = {
      ...draft,
      id: `post-${Date.now()}`,
      editionNumber: getNextEditionNumber(posts),
      createdAt: nowIso,
    };

    const nextPosts = [newPost, ...posts];
    setPosts(nextPosts);
    setDraft((prev) => ({
      ...prev,
      editionNumber: getNextEditionNumber(nextPosts),
      id: `draft-${Date.now()}`,
      createdAt: nowIso,
    }));
    notify('تم حفظ سطرك في يومياتك بنجاح.');
    setActiveTab('feed');
  };

  const handleExportPng = async (targetPost: PostItem = draft) => {
    const check = validatePostContent(targetPost.content);
    if (!check.valid) {
      setValidationError(check.error);
      setActiveTab('studio');
      return;
    }
    setIsExporting(true);
    try {
      const filename = await downloadPostCardPng(targetPost, profile);
      notify(`تم تحميل الصورة بدقة إنستغرام (${filename}).`);
    } catch {
      notify('تعذّر تجهيز الصورة للتحميل، حاول مرة أخرى.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportReel = async () => {
    const check = validatePostContent(draft.content);
    if (!check.valid) {
      setValidationError(check.error);
      return;
    }
    setIsRecordingReel(true);
    setAnimateReel(true);
    notify('جارٍ تسجيل فيديو ريلز متحرك (5 ثوانٍ)...');
    try {
      const filename = await exportReelVideoWebm(draft, profile, 5);
      notify(`تم تحميل فيديو ريلز جاهز للنشر (${filename}).`);
    } catch {
      notify('تعذّر تسجيل الفيديو في هذا المتصفح، يمكنك تحميل صورة PNG بدقة عالية.');
    } finally {
      setIsRecordingReel(false);
    }
  };

  const handleCopyText = async () => {
    const cleanMain = stripHighlightMarkers(draft.content.trim());
    const cleanReply = draft.replyContent.trim();
    const text =
      draft.showReply && cleanReply ? `${cleanMain}\n\n— ${cleanReply}` : cleanMain;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      notify('تم نسخ نص المنشور للحافظة.');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      notify('تعذّر النسخ التلقائي.');
    }
  };

  const handleToggleBookmark = (id: string) => {
    setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, bookmarked: !p.bookmarked } : p)));
  };

  const handleTogglePin = (id: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, pinned: !p.pinned } : { ...p, pinned: false })),
    );
  };

  const handleEditInStudio = (post: PostItem) => {
    setDraft({
      ...post,
      lockWallpaper: post.lockWallpaper ?? 'titanium',
    });
    setEditingPostId(post.id);
    setValidationError('');
    setActiveTab('studio');
  };

  const handleDeletePost = (id: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== id));
    if (editingPostId === id) {
      setEditingPostId(null);
    }
    notify('تم حذف المنشور من يومياتك.');
  };

  const handleStartNewPost = () => {
    setEditingPostId(null);
    setDraft({
      ...createFreshDraft(posts, profile),
      content: '',
      replyContent: '',
      showReply: false,
      attachmentUrl: PRESET_ATTACHMENTS[0].url,
    });
    setValidationError('');
    setActiveTab('studio');
  };

  const handleSaveProfile = (next: Profile) => {
    setProfile(next);
    notify('تم تحديث هويتك الشخصية على المنصة.');
  };

  const navItems: Array<{ id: AppTab; label: string }> = [
    { id: 'studio', label: 'الاستوديو' },
    { id: 'feed', label: 'يومياتي' },
    { id: 'profile', label: 'الهوية' },
  ];

  return (
    <div className="min-h-screen bg-[#F5F4F0] text-[#141518] flex flex-col">
      {/* Clean 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#F5F4F0]/90 backdrop-blur-md border-b border-[#E4E2DC]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('studio')}
            className="font-editorial text-[26px] font-bold tracking-tight text-[#141518] whitespace-nowrap shrink-0 cursor-pointer leading-none"
          >
            سَطْر
          </button>

          <nav aria-label="التنقل الرئيسي" className="flex items-center gap-5 sm:gap-8">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-[#141518]' : 'text-[#646873] hover:text-[#141518]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 inset-x-0 h-[2px] bg-[#1D4ED8] rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => handleExportPng(draft)}
            disabled={isExporting}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#141518] hover:bg-[#272A31] text-white text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>تحميل الصورة</span>
          </button>
        </div>
      </header>

      <div className="flex-1">
        {activeTab === 'studio' && (
          <StudioView
            draft={draft}
            profile={profile}
            editingPostId={editingPostId}
            validationError={validationError}
            isExporting={isExporting}
            isRecordingReel={isRecordingReel}
            animateReel={animateReel}
            onToggleAnimateReel={() => setAnimateReel((v) => !v)}
            onUpdateDraft={handleUpdateDraft}
            onPublish={handlePublish}
            onCancelEdit={() => {
              setEditingPostId(null);
              setDraft(createFreshDraft(posts, profile));
            }}
            onExportPng={() => handleExportPng(draft)}
            onExportReel={handleExportReel}
            onCopyText={handleCopyText}
            copied={copied}
            onNotify={notify}
          />
        )}

        {activeTab === 'feed' && (
          <FeedView
            posts={posts}
            profile={profile}
            onToggleBookmark={handleToggleBookmark}
            onTogglePin={handleTogglePin}
            onEditInStudio={handleEditInStudio}
            onExportPost={handleExportPng}
            onDeletePost={handleDeletePost}
            onStartNewPost={handleStartNewPost}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            profile={profile}
            previewPost={draft}
            onSaveProfile={handleSaveProfile}
            onNotify={notify}
          />
        )}
      </div>

      <footer className="border-t border-[#E4E2DC] mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#646873]">
          <span>سَطْر — استوديو العرض السينمائي، محفوظ محلياً على جهازك</span>
          <span className="tabular-nums">تصدير مباشر بدقة PNG أو فيديو ريلز متحرك</span>
        </div>
      </footer>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-[#141518] text-white text-xs sm:text-sm font-medium px-5 py-2.5 rounded-xl shadow-lg whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
