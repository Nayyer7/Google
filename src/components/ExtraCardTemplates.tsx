import {
  Bookmark,
  Camera,
  CheckCheck,
  Flashlight,
  Heart,
  MessageCircle,
  Pause,
  Repeat2,
  Share,
  SkipBack,
  SkipForward,
  Wifi,
} from 'lucide-react';
import {
  IPHONE_WALLPAPERS,
  PRESET_ATTACHMENTS,
  type BackdropOption,
  type FormatOption,
  type HighlightOption,
  type PostItem,
  type Profile,
} from '../types/satr';
import {
  formatCompactCount,
  formatEditionNumber,
  parseHighlightSegments,
} from '../utils/postUtils';
import { AvatarImg } from './AvatarImg';
import { VerifiedBadge } from './VerifiedBadge';

export interface ExtraTemplateProps {
  post: PostItem;
  profile: Profile;
  formatMeta: FormatOption;
  backdropMeta: BackdropOption;
  hlMeta: HighlightOption;
  effectiveMark: string;
  contentText: string;
  dateLabel: string;
  scrimAlpha: number;
  photoFilterCss: string;
  fontFamilyCss: string;
  fontScaleFactor: number;
  alignClass: string;
  containerHeight: string;
  compact: boolean;
  framed: boolean;
  animateReel: boolean;
  storyHeader: React.ReactNode;
  safeZoneOverlay: React.ReactNode;
  grainOverlay: React.ReactNode;
  frameBorderOverlay: React.ReactNode;
  renderAccentText: (text: string, isDark: boolean) => React.ReactNode;
}

function BubbleHighlightText({
  text,
  accentHex = '#FFF3C4',
}: {
  text: string;
  accentHex?: string;
}) {
  const segs = parseHighlightSegments(text);
  return (
    <>
      {segs.map((seg, i) =>
        seg.highlighted ? (
          <em
            key={i}
            style={{ color: accentHex, borderBottomColor: `${accentHex}AA` }}
            className="not-italic font-bold border-b pb-[1px]"
          >
            {seg.text}
          </em>
        ) : (
          <span key={i}>{seg.text}</span>
        ),
      )}
    </>
  );
}

export function ExtraCardTemplate(props: ExtraTemplateProps) {
  const {
    post,
    profile,
    formatMeta,
    backdropMeta,
    hlMeta,
    effectiveMark,
    contentText,
    dateLabel,
    scrimAlpha,
    photoFilterCss,
    fontFamilyCss,
    fontScaleFactor,
    alignClass,
    containerHeight,
    compact,
    framed,
    animateReel,
    storyHeader,
    safeZoneOverlay,
    grainOverlay,
    frameBorderOverlay,
    renderAccentText,
  } = props;

  const editionStr = formatEditionNumber(post.editionNumber);
  const displayTime = post.customTimeLabel.trim() || dateLabel;
  const tiltStyle = { transform: `rotate(${post.cardTilt}deg)` };
  const accentDark = hlMeta.hex;
  const accentLight = hlMeta.lightBgHex;
  const accent = backdropMeta.isDark ? accentDark : accentLight;
  const badgeStyle =
    profile.badge === 'none'
      ? 'none'
      : backdropMeta.isDark && profile.badge === 'ink'
      ? 'gold'
      : profile.badge;

  const basePx = (compact ? 19 : formatMeta.id === 'square' ? 19 : 22) * fontScaleFactor;
  const eng = post.engagement ?? { likes: 12400, replies: 380, reposts: 1920, views: 84500 };

  // 7. iPHONE LOCKSCREEN (with cinematic Screen-Off -> Wake-Up -> Notification Arrival animation!)
  if (post.style === 'lockscreen') {
    const wpChoice = post.lockWallpaper || 'titanium';
    const wpMeta = IPHONE_WALLPAPERS.find((w) => w.id === wpChoice) ?? IPHONE_WALLPAPERS[0];
    const bgPhoto =
      wpChoice === 'photo'
        ? post.attachmentUrl || PRESET_ATTACHMENTS[0].url
        : wpMeta.url || IPHONE_WALLPAPERS[0].url;
    const lockClock = post.lockTime || '22:41';
    const isStory = formatMeta.id === 'story';
    const clockPx = compact ? 52 : isStory ? 68 : 54;

    return (
      <div
        dir="rtl"
        data-testid={framed ? 'live-preview-frame' : undefined}
        style={{ background: '#040507' }}
        className={`relative w-full ${containerHeight} rounded-[36px] overflow-hidden shadow-2xl shadow-black/45 ring-[5px] ring-[#1E1F24] flex flex-col justify-between px-4 sm:px-5 pt-2.5 pb-2.5`}
      >
        {/* Authentic iPhone wallpaper */}
        <img
          src={bgPhoto}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          style={{
            filter: `${photoFilterCss === 'none' ? '' : `${photoFilterCss} `}saturate(1.06)`.trim(),
          }}
          className={`absolute inset-0 w-full h-full object-cover ${
            animateReel ? 'animate-ken-burns' : ''
          }`}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background: `linear-gradient(180deg, rgba(6,8,12,${Math.min(
              0.68,
              scrimAlpha * 0.62,
            )}) 0%, rgba(6,8,12,${scrimAlpha * 0.25}) 45%, rgba(6,8,12,${Math.min(
              0.82,
              scrimAlpha + 0.14,
            )}) 100%)`,
          }}
        />
        {grainOverlay}
        {frameBorderOverlay}
        {safeZoneOverlay}

        {/* OLED Screen-Off Overlay (only animated when animateReel === true!) */}
        {animateReel && (
          <>
            <div
              aria-hidden="true"
              data-testid="iphone-screen-off-layer"
              className="absolute inset-0 z-[18] bg-[#020305] pointer-events-none animate-iphone-screen-off"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 z-[19] pointer-events-none animate-iphone-wake-glow"
              style={{
                background:
                  'radial-gradient(circle at 50% 24%, rgba(255,255,255,0.22) 0%, rgba(147,197,253,0.08) 38%, rgba(0,0,0,0) 70%)',
              }}
            />
          </>
        )}

        {/* Top iOS Status Bar + Dynamic Island */}
        <div className="relative z-20 space-y-2">
          {storyHeader}
          <div
            className={`flex items-center justify-between px-1.5 text-white/95 ${
              animateReel ? 'animate-iphone-clock-wake' : ''
            }`}
            dir="ltr"
          >
            <span className="font-mono-code text-[11px] font-semibold tabular-nums tracking-tight">
              {lockClock}
            </span>

            {/* Dynamic Island */}
            <div
              aria-hidden="true"
              data-testid="iphone-dynamic-island"
              className={`h-[20px] ${
                compact ? 'w-[68px]' : 'w-[86px]'
              } rounded-full bg-black ring-1 ring-white/10 flex items-center justify-end px-2 shadow-md ${
                animateReel ? 'animate-iphone-island' : ''
              }`}
            >
              <span className="w-[7px] h-[7px] rounded-full bg-[#1C2338] ring-1 ring-white/15" />
            </div>

            <div className="flex items-center gap-1.5 text-white/90">
              {/* Cellular bars */}
              <div className="flex items-end gap-[1.5px] h-[9px]">
                <span className="w-[2px] h-[3px] rounded-full bg-white" />
                <span className="w-[2px] h-[5px] rounded-full bg-white" />
                <span className="w-[2px] h-[7px] rounded-full bg-white" />
                <span className="w-[2px] h-[9px] rounded-full bg-white/80" />
              </div>
              <Wifi className="w-3 h-3 stroke-[2.2]" />
              {/* Battery */}
              <div className="flex items-center gap-[1px]">
                <div className="w-[18px] h-[9px] rounded-[2.5px] border border-white/75 p-[1.2px] flex items-center">
                  <div className="h-full w-[82%] rounded-[1px] bg-white" />
                </div>
                <span className="w-[1.5px] h-[4px] rounded-r-full bg-white/75" />
              </div>
            </div>
          </div>

          {/* Giant iOS Clock & Arabic date (stays faintly visible as Always-On during wake!) */}
          <div
            className={`text-center pt-3 sm:pt-5 ${
              animateReel ? 'animate-iphone-clock-wake' : ''
            }`}
          >
            <p className="text-[11.5px] sm:text-[12.5px] font-medium text-white/85 drop-shadow">
              {displayTime}
            </p>
            <div
              dir="ltr"
              style={{
                fontSize: `${clockPx}px`,
                lineHeight: 1.02,
              }}
              className="font-display font-semibold tracking-[-0.04em] text-white/95 tabular-nums drop-shadow-[0_6px_26px_rgba(0,0,0,0.45)]"
            >
              {lockClock}
            </div>
          </div>
        </div>

        {/* Stacked iOS Frosted Glass Notification Card */}
        <div className={`relative z-20 ${isStory ? 'my-auto pt-4' : 'my-2'}`}>
          <div
            style={tiltStyle}
            data-testid="iphone-notification-card"
            className={`relative transition-transform duration-300 ${
              animateReel ? 'animate-iphone-notif-pop' : ''
            }`}
          >
            {/* Subtle stacked card edge underneath */}
            <div
              aria-hidden="true"
              className="absolute -bottom-1.5 inset-x-3 h-4 rounded-b-[20px] bg-white/[0.11] backdrop-blur-md border border-t-0 border-white/15"
            />
            <div className="relative overflow-hidden rounded-[22px] bg-[#161922]/68 backdrop-blur-2xl border border-white/25 p-3.5 sm:p-4 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
              {/* Arrival specular light sheen */}
              {animateReel && (
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 w-1/2 pointer-events-none bg-gradient-to-l from-transparent via-white/30 to-transparent animate-iphone-notif-shimmer"
                />
              )}

              <div className="relative z-10 flex items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  {post.showAvatar && (
                    <AvatarImg
                      src={profile.avatarUrl}
                      name={profile.name}
                      className="w-8 h-8 rounded-[10px] ring-1 ring-white/30 shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="text-[12px] font-display font-semibold text-white truncate">
                        {profile.name}
                      </span>
                      {badgeStyle !== 'none' && (
                        <VerifiedBadge
                          style={profile.badge === 'ink' ? 'gold' : profile.badge}
                          size={12}
                        />
                      )}
                    </div>
                    <span className="block text-[10px] text-white/70 truncate">
                      {effectiveMark}
                    </span>
                  </div>
                </div>
                <span className="text-[10px] text-white/70 shrink-0">الآن</span>
              </div>

              <p
                style={{
                  fontFamily: fontFamilyCss,
                  fontSize: `${Math.round(basePx * 0.86)}px`,
                }}
                className={`relative z-10 text-white font-semibold leading-[1.58] whitespace-pre-wrap break-words ${alignClass}`}
              >
                {renderAccentText(contentText, true)}
              </p>

              {post.showReply && post.replyContent.trim() && (
                <p
                  className={`relative z-10 mt-2 text-[11.5px] text-white/78 leading-[1.6] ${alignClass}`}
                >
                  {post.replyContent}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Bottom iOS Flashlight / Camera + Home Indicator */}
        <div
          className={`relative z-20 pt-2 space-y-2.5 ${
            animateReel ? 'animate-iphone-clock-wake' : ''
          }`}
        >
          <div className="flex items-center justify-between px-3">
            <div
              aria-hidden="true"
              className="w-9 h-9 rounded-full bg-black/38 backdrop-blur-xl border border-white/20 flex items-center justify-center text-white/95 shadow-lg"
            >
              <Flashlight className="w-4 h-4 -rotate-45" />
            </div>
            {post.issueLabel && (
              <span className="text-[10px] text-white/70 font-medium drop-shadow">
                {post.issueLabel}
              </span>
            )}
            <div
              aria-hidden="true"
              className="w-9 h-9 rounded-full bg-black/38 backdrop-blur-xl border border-white/20 flex items-center justify-center text-white/95 shadow-lg"
            >
              <Camera className="w-4 h-4" />
            </div>
          </div>
          <div className="flex justify-center">
            <span className="w-28 h-[4px] rounded-full bg-white/85" />
          </div>
        </div>
      </div>
    );
  }

  // 8. TWITTER / X POST (with editable Likes, Replies, Reposts, Views!)
  if (post.style === 'twitter') {
    const isDark = backdropMeta.isDark;
    const xBg =
      backdropMeta.id === 'alabaster'
        ? '#FFFFFF'
        : backdropMeta.id === 'midnight'
        ? '#15202B'
        : '#000000';
    const xText = isDark ? '#E7E9EA' : '#0F1419';
    const xMuted = isDark ? '#71767B' : '#536471';
    const xBorder = isDark ? 'rgba(231,233,234,0.16)' : 'rgba(15,20,25,0.12)';
    const xSubBg = isDark ? 'rgba(255,255,255,0.03)' : 'rgba(15,20,25,0.02)';
    const hasPhoto = Boolean(post.attachmentUrl);

    return (
      <div
        dir="rtl"
        data-testid={framed ? 'live-preview-frame' : undefined}
        style={{ background: xBg, borderColor: xBorder }}
        className={`relative w-full ${containerHeight} rounded-[24px] overflow-hidden shadow-2xl shadow-black/25 border flex flex-col justify-between p-5 sm:p-6`}
      >
        {grainOverlay}
        {frameBorderOverlay}
        {safeZoneOverlay}

        <div className="relative z-10">
          {storyHeader}
          <div className="flex items-center justify-between" style={{ color: xMuted }}>
            <span className="text-[11px] font-medium">{post.issueLabel || 'منشور'}</span>
            {/* Clean X geometric mark */}
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill={xText}
              className="opacity-90"
            >
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
          </div>
        </div>

        {/* Main Tweet Card */}
        <div
          style={tiltStyle}
          className="relative z-10 my-auto space-y-3.5 transition-transform duration-300"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              {post.showAvatar && (
                <AvatarImg
                  src={profile.avatarUrl}
                  name={profile.name}
                  className="w-11 h-11 rounded-full shrink-0 ring-1 ring-black/10"
                />
              )}
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <span
                    style={{ color: xText }}
                    className="font-display text-[14.5px] font-bold truncate"
                  >
                    {profile.name}
                  </span>
                  {badgeStyle !== 'none' && (
                    <VerifiedBadge style={profile.badge === 'ink' ? 'cobalt' : profile.badge} size={15} />
                  )}
                </div>
                <span
                  style={{ color: xMuted }}
                  dir="ltr"
                  className="block font-mono-code text-[12px] truncate text-right"
                >
                  @{profile.handle}
                </span>
              </div>
            </div>
            <span
              style={{ color: xMuted, borderColor: xBorder }}
              className="text-[10.5px] px-2.5 py-1 rounded-full border shrink-0"
            >
              متابعة
            </span>
          </div>

          <p
            style={{
              color: xText,
              fontFamily: fontFamilyCss,
              fontSize: `${Math.round(basePx * (hasPhoto ? 0.88 : 1.02))}px`,
            }}
            className={`leading-[1.62] whitespace-pre-wrap break-words ${alignClass} ${
              animateReel ? 'animate-reel-reveal' : ''
            }`}
          >
            {renderAccentText(contentText, isDark)}
          </p>

          {post.showReply && post.replyContent.trim() && (
            <p
              style={{ color: xMuted, backgroundColor: xSubBg, borderColor: xBorder }}
              className="text-[12.5px] leading-[1.6] rounded-xl border px-3 py-2"
            >
              {post.replyContent}
            </p>
          )}

          {hasPhoto && (
            <div
              style={{ borderColor: xBorder }}
              className={`w-full overflow-hidden rounded-[16px] border ${
                formatMeta.id === 'story' ? 'h-48 sm:h-52' : 'h-36 sm:h-40'
              }`}
            >
              <img
                src={post.attachmentUrl}
                alt="صورة المنشور"
                referrerPolicy="no-referrer"
                style={{ filter: photoFilterCss }}
                className={`w-full h-full object-cover ${animateReel ? 'animate-ken-burns' : ''}`}
              />
            </div>
          )}

          {/* Timestamp & Views line */}
          <div
            style={{ color: xMuted, borderBottomColor: xBorder }}
            className="flex flex-wrap items-center gap-1.5 pb-3 border-b text-[11.5px] tabular-nums"
          >
            <span>{post.lockTime || '22:41'}</span>
            <span aria-hidden="true">·</span>
            <span>{displayTime}</span>
            <span aria-hidden="true">·</span>
            <span style={{ color: xText }} className="font-semibold">
              {formatCompactCount(eng.views)}
            </span>
            <span>مشاهدة</span>
          </div>

          {/* Live Editable Engagement Metrics */}
          <div
            style={{ color: xMuted }}
            className="flex items-center justify-between pt-0.5 text-[12px] tabular-nums"
          >
            <span className="inline-flex items-center gap-1.5">
              <MessageCircle className="w-4 h-4" />
              <span>{formatCompactCount(eng.replies)}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-emerald-500">
              <Repeat2 className="w-4 h-4" />
              <span>{formatCompactCount(eng.reposts)}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-rose-500">
              <Heart className="w-4 h-4 fill-rose-500" />
              <span>{formatCompactCount(eng.likes)}</span>
            </span>
            <Bookmark className="w-4 h-4" />
            <Share className="w-4 h-4" />
          </div>
        </div>

        <div
          style={{ color: xMuted }}
          className="relative z-10 flex items-center justify-between text-[10px] font-mono-code pt-2"
        >
          <span>{effectiveMark}</span>
          {post.showEdition && <span dir="ltr">NO. {editionStr}</span>}
        </div>
      </div>
    );
  }

  // 9. iMESSAGE (Authentic Apple iPhone blue/gray bubbles)
  if (post.style === 'imessage') {
    const isDark = backdropMeta.isDark;
    const imBg = isDark ? '#0B0B0D' : '#FFFFFF';
    const imText = isDark ? '#F5F5F7' : '#111113';
    const imMuted = isDark ? '#8E8E93' : '#6E6E73';
    const imBorder = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)';
    const imReplyBg = isDark ? '#262629' : '#E9E9EB';
    const imReplyText = isDark ? '#F5F5F7' : '#111113';

    return (
      <div
        dir="rtl"
        data-testid={framed ? 'live-preview-frame' : undefined}
        style={{ background: imBg, borderColor: imBorder }}
        className={`relative w-full ${containerHeight} rounded-[28px] overflow-hidden shadow-2xl shadow-black/25 border flex flex-col justify-between p-5 sm:p-6`}
      >
        {grainOverlay}
        {frameBorderOverlay}
        {safeZoneOverlay}

        <div className="relative z-10 space-y-3">
          {storyHeader}
          {/* Contact Header */}
          <div
            style={{ borderBottomColor: imBorder }}
            className="pb-3 border-b flex flex-col items-center gap-1.5"
          >
            {post.showAvatar && (
              <AvatarImg
                src={profile.avatarUrl}
                name={profile.name}
                className="w-11 h-11 rounded-full ring-1 ring-black/10"
              />
            )}
            <div className="flex items-center gap-1">
              <span style={{ color: imText }} className="text-[13px] font-display font-semibold">
                {profile.name}
              </span>
              {badgeStyle !== 'none' && <VerifiedBadge style="cobalt" size={12} />}
            </div>
            <span style={{ color: imMuted }} className="text-[10px]">
              {displayTime}
            </span>
          </div>
        </div>

        {/* Message Bubbles */}
        <div className="relative z-10 my-auto space-y-3 py-4">
          {/* Sent blue iMessage bubble */}
          <div className="flex flex-col items-start gap-1">
            <div
              style={{
                backgroundColor: '#007AFF',
                fontFamily:
                  fontFamilyCss.includes('Amiri')
                    ? fontFamilyCss
                    : '"IBM Plex Sans Arabic", "Readex Pro", sans-serif',
                fontSize: `${Math.round(basePx * 0.9)}px`,
              }}
              className={`max-w-[90%] rounded-[22px] rounded-br-[6px] px-4 py-3 text-white font-medium leading-[1.6] shadow-md ${
                animateReel ? 'animate-reel-reveal' : ''
              } whitespace-pre-wrap break-words`}
            >
              <BubbleHighlightText text={contentText} accentHex="#FFF3C4" />
            </div>
            <span
              style={{ color: imMuted }}
              className="inline-flex items-center gap-1 text-[10px] px-1"
            >
              <CheckCheck className="w-3 h-3 text-[#007AFF]" />
              <span>{post.issueLabel || 'تم التسليم'}</span>
            </span>
          </div>

          {/* Optional incoming reply bubble */}
          {post.showReply && post.replyContent.trim() && (
            <div className="flex flex-col items-end gap-1 pt-1">
              <div
                style={{ backgroundColor: imReplyBg, color: imReplyText }}
                className="max-w-[82%] rounded-[20px] rounded-bl-[6px] px-4 py-2.5 text-[13px] leading-[1.6] shadow-sm"
              >
                {post.replyContent}
              </div>
              <span style={{ color: imMuted }} className="text-[10px] px-1">
                {effectiveMark}
              </span>
            </div>
          )}
        </div>

        <div
          style={{ borderColor: imBorder, color: imMuted }}
          className="relative z-10 rounded-full border px-4 py-2 flex items-center justify-between text-[11px]"
        >
          <span>iMessage</span>
          <span className="font-mono-code" dir="ltr">
            {post.lockTime || '22:41'}
          </span>
        </div>
      </div>
    );
  }

  // 10. SPOTIFY LYRICS (Global iconic music lyric card)
  if (post.style === 'spotify') {
    const coverPhoto = post.attachmentUrl || PRESET_ATTACHMENTS[0].url;
    const spotifyBg =
      backdropMeta.id === 'forest'
        ? 'linear-gradient(165deg, #163E2E 0%, #091712 100%)'
        : backdropMeta.id === 'midnight'
        ? 'linear-gradient(165deg, #1D3557 0%, #0A1320 100%)'
        : backdropMeta.id === 'stone'
        ? 'linear-gradient(165deg, #5C3D2E 0%, #1C120E 100%)'
        : backdropMeta.id === 'alabaster'
        ? 'linear-gradient(165deg, #2D3142 0%, #11131A 100%)'
        : 'linear-gradient(165deg, #252830 0%, #0C0D10 100%)';

    return (
      <div
        dir="rtl"
        data-testid={framed ? 'live-preview-frame' : undefined}
        style={{ background: spotifyBg }}
        className={`relative w-full ${containerHeight} rounded-[26px] overflow-hidden shadow-2xl shadow-black/35 flex flex-col justify-between p-6 text-white`}
      >
        {grainOverlay}
        {frameBorderOverlay}
        {safeZoneOverlay}

        {/* Track header */}
        <div className="relative z-10 space-y-3">
          {storyHeader}
          <div className="flex items-center gap-3">
            <img
              src={coverPhoto}
              alt="غلاف المقطع"
              referrerPolicy="no-referrer"
              style={{ filter: photoFilterCss }}
              className="w-12 h-12 rounded-[8px] object-cover ring-1 ring-white/20 shadow-lg shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="font-display text-[13.5px] font-bold truncate">
                {post.issueLabel || 'كلمات اللحظة'}
              </p>
              <p className="text-[11px] text-white/70 truncate">
                {profile.name} · {effectiveMark}
              </p>
            </div>
            <span className="w-2.5 h-2.5 rounded-full bg-[#1DB954] shrink-0" />
          </div>
        </div>

        {/* Giant lyric lines */}
        <div className={`relative z-10 my-auto space-y-3 py-4 ${alignClass}`}>
          <p
            style={{
              fontFamily: fontFamilyCss,
              fontSize: `${Math.round(basePx * 1.12)}px`,
            }}
            className={`font-bold text-white leading-[1.52] whitespace-pre-wrap break-words drop-shadow ${
              animateReel ? 'animate-reel-reveal' : ''
            }`}
          >
            {renderAccentText(contentText, true)}
          </p>
          {post.showReply && post.replyContent.trim() && (
            <p className="text-[13px] font-medium text-white/45 leading-[1.6]">
              {post.replyContent}
            </p>
          )}
        </div>

        {/* Player bar */}
        <div className="relative z-10 space-y-3 pt-2">
          <div className="space-y-1.5">
            <div className="h-[3px] w-full rounded-full bg-white/20 overflow-hidden">
              <div
                className={`h-full w-[58%] rounded-full bg-white ${
                  animateReel ? 'animate-reel-progress' : ''
                }`}
              />
            </div>
            <div
              dir="ltr"
              className="flex items-center justify-between font-mono-code text-[10px] text-white/60 tabular-nums"
            >
              <span>01:28</span>
              <span>02:34</span>
            </div>
          </div>

          <div className="flex items-center justify-between px-4">
            <SkipBack className="w-4 h-4 text-white/75" />
            <div className="w-10 h-10 rounded-full bg-white text-[#0E0F12] flex items-center justify-center shadow-lg">
              <Pause className="w-4 h-4 fill-current" />
            </div>
            <SkipForward className="w-4 h-4 text-white/75" />
          </div>
        </div>
      </div>
    );
  }

  // 11. NEWSPAPER LETTER (Editorial column)
  if (post.style === 'letter') {
    const isLight = !backdropMeta.isDark;
    const paperBg = isLight ? '#FAF7F0' : backdropMeta.cssBg;
    const ink = isLight ? '#181715' : backdropMeta.textColor;
    const muted = isLight ? 'rgba(24,23,21,0.58)' : backdropMeta.mutedColor;
    const rule = isLight ? 'rgba(24,23,21,0.18)' : backdropMeta.ruleColor;

    return (
      <div
        dir="rtl"
        data-testid={framed ? 'live-preview-frame' : undefined}
        style={{ background: paperBg }}
        className={`relative w-full ${containerHeight} rounded-[24px] overflow-hidden shadow-2xl shadow-black/20 flex flex-col justify-between p-6 sm:p-7`}
      >
        {grainOverlay}
        {frameBorderOverlay}
        {safeZoneOverlay}

        {/* Classic Newspaper Masthead */}
        <div className="relative z-10 space-y-2">
          {storyHeader}
          <div
            style={{ borderColor: rule, color: muted }}
            className="border-y py-2 flex items-center justify-between text-[10px] font-mono-code tabular-nums"
          >
            <span className="font-sans text-[11px] font-medium" style={{ color: ink }}>
              {post.issueLabel || 'مقالة قصيرة'}
            </span>
            <span className="font-editorial text-[19px] font-bold" style={{ color: ink }}>
              {effectiveMark}
            </span>
            <span dir="ltr">NO. {editionStr}</span>
          </div>
        </div>

        {/* Editorial Body */}
        <div className={`relative z-10 my-auto py-4 space-y-4 ${alignClass}`}>
          <div
            style={{ borderRightColor: accent }}
            className={`space-y-3 ${post.textAlign === 'right' ? 'border-r-2 pr-4' : ''}`}
          >
            <p
              style={{
                color: ink,
                fontFamily: fontFamilyCss,
                fontSize: `${Math.round(basePx * 1.06)}px`,
              }}
              className="font-bold leading-[1.68] whitespace-pre-wrap break-words"
            >
              {renderAccentText(contentText, !isLight)}
            </p>
            {post.showReply && post.replyContent.trim() && (
              <p style={{ color: muted }} className="text-[12.5px] leading-[1.7]">
                {post.replyContent}
              </p>
            )}
          </div>
        </div>

        {/* Signature footer */}
        <div
          style={{ borderTopColor: rule }}
          className="relative z-10 pt-3.5 border-t flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {post.showAvatar && (
              <AvatarImg
                src={profile.avatarUrl}
                name={profile.name}
                className="w-8 h-8 rounded-full grayscale-[25%] ring-1 ring-black/15 shrink-0"
              />
            )}
            <div className="min-w-0">
              <p style={{ color: ink }} className="text-[12px] font-display font-semibold truncate">
                {profile.name}
              </p>
              <p style={{ color: muted }} className="text-[10px] truncate">
                {post.sourceLabel || displayTime}
              </p>
            </div>
          </div>
          <span
            style={{ color: accent }}
            className="font-editorial text-[16px] font-bold shrink-0"
          >
            {effectiveMark}
          </span>
        </div>
      </div>
    );
  }

  // 12. VERIFIED EDITORIAL POST
  if (post.style === 'editorial') {
    const isLight = !backdropMeta.isDark;
    const cardBg = isLight ? '#FFFFFF' : 'rgba(255,255,255,0.06)';
    const cardBorder = isLight ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.14)';
    const textCol = isLight ? '#141518' : '#F5F3EE';
    const mutedCol = isLight ? 'rgba(20,21,24,0.58)' : 'rgba(245,243,238,0.64)';

    return (
      <div
        dir="rtl"
        data-testid={framed ? 'live-preview-frame' : undefined}
        style={{ background: backdropMeta.cssBg }}
        className={`relative w-full ${containerHeight} rounded-[24px] overflow-hidden shadow-2xl shadow-black/25 flex flex-col justify-between p-6`}
      >
        {grainOverlay}
        {frameBorderOverlay}
        {safeZoneOverlay}

        <div className="relative z-10">
          {storyHeader}
          <div
            style={{ color: backdropMeta.mutedColor }}
            className="flex items-center justify-between text-[10.5px]"
          >
            <span className="font-editorial text-[19px] font-bold" style={{ color: backdropMeta.textColor }}>
              {effectiveMark}
            </span>
            {post.showEdition && (
              <span dir="ltr" className="font-mono-code tabular-nums">
                NO. {editionStr}
              </span>
            )}
          </div>
        </div>

        <div
          style={{
            backgroundColor: cardBg,
            borderColor: cardBorder,
            ...tiltStyle,
          }}
          className="relative z-10 my-auto rounded-[20px] border p-5 space-y-3.5 backdrop-blur-md shadow-xl transition-transform duration-300"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              {post.showAvatar && (
                <AvatarImg
                  src={profile.avatarUrl}
                  name={profile.name}
                  className="w-10 h-10 rounded-full ring-1 ring-black/10 shrink-0"
                />
              )}
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <span style={{ color: textCol }} className="font-display text-[13.5px] font-bold truncate">
                    {profile.name}
                  </span>
                  {badgeStyle !== 'none' && <VerifiedBadge style={badgeStyle} size={13} />}
                </div>
                <span style={{ color: mutedCol }} dir="ltr" className="block font-mono-code text-[10.5px] truncate text-right">
                  @{profile.handle}
                </span>
              </div>
            </div>
            {post.showTimestamp && (
              <span style={{ color: mutedCol }} className="text-[10px] shrink-0">
                {displayTime}
              </span>
            )}
          </div>

          <p
            style={{
              color: textCol,
              fontFamily: fontFamilyCss,
              fontSize: `${Math.round(basePx * 0.96)}px`,
            }}
            className={`leading-[1.6] whitespace-pre-wrap break-words ${alignClass}`}
          >
            {renderAccentText(contentText, !isLight)}
          </p>

          {post.showReply && post.replyContent.trim() && (
            <p style={{ color: mutedCol }} className="text-[12px] leading-[1.65]">
              {post.replyContent}
            </p>
          )}

          {post.showEngagement && (
            <div
              style={{ borderTopColor: cardBorder, color: mutedCol }}
              className="pt-3 border-t flex items-center justify-between text-[11px] tabular-nums"
            >
              <span className="inline-flex items-center gap-1">
                <Heart className="w-3.5 h-3.5" />
                {formatCompactCount(eng.likes)}
              </span>
              <span className="inline-flex items-center gap-1">
                <MessageCircle className="w-3.5 h-3.5" />
                {formatCompactCount(eng.replies)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Repeat2 className="w-3.5 h-3.5" />
                {formatCompactCount(eng.reposts)}
              </span>
            </div>
          )}
        </div>

        <div
          style={{ color: backdropMeta.mutedColor }}
          className="relative z-10 flex items-center justify-between text-[10.5px]"
        >
          <span>{post.issueLabel || 'منشور موثّق'}</span>
          <span>{post.topic}</span>
        </div>
      </div>
    );
  }

  // 13. PODCAST / AUDIO CLIP
  if (post.style === 'podcast') {
    const bgPhoto = post.attachmentUrl || PRESET_ATTACHMENTS[3].url;
    const eqHeights = [35, 68, 92, 48, 84, 58, 98, 66, 42, 76, 52, 86, 44, 72];
    return (
      <div
        dir="rtl"
        data-testid={framed ? 'live-preview-frame' : undefined}
        style={{ background: backdropMeta.cssBg }}
        className={`relative w-full ${containerHeight} rounded-[24px] overflow-hidden shadow-2xl shadow-black/30 flex flex-col justify-between p-6 text-white`}
      >
        <img
          src={bgPhoto}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          style={{ filter: `${photoFilterCss === 'none' ? '' : `${photoFilterCss} `}blur(14px) scale(1.12)`.trim() }}
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background: `linear-gradient(180deg, rgba(10,12,15,0.68) 0%, rgba(10,12,15,${Math.min(
              0.92,
              scrimAlpha + 0.3,
            )}) 100%)`,
          }}
        />
        {grainOverlay}
        {frameBorderOverlay}
        {safeZoneOverlay}

        <div className="relative z-10">
          {storyHeader}
          <div className="flex items-center justify-between text-[10.5px] text-white/80">
            <span className="font-display font-semibold">{post.podcastEpisode || 'الحلقة 014'}</span>
            <span className="font-editorial text-[19px] font-bold text-white">{effectiveMark}</span>
          </div>
        </div>

        <div className={`relative z-10 my-auto space-y-5 ${alignClass}`}>
          <div className="w-16 h-16 mx-auto rounded-full overflow-hidden ring-2 ring-white/30 shadow-xl">
            <AvatarImg src={profile.avatarUrl} name={profile.name} className="w-full h-full" />
          </div>
          <p
            style={{ fontFamily: fontFamilyCss, fontSize: `${Math.round(basePx * 1.02)}px` }}
            className="font-bold leading-[1.55] whitespace-pre-wrap break-words"
          >
            {renderAccentText(contentText, true)}
          </p>
          <div className="flex items-center justify-center gap-1 h-9">
            {eqHeights.map((h, i) => (
              <span
                key={i}
                style={{
                  height: `${h}%`,
                  backgroundColor: hlMeta.hex,
                  animationDelay: `${i * 75}ms`,
                }}
                className={`w-[3px] rounded-full opacity-90 ${animateReel ? 'animate-eq' : ''}`}
              />
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-[11px] text-white/75">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-full bg-white text-[#121316] flex items-center justify-center">
              <Pause className="w-3.5 h-3.5 fill-current" />
            </span>
            <span className="font-display font-medium text-white">{profile.name}</span>
          </div>
          <span className="font-mono-code tabular-nums" dir="ltr">
            {post.cinemaTimecode || '00:42'}
          </span>
        </div>
      </div>
    );
  }

  // 14. BREAKING NEWS / STATEMENT
  if (post.style === 'breaking') {
    const bgPhoto = post.attachmentUrl || PRESET_ATTACHMENTS[2].url;
    return (
      <div
        dir="rtl"
        data-testid={framed ? 'live-preview-frame' : undefined}
        className={`relative w-full ${containerHeight} rounded-[24px] overflow-hidden shadow-2xl shadow-black/35 bg-[#0C0D10] flex flex-col justify-between p-6 text-white`}
      >
        <img
          src={bgPhoto}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          style={{ filter: photoFilterCss }}
          className={`absolute inset-0 w-full h-full object-cover ${
            animateReel ? 'animate-ken-burns' : ''
          }`}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background: `linear-gradient(180deg, rgba(10,11,14,0.45) 0%, rgba(10,11,14,${Math.min(
              0.94,
              scrimAlpha + 0.36,
            )}) 100%)`,
          }}
        />
        {grainOverlay}
        {frameBorderOverlay}
        {safeZoneOverlay}

        <div className="relative z-10">
          {storyHeader}
          <div className="flex items-center justify-between">
            <span
              style={{ backgroundColor: '#B91C1C' }}
              className="px-2.5 py-1 rounded-md text-[10.5px] font-display font-bold tracking-wide text-white shadow"
            >
              {post.breakingLabel || 'بيان خاص'}
            </span>
            <span className="font-editorial text-[20px] font-bold drop-shadow">{effectiveMark}</span>
          </div>
        </div>

        <div className={`relative z-10 mt-auto space-y-3.5 ${alignClass}`}>
          <div className="h-[3px] w-14 bg-[#E69C7B] rounded-full" />
          <p
            style={{ fontFamily: fontFamilyCss, fontSize: `${Math.round(basePx * 1.08)}px` }}
            className="font-bold leading-[1.48] drop-shadow-lg whitespace-pre-wrap break-words"
          >
            {renderAccentText(contentText, true)}
          </p>
          {post.showReply && post.replyContent.trim() && (
            <p className="text-[12px] text-white/80 leading-[1.6]">{post.replyContent}</p>
          )}
          <div className="pt-3 border-t border-white/20 flex items-center justify-between text-[10.5px] text-white/75">
            <span className="font-display font-semibold text-white">{profile.name}</span>
            <span>{displayTime}</span>
          </div>
        </div>
      </div>
    );
  }

  // 15. LITERARY QUOTE
  if (post.style === 'quote') {
    return (
      <div
        dir="rtl"
        data-testid={framed ? 'live-preview-frame' : undefined}
        style={{ background: backdropMeta.cssBg }}
        className={`relative w-full ${containerHeight} rounded-[24px] overflow-hidden shadow-2xl shadow-black/20 flex flex-col justify-between p-7 sm:p-8`}
      >
        {grainOverlay}
        {frameBorderOverlay}
        {safeZoneOverlay}

        <div className="relative z-10">
          {storyHeader}
          <div
            style={{ color: backdropMeta.mutedColor }}
            className="flex items-center justify-between text-[10.5px]"
          >
            <span className="font-editorial text-[19px] font-bold" style={{ color: backdropMeta.textColor }}>
              {effectiveMark}
            </span>
            {post.showEdition && (
              <span dir="ltr" className="font-mono-code tabular-nums">
                NO. {editionStr}
              </span>
            )}
          </div>
        </div>

        <div className={`relative z-10 my-auto space-y-4 ${alignClass}`}>
          <span
            dir="ltr"
            aria-hidden="true"
            style={{ color: accent }}
            className="block font-editorial text-[68px] leading-[0.7] opacity-85"
          >
            &ldquo;
          </span>
          <p
            style={{
              color: backdropMeta.textColor,
              fontFamily: fontFamilyCss,
              fontSize: `${Math.round(basePx * 1.1)}px`,
            }}
            className="font-bold leading-[1.6] whitespace-pre-wrap break-words"
          >
            {renderAccentText(contentText, backdropMeta.isDark)}
          </p>
          {post.showReply && post.replyContent.trim() && (
            <p style={{ color: backdropMeta.mutedColor }} className="text-[12px] leading-[1.65]">
              {post.replyContent}
            </p>
          )}
        </div>

        <div
          style={{ borderTopColor: backdropMeta.ruleColor, color: backdropMeta.mutedColor }}
          className="relative z-10 pt-3 border-t flex items-center justify-between text-[11px]"
        >
          <span style={{ color: backdropMeta.textColor }} className="font-display font-semibold">
            {profile.name}
          </span>
          <span>{post.sourceLabel || displayTime}</span>
        </div>
      </div>
    );
  }

  // 16. POLAROID INSTANT PHOTO
  const polaroidPhoto = post.attachmentUrl || PRESET_ATTACHMENTS[4].url;
  return (
    <div
      dir="rtl"
      data-testid={framed ? 'live-preview-frame' : undefined}
      style={{ background: backdropMeta.cssBg }}
      className={`relative w-full ${containerHeight} rounded-[24px] overflow-hidden shadow-2xl shadow-black/25 flex flex-col justify-between p-6`}
    >
      {grainOverlay}
      {frameBorderOverlay}
      {safeZoneOverlay}

      <div className="relative z-10">
        {storyHeader}
        <div
          style={{ color: backdropMeta.mutedColor }}
          className="flex items-center justify-between text-[10.5px]"
        >
          <span className="font-editorial text-[19px] font-bold" style={{ color: backdropMeta.textColor }}>
            {effectiveMark}
          </span>
          <span>{post.sourceLabel || displayTime}</span>
        </div>
      </div>

      <div
        style={tiltStyle}
        className="relative z-10 my-auto bg-[#FAF8F3] p-3 pb-5 rounded-[6px] shadow-[0_22px_50px_rgba(0,0,0,0.35)] transition-transform duration-300 space-y-3"
      >
        <div className="w-full aspect-square overflow-hidden rounded-[2px] bg-[#141518]">
          <img
            src={polaroidPhoto}
            alt="صورة بولارويد"
            referrerPolicy="no-referrer"
            style={{ filter: photoFilterCss }}
            className={`w-full h-full object-cover ${animateReel ? 'animate-ken-burns' : ''}`}
          />
        </div>
        <div className={`px-1 space-y-1.5 ${alignClass}`}>
          <p
            style={{
              color: '#1A1917',
              fontFamily: fontFamilyCss,
              fontSize: `${Math.round(basePx * 0.8)}px`,
            }}
            className="font-bold leading-[1.48] whitespace-pre-wrap break-words"
          >
            {renderAccentText(contentText, false)}
          </p>
          <p className="text-[10.5px] text-[#6B675E] flex items-center justify-between">
            <span>{profile.name}</span>
            <span className="font-mono-code" dir="ltr">
              #{editionStr}
            </span>
          </p>
        </div>
      </div>

      <div
        style={{ color: backdropMeta.mutedColor }}
        className="relative z-10 text-center text-[10px]"
      >
        {post.issueLabel || 'لقطة اليوم'}
      </div>
    </div>
  );
}
