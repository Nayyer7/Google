import {
  BACKDROP_OPTIONS,
  FONT_FAMILY_OPTIONS,
  FONT_SCALE_OPTIONS,
  FORMAT_OPTIONS,
  HIGHLIGHT_OPTIONS,
  PHOTO_FILTER_OPTIONS,
  PRESET_ATTACHMENTS,
  type PostItem,
  type Profile,
} from '../types/satr';
import {
  formatArabicDayDate,
  formatEditionNumber,
  parseHighlightSegments,
} from '../utils/postUtils';
import { AvatarImg } from './AvatarImg';
import { ExtraCardTemplate } from './ExtraCardTemplates';
import { VerifiedBadge } from './VerifiedBadge';

interface PlatformCardProps {
  post: PostItem;
  profile: Profile;
  framed?: boolean;
  compact?: boolean;
  animateReel?: boolean;
  showSafeZone?: boolean;
}

function EditorialAccentText({
  text,
  highlightColor,
  isDark = true,
  className = '',
}: {
  text: string;
  highlightColor: PostItem['highlightColor'];
  isDark?: boolean;
  className?: string;
}) {
  const meta = HIGHLIGHT_OPTIONS.find((h) => h.id === highlightColor) ?? HIGHLIGHT_OPTIONS[0];
  const colorHex = isDark ? meta.hex : meta.lightBgHex;
  const segments = parseHighlightSegments(text);

  return (
    <span className={className}>
      {segments.map((seg, i) =>
        seg.highlighted ? (
          <em
            key={i}
            style={{
              color: colorHex,
              borderBottomColor: `${colorHex}80`,
            }}
            className="not-italic font-bold border-b pb-[1px]"
          >
            {seg.text}
          </em>
        ) : (
          <span key={i}>{seg.text}</span>
        ),
      )}
    </span>
  );
}

function AuthorCredit({
  profile,
  post,
  color,
  muted,
  rule,
  isDark,
  centered = false,
  compact = false,
}: {
  profile: Profile;
  post: PostItem;
  color: string;
  muted: string;
  rule: string;
  isDark: boolean;
  centered?: boolean;
  compact?: boolean;
}) {
  const dateLabel = post.customTimeLabel.trim() || formatArabicDayDate(post.createdAt);
  const badgeStyle =
    profile.badge === 'none'
      ? 'none'
      : isDark && profile.badge === 'ink'
      ? 'gold'
      : profile.badge;

  return (
    <div
      style={{ borderTopColor: rule }}
      className={`pt-3.5 border-t flex items-center gap-3 ${
        centered ? 'justify-center text-center' : 'justify-between text-right'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {post.showAvatar && (
          <AvatarImg
            src={profile.avatarUrl}
            name={profile.name}
            className={`${compact ? 'w-8 h-8' : 'w-9 h-9'} rounded-full shrink-0 ring-1 ${
              isDark ? 'ring-white/30' : 'ring-black/15'
            }`}
          />
        )}
        <div className="min-w-0">
          <div className={`flex items-center gap-1.5 ${centered ? 'justify-center' : ''}`}>
            <span
              style={{ color }}
              className={`font-display font-semibold truncate ${
                compact ? 'text-[12px]' : 'text-[12.5px]'
              }`}
            >
              {profile.name}
            </span>
            {badgeStyle !== 'none' && <VerifiedBadge style={badgeStyle} size={12} />}
          </div>
          <span
            style={{ color: muted }}
            dir="ltr"
            className="block font-mono-code text-[10px] tracking-wide truncate"
          >
            @{profile.handle}
          </span>
        </div>
      </div>

      {!centered && post.showTimestamp && (
        <span style={{ color: muted }} className="text-[10.5px] shrink-0">
          {dateLabel}
        </span>
      )}
    </div>
  );
}

export function PlatformCard({
  post,
  profile,
  framed = false,
  compact = false,
  animateReel = false,
  showSafeZone = false,
}: PlatformCardProps) {
  const formatMeta = FORMAT_OPTIONS.find((f) => f.id === post.format) ?? FORMAT_OPTIONS[0];
  const backdropMeta = BACKDROP_OPTIONS.find((b) => b.id === post.backdrop) ?? BACKDROP_OPTIONS[0];
  const hlMeta = HIGHLIGHT_OPTIONS.find((h) => h.id === post.highlightColor) ?? HIGHLIGHT_OPTIONS[0];
  const fontMeta = FONT_FAMILY_OPTIONS.find((f) => f.id === post.fontFamily) ?? FONT_FAMILY_OPTIONS[0];
  const scaleMeta = FONT_SCALE_OPTIONS.find((s) => s.id === post.fontScale) ?? FONT_SCALE_OPTIONS[1];
  const filterMeta = PHOTO_FILTER_OPTIONS.find((f) => f.id === post.photoFilter) ?? PHOTO_FILTER_OPTIONS[0];

  const effectiveMark = profile.platformMark.trim() || 'سَطْر';
  const editionStr = formatEditionNumber(post.editionNumber);
  const dateLabel = post.customTimeLabel.trim() || formatArabicDayDate(post.createdAt);
  const contentText =
    post.content.trim() || 'الأشياء التي تدوم لا تُصنع تحت *الضجيج*، بل في ساعات *الهدوء الطويلة*.';
  const scrimAlpha = Math.min(0.88, Math.max(0.22, post.overlayStrength / 100));
  const alignClass = post.textAlign === 'center' ? 'text-center' : 'text-right';
  const showStoryBars = framed && post.showPhoneOverlay && post.format === 'story';

  const containerHeight = framed
    ? formatMeta.id === 'story'
      ? 'aspect-[9/16]'
      : formatMeta.id === 'portrait'
      ? 'aspect-[4/5]'
      : 'aspect-square'
    : 'aspect-[4/5]';

  const storyHeader = showStoryBars && (
    <div
      className="relative z-30 space-y-2 mb-3 px-2.5 py-2 rounded-xl bg-black/35 backdrop-blur-sm"
      dir="rtl"
    >
      <div className="grid grid-cols-3 gap-1">
        <span className="h-[2px] rounded-full bg-white/95" />
        <span className="h-[2px] rounded-full bg-white/35 overflow-hidden">
          {animateReel && <span className="block h-full bg-white animate-reel-progress" />}
        </span>
        <span className="h-[2px] rounded-full bg-white/30" />
      </div>
      <div className="flex items-center justify-between text-[11px] text-white/95">
        <div className="flex items-center gap-1.5">
          <AvatarImg
            src={profile.avatarUrl}
            name={profile.name}
            className="w-5 h-5 rounded-full ring-1 ring-white/50"
          />
          <span className="font-medium font-mono-code text-[10px]" dir="ltr">
            @{profile.handle}
          </span>
        </div>
        <span className="text-white/75 text-[10px]">معاينة ستوري</span>
      </div>
    </div>
  );

  const safeZoneOverlay = framed && showSafeZone && formatMeta.id === 'story' && (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none z-40 flex flex-col justify-between"
    >
      <div className="h-[13%] border-b border-dashed border-amber-300/70 bg-amber-400/[0.08] flex items-end justify-center pb-1.5">
        <span className="text-[9px] font-mono-code text-amber-100/90">
          شريط إنستغرام العلوي
        </span>
      </div>
      <div className="h-[16%] border-t border-dashed border-amber-300/70 bg-amber-400/[0.08] flex items-start justify-center pt-1.5">
        <span className="text-[9px] font-mono-code text-amber-100/90">
          منطقة التعليق وأزرار الريلز
        </span>
      </div>
    </div>
  );

  const grainOverlay = post.filmGrain ? (
    <div aria-hidden="true" className="absolute inset-0 pointer-events-none z-[15] film-grain-overlay" />
  ) : null;

  const isLightBackdrop =
    !backdropMeta.isDark &&
    (post.style === 'gallery' ||
      post.style === 'monologue' ||
      post.style === 'spotlight' ||
      post.style === 'quote' ||
      post.style === 'editorial' ||
      post.style === 'polaroid' ||
      post.style === 'twitter' ||
      post.style === 'imessage' ||
      post.style === 'letter');
  const frameBorderOverlay =
    post.frameBorder === 'thin' ? (
      <div
        aria-hidden="true"
        className={`absolute inset-3 rounded-[16px] pointer-events-none z-[25] border ${
          isLightBackdrop ? 'border-black/20' : 'border-white/25'
        }`}
      />
    ) : post.frameBorder === 'double' ? (
      <div
        aria-hidden="true"
        className={`absolute inset-2.5 rounded-[18px] pointer-events-none z-[25] border ${
          isLightBackdrop ? 'border-black/25' : 'border-white/30'
        }`}
      >
        <div
          className={`absolute inset-1 rounded-[14px] border ${
            isLightBackdrop ? 'border-black/15' : 'border-white/18'
          }`}
        />
      </div>
    ) : null;

  // Dispatch restored, social, and global iconic styles
  if (
    post.style === 'lockscreen' ||
    post.style === 'editorial' ||
    post.style === 'podcast' ||
    post.style === 'breaking' ||
    post.style === 'quote' ||
    post.style === 'polaroid' ||
    post.style === 'twitter' ||
    post.style === 'imessage' ||
    post.style === 'spotify' ||
    post.style === 'letter'
  ) {
    return (
      <ExtraCardTemplate
        post={post}
        profile={profile}
        formatMeta={formatMeta}
        backdropMeta={backdropMeta}
        hlMeta={hlMeta}
        effectiveMark={effectiveMark}
        contentText={contentText}
        dateLabel={dateLabel}
        scrimAlpha={scrimAlpha}
        photoFilterCss={filterMeta.css}
        fontFamilyCss={fontMeta.cssFamily}
        fontScaleFactor={scaleMeta.factor}
        alignClass={alignClass}
        containerHeight={containerHeight}
        compact={compact}
        framed={framed}
        animateReel={animateReel}
        storyHeader={storyHeader}
        safeZoneOverlay={safeZoneOverlay}
        grainOverlay={grainOverlay}
        frameBorderOverlay={frameBorderOverlay}
        renderAccentText={(text, isDark) => (
          <EditorialAccentText text={text} highlightColor={post.highlightColor} isDark={isDark} />
        )}
      />
    );
  }

  const fontSizeStyle = (base: number) => ({
    fontFamily: fontMeta.cssFamily,
    fontSize: `${Math.round(base * scaleMeta.factor)}px`,
  });

  // 1. CINEMA POSTER (A24 / Criterion full-bleed atmospheric vertical poster)
  if (post.style === 'poster') {
    const bgPhoto = post.attachmentUrl || PRESET_ATTACHMENTS[0].url;
    return (
      <div
        dir="rtl"
        data-testid={framed ? 'live-preview-frame' : undefined}
        className={`relative w-full ${containerHeight} rounded-[24px] overflow-hidden shadow-2xl shadow-black/25 bg-[#0C0D10] flex flex-col justify-between p-6 sm:p-7`}
      >
        <img
          src={bgPhoto}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          style={{ filter: filterMeta.css }}
          className={`absolute inset-0 w-full h-full object-cover ${
            animateReel ? 'animate-ken-burns' : ''
          }`}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background: `linear-gradient(180deg, rgba(10,11,14,${Math.min(
              0.78,
              scrimAlpha * 0.72,
            )}) 0%, rgba(10,11,14,${scrimAlpha * 0.2}) 38%, rgba(10,11,14,${Math.min(
              0.94,
              scrimAlpha + 0.34,
            )}) 100%)`,
          }}
        />
        {grainOverlay}
        {frameBorderOverlay}
        {safeZoneOverlay}

        {/* Minimalist cinema header */}
        <div className="relative z-10">
          {storyHeader}
          <div className="flex items-center justify-between text-[10.5px] text-white/80">
            <span className="font-editorial text-[21px] font-bold tracking-tight text-white drop-shadow">
              {effectiveMark}
            </span>
            <div className="flex items-center gap-2 font-mono-code tabular-nums text-[10px]">
              {post.issueLabel && <span className="font-sans text-[10.5px]">{post.issueLabel}</span>}
              {post.issueLabel && post.showEdition && <span aria-hidden="true">·</span>}
              {post.showEdition && <span dir="ltr">NO. {editionStr}</span>}
            </div>
          </div>
          <div className="mt-2.5 h-[1px] w-full bg-white/18" />
        </div>

        {/* Lower monumental statement + quiet author credit */}
        <div className="relative z-10 space-y-5 mt-auto">
          <div className={`space-y-3 ${alignClass}`}>
            <p
              style={fontSizeStyle(compact ? 23 : formatMeta.id === 'square' ? 24 : 28)}
              className="font-bold text-[#FAF8F3] leading-[1.48] drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)] whitespace-pre-wrap break-words"
            >
              <EditorialAccentText
                text={contentText}
                highlightColor={post.highlightColor}
                isDark
              />
            </p>
            {post.showReply && post.replyContent.trim() && (
              <p className={`text-[12.5px] leading-[1.7] text-white/78 max-w-[300px] ${post.textAlign === 'center' ? 'mx-auto' : ''}`}>
                {post.replyContent}
              </p>
            )}
          </div>

          <AuthorCredit
            profile={profile}
            post={post}
            color="#FAF8F3"
            muted="rgba(250,248,243,0.68)"
            rule="rgba(250,248,243,0.22)"
            isDark
            centered={post.textAlign === 'center'}
            compact={compact}
          />
        </div>
      </div>
    );
  }

  // 2. MAGAZINE COVER (Kinfolk / Monocle print cover)
  if (post.style === 'magazine') {
    const bgPhoto = post.attachmentUrl || PRESET_ATTACHMENTS[1].url;
    return (
      <div
        dir="rtl"
        data-testid={framed ? 'live-preview-frame' : undefined}
        className={`relative w-full ${containerHeight} rounded-[24px] overflow-hidden shadow-2xl shadow-black/25 bg-[#12100E] flex flex-col justify-between p-6 sm:p-7`}
      >
        <img
          src={bgPhoto}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          style={{ filter: filterMeta.css }}
          className={`absolute inset-0 w-full h-full object-cover ${
            animateReel ? 'animate-ken-burns' : ''
          }`}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background: `linear-gradient(180deg, rgba(16,13,10,${Math.min(
              0.82,
              scrimAlpha + 0.14,
            )}) 0%, rgba(16,13,10,${scrimAlpha * 0.3}) 40%, rgba(16,13,10,${Math.min(
              0.95,
              scrimAlpha + 0.36,
            )}) 100%)`,
          }}
        />
        {grainOverlay}
        {frameBorderOverlay}
        {safeZoneOverlay}

        {/* Giant masthead */}
        <div className="relative z-10 text-center">
          {storyHeader}
          <div className="flex items-center justify-between text-[10px] font-mono-code text-white/80 tabular-nums border-b border-white/25 pb-2.5 mb-2">
            <span className="font-sans text-[11px] tracking-wide">
              {post.issueLabel || 'العدد الخاص'}
            </span>
            {post.showEdition && <span dir="ltr">NO. {editionStr}</span>}
          </div>
          <h3
            style={{ letterSpacing: '0.02em' }}
            className={`font-editorial font-bold leading-[1.2] pt-3 text-[#FAF8F3] drop-shadow-lg ${
              compact ? 'text-[52px]' : formatMeta.id === 'square' ? 'text-[50px]' : 'text-[64px]'
            }`}
          >
            {effectiveMark}
          </h3>
        </div>

        {/* Lower cover headline */}
        <div className="relative z-10 space-y-4 mt-auto">
          <div className={`space-y-2.5 ${alignClass}`}>
            <span
              style={{ color: hlMeta.hex }}
              className="block text-[10.5px] font-display font-semibold tracking-wide"
            >
              {post.topic}
            </span>
            <p
              style={fontSizeStyle(compact ? 22 : formatMeta.id === 'square' ? 22 : 25)}
              className="font-bold text-[#FAF8F3] leading-[1.46] drop-shadow whitespace-pre-wrap break-words"
            >
              <EditorialAccentText
                text={contentText}
                highlightColor={post.highlightColor}
                isDark
              />
            </p>
            {post.showReply && post.replyContent.trim() && (
              <p className="text-[12px] text-white/80 leading-[1.65]">{post.replyContent}</p>
            )}
          </div>

          <AuthorCredit
            profile={profile}
            post={post}
            color="#FAF8F3"
            muted="rgba(250,248,243,0.68)"
            rule="rgba(250,248,243,0.24)"
            isDark
            compact={compact}
          />
        </div>
      </div>
    );
  }

  // 3. GALLERY PLAQUE (Museum wall matting + inset framed photograph)
  if (post.style === 'gallery') {
    const bgPhoto = post.attachmentUrl || PRESET_ATTACHMENTS[1].url;
    const isLight = !backdropMeta.isDark;
    return (
      <div
        dir="rtl"
        data-testid={framed ? 'live-preview-frame' : undefined}
        style={{ background: backdropMeta.cssBg }}
        className={`relative w-full ${containerHeight} rounded-[24px] overflow-hidden shadow-2xl shadow-black/20 flex flex-col justify-between p-6 sm:p-7`}
      >
        {grainOverlay}
        {frameBorderOverlay}
        {safeZoneOverlay}
        <div className="relative z-10">
          {storyHeader}
          <div
            style={{ color: backdropMeta.mutedColor }}
            className="flex items-center justify-between text-[10px] font-mono-code tabular-nums mb-3"
          >
            <span className="font-sans text-[11px] font-medium" style={{ color: backdropMeta.textColor }}>
              {effectiveMark}
            </span>
            {post.showEdition && <span dir="ltr">PLATE {editionStr}</span>}
          </div>
        </div>

        {/* Inset gallery photograph */}
        <div
          className={`relative z-10 w-full overflow-hidden rounded-[6px] shadow-md ${
            formatMeta.id === 'story' ? 'h-[48%]' : formatMeta.id === 'square' ? 'h-[44%]' : 'h-[46%]'
          } ${isLight ? 'ring-1 ring-black/8' : 'ring-1 ring-white/15'}`}
        >
          <img
            src={bgPhoto}
            alt="لوحة العرض"
            referrerPolicy="no-referrer"
            style={{ filter: filterMeta.css }}
            className={`w-full h-full object-cover ${animateReel ? 'animate-ken-burns' : ''}`}
          />
        </div>

        {/* Museum caption & signature */}
        <div className={`relative z-10 mt-auto pt-4 space-y-3 ${alignClass}`}>
          <p
            style={{ color: backdropMeta.textColor, ...fontSizeStyle(compact ? 19 : formatMeta.id === 'square' ? 18 : 22) }}
            className="font-bold leading-[1.5] whitespace-pre-wrap break-words"
          >
            <EditorialAccentText
              text={contentText}
              highlightColor={post.highlightColor}
              isDark={backdropMeta.isDark}
            />
          </p>
          {post.showReply && post.replyContent.trim() && (
            <p
              style={{ color: backdropMeta.mutedColor }}
              className="text-[11.5px] leading-[1.6]"
            >
              {post.replyContent}
            </p>
          )}
          <div
            style={{
              borderTopColor: backdropMeta.ruleColor,
              color: backdropMeta.mutedColor,
            }}
            className="pt-2.5 border-t flex items-center justify-between text-[10px] font-mono-code"
          >
            <span className="font-sans font-medium" style={{ color: backdropMeta.textColor }}>
              {profile.name}
            </span>
            <span>{post.issueLabel || dateLabel}</span>
          </div>
        </div>
      </div>
    );
  }

  // 4. CINEMA WIDESCREEN (Anamorphic film still + pure movie subtitles)
  if (post.style === 'cinema') {
    const filmPhoto = post.attachmentUrl || PRESET_ATTACHMENTS[2].url;
    return (
      <div
        dir="rtl"
        data-testid={framed ? 'live-preview-frame' : undefined}
        style={{ background: '#050608' }}
        className={`relative w-full ${containerHeight} rounded-[24px] overflow-hidden shadow-2xl shadow-black/35 flex flex-col justify-between p-5 sm:p-6 text-white`}
      >
        {grainOverlay}
        {frameBorderOverlay}
        {safeZoneOverlay}
        <div className="relative z-10">
          {storyHeader}
          <div
            dir="ltr"
            className="flex items-center justify-between text-[10px] font-mono-code text-white/55 tabular-nums pt-1"
          >
            <span>35MM · 24 FPS</span>
            <span>{post.cinemaTimecode || '01:42:19'}</span>
          </div>
        </div>

        {/* Center widescreen film still */}
        <div className="relative z-10 my-auto space-y-5">
          <div className="relative w-full aspect-[16/10] overflow-hidden rounded-[4px] bg-black ring-1 ring-white/10">
            <img
              src={filmPhoto}
              alt="مشهد سينمائي"
              referrerPolicy="no-referrer"
              style={{ filter: filterMeta.css }}
              className={`w-full h-full object-cover ${animateReel ? 'animate-ken-burns' : ''}`}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25"
            />
          </div>

          <div className={`px-2 space-y-2.5 ${alignClass}`}>
            <p
              style={fontSizeStyle(compact ? 20 : formatMeta.id === 'square' ? 20 : 23)}
              className="font-bold text-[#FAF8F3] leading-[1.52] whitespace-pre-wrap break-words"
            >
              <EditorialAccentText
                text={contentText}
                highlightColor={post.highlightColor}
                isDark
              />
            </p>
            {post.showReply && post.replyContent.trim() && (
              <p className="text-[12px] text-white/62 leading-[1.6]">{post.replyContent}</p>
            )}
          </div>
        </div>

        {/* Quiet archival film footer */}
        <AuthorCredit
          profile={profile}
          post={post}
          color="#F5F3EE"
          muted="rgba(245,243,238,0.56)"
          rule="rgba(245,243,238,0.14)"
          isDark
          compact={compact}
        />
      </div>
    );
  }

  // 5. MONOLOGUE (Pure typography Keynote/editorial statement)
  if (post.style === 'monologue') {
    const accentColor = backdropMeta.isDark ? hlMeta.hex : hlMeta.lightBgHex;
    return (
      <div
        dir="rtl"
        data-testid={framed ? 'live-preview-frame' : undefined}
        style={{ background: backdropMeta.cssBg }}
        className={`relative w-full ${containerHeight} rounded-[24px] overflow-hidden shadow-2xl shadow-black/25 flex flex-col justify-between p-7 sm:p-8`}
      >
        {grainOverlay}
        {frameBorderOverlay}
        {safeZoneOverlay}

        <div className="relative z-10">
          {storyHeader}
          <div
            style={{ color: backdropMeta.mutedColor }}
            className="flex items-center justify-between text-[10.5px] tabular-nums"
          >
            <span className="font-editorial text-[20px] font-bold" style={{ color: backdropMeta.textColor }}>
              {effectiveMark}
            </span>
            <span className="font-mono-code" dir="ltr">
              {post.showEdition ? `NO. ${editionStr}` : post.issueLabel}
            </span>
          </div>
        </div>

        <div className={`relative z-10 my-auto py-4 space-y-5 ${alignClass}`}>
          <div
            style={{ backgroundColor: accentColor }}
            className={`h-[2px] w-10 rounded-full opacity-85 ${
              post.textAlign === 'center' ? 'mx-auto' : ''
            }`}
          />
          <p
            style={{ color: backdropMeta.textColor, ...fontSizeStyle(compact ? 23 : formatMeta.id === 'square' ? 24 : 29) }}
            className="font-bold leading-[1.58] whitespace-pre-wrap break-words"
          >
            <EditorialAccentText
              text={contentText}
              highlightColor={post.highlightColor}
              isDark={backdropMeta.isDark}
            />
          </p>
          {post.showReply && post.replyContent.trim() && (
            <p
              style={{ color: backdropMeta.mutedColor }}
              className={`text-[12.5px] leading-[1.7] max-w-[290px] ${post.textAlign === 'center' ? 'mx-auto' : ''}`}
            >
              {post.replyContent}
            </p>
          )}
        </div>

        <div className="relative z-10">
          <AuthorCredit
            profile={profile}
            post={post}
            color={backdropMeta.textColor}
            muted={backdropMeta.mutedColor}
            rule={backdropMeta.ruleColor}
            isDark={backdropMeta.isDark}
            centered={post.textAlign === 'center'}
            compact={compact}
          />
        </div>
      </div>
    );
  }

  // 6. SPOTLIGHT (Presentational portrait + crisp statement split)
  const heroPhoto = post.attachmentUrl || profile.avatarUrl || PRESET_ATTACHMENTS[4].url;
  return (
    <div
      dir="rtl"
      data-testid={framed ? 'live-preview-frame' : undefined}
      style={{ background: backdropMeta.cssBg }}
      className={`relative w-full ${containerHeight} rounded-[24px] overflow-hidden shadow-2xl shadow-black/25 flex flex-col`}
    >
      {grainOverlay}
      {frameBorderOverlay}
      {safeZoneOverlay}

      <div className="relative h-[46%] w-full overflow-hidden shrink-0">
        <img
          src={heroPhoto}
          alt="صورة تقديمية"
          referrerPolicy="no-referrer"
          style={{ filter: filterMeta.css }}
          className={`w-full h-full object-cover ${animateReel ? 'animate-ken-burns' : ''}`}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/20"
        />
        <div className="absolute top-0 inset-x-0 p-4">
          {storyHeader}
          {!showStoryBars && (
            <div className="flex items-center justify-between text-[10.5px] text-white/90">
              <span className="font-editorial text-[19px] font-bold drop-shadow">
                {effectiveMark}
              </span>
              {post.showEdition && (
                <span dir="ltr" className="font-mono-code tabular-nums drop-shadow">
                  NO. {editionStr}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-between p-6">
        <div className={`space-y-2.5 ${alignClass}`}>
          {post.issueLabel && (
            <span
              style={{ color: backdropMeta.isDark ? hlMeta.hex : hlMeta.lightBgHex }}
              className="block text-[10.5px] font-display font-semibold"
            >
              {post.issueLabel}
            </span>
          )}
          <p
            style={{ color: backdropMeta.textColor, ...fontSizeStyle(compact ? 20 : formatMeta.id === 'square' ? 19 : 23) }}
            className="font-bold leading-[1.48] whitespace-pre-wrap break-words"
          >
            <EditorialAccentText
              text={contentText}
              highlightColor={post.highlightColor}
              isDark={backdropMeta.isDark}
            />
          </p>
          {post.showReply && post.replyContent.trim() && (
            <p style={{ color: backdropMeta.mutedColor }} className="text-[12px] leading-[1.65]">
              {post.replyContent}
            </p>
          )}
        </div>

        <AuthorCredit
          profile={profile}
          post={post}
          color={backdropMeta.textColor}
          muted={backdropMeta.mutedColor}
          rule={backdropMeta.ruleColor}
          isDark={backdropMeta.isDark}
          centered={post.textAlign === 'center'}
          compact={compact}
        />
      </div>
    </div>
  );
}
