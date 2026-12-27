import type {
  BackdropOption,
  HighlightOption,
  PostItem,
  Profile,
} from '../types/satr';
import { formatCompactCount, formatEditionNumber } from './postUtils';

export interface ExtraCanvasHelpers {
  drawRoundedRect: (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ) => void;
  drawCoverImage: (
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement,
    x: number,
    y: number,
    w: number,
    h: number,
    zoom?: number,
  ) => void;
  drawAvatarCircle: (
    ctx: CanvasRenderingContext2D,
    avatarImg: HTMLImageElement | null,
    cx: number,
    cy: number,
    radius: number,
    name: string,
    ringColor: string,
  ) => void;
  drawVerifiedBadge: (
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    fill: string,
  ) => void;
  tokenizeAccentLines: (
    ctx: CanvasRenderingContext2D,
    text: string,
    maxWidth: number,
  ) => Array<Array<{ word: string; accented: boolean; gluedToPrev?: boolean }>>;
  drawAccentRtlLines: (
    ctx: CanvasRenderingContext2D,
    lines: Array<Array<{ word: string; accented: boolean; gluedToPrev?: boolean }>>,
    rightX: number,
    startY: number,
    lineHeight: number,
    baseColor: string,
    accentColor: string,
    centered: boolean,
    centerX: number,
  ) => void;
  applyEffectsOverlay: () => void;
}

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

function easeOutBack(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

export function renderExtraTemplateToCanvas(
  ctx: CanvasRenderingContext2D,
  post: PostItem,
  profile: Profile,
  assets: { avatarImg: HTMLImageElement | null; attachmentImg: HTMLImageElement | null },
  params: {
    vW: number;
    vH: number;
    padX: number;
    backdropMeta: BackdropOption;
    hlMeta: HighlightOption;
    effectiveMark: string;
    contentText: string;
    dateLabel: string;
    scrimAlpha: number;
    zoom: number;
    timeSec: number;
    centered: boolean;
    fontCanvasFamily: string;
    fontScaleFactor: number;
    photoFilterCss: string;
  },
  h: ExtraCanvasHelpers,
): boolean {
  const {
    vW,
    vH,
    padX,
    backdropMeta,
    hlMeta,
    effectiveMark,
    contentText,
    dateLabel,
    scrimAlpha,
    zoom,
    timeSec,
    centered,
    fontCanvasFamily,
    fontScaleFactor,
    photoFilterCss,
  } = params;

  const editionStr = formatEditionNumber(post.editionNumber);
  const displayTime = post.customTimeLabel.trim() || dateLabel;
  const accent = backdropMeta.isDark ? hlMeta.hex : hlMeta.lightBgHex;
  const badgeFill =
    profile.badge === 'gold' ? '#D4A853' : profile.badge === 'ink' ? '#141518' : '#1D4ED8';
  const tiltRad = ((post.cardTilt || 0) * Math.PI) / 180;
  const eng = post.engagement ?? { likes: 12400, replies: 380, reposts: 1920, views: 84500 };

  const drawFilteredCover = (
    img: HTMLImageElement,
    x: number,
    y: number,
    w: number,
    hBox: number,
  ) => {
    ctx.save();
    ctx.filter = photoFilterCss;
    h.drawCoverImage(ctx, img, x, y, w, hBox, zoom);
    ctx.restore();
  };

  // 7. iPHONE LOCKSCREEN (with synchronized timeSec wake-up & notification arrival for WebM Reels!)
  if (post.style === 'lockscreen') {
    const isAnimatedVideo = timeSec > 0;
    const wakeProgress = isAnimatedVideo ? easeOutCubic((timeSec - 0.72) / 0.72) : 1;
    const notifRaw = isAnimatedVideo ? (timeSec - 1.12) / 0.68 : 1;
    const notifOpacity = isAnimatedVideo ? Math.max(0, Math.min(1, notifRaw * 1.4)) : 1;
    const notifSpring = isAnimatedVideo ? easeOutBack(notifRaw) : 1;
    const islandPulse =
      isAnimatedVideo && timeSec >= 0.9 && timeSec <= 1.9
        ? Math.sin(((timeSec - 0.9) / 1.0) * Math.PI)
        : 0;

    // Background wallpaper
    if (assets.attachmentImg) {
      drawFilteredCover(assets.attachmentImg, 0, 0, vW, vH);
    } else {
      ctx.fillStyle = '#0A0D14';
      ctx.fillRect(0, 0, vW, vH);
    }
    const scrim = ctx.createLinearGradient(0, 0, 0, vH);
    scrim.addColorStop(0, `rgba(6,8,12,${Math.min(0.68, scrimAlpha * 0.62)})`);
    scrim.addColorStop(0.45, `rgba(6,8,12,${scrimAlpha * 0.25})`);
    scrim.addColorStop(1, `rgba(6,8,12,${Math.min(0.84, scrimAlpha + 0.16)})`);
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, vW, vH);
    h.applyEffectsOverlay();

    // Screen-off dark OLED layer above wallpaper (fades away as iPhone wakes!)
    if (isAnimatedVideo && wakeProgress < 0.999) {
      ctx.save();
      ctx.fillStyle = `rgba(2,3,6,${(1 - wakeProgress) * 0.96})`;
      ctx.fillRect(0, 0, vW, vH);
      ctx.restore();
    }

    // Subtle wake illumination glow
    if (isAnimatedVideo && wakeProgress > 0.05 && wakeProgress < 0.95) {
      const glowAlpha = Math.sin(wakeProgress * Math.PI) * 0.26;
      const g = ctx.createRadialGradient(vW / 2, vH * 0.24, 20, vW / 2, vH * 0.24, vW * 0.72);
      g.addColorStop(0, `rgba(255,255,255,${glowAlpha})`);
      g.addColorStop(0.5, `rgba(147,197,253,${glowAlpha * 0.35})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, vW, vH);
    }

    const lockClock = post.lockTime || '22:41';

    // Top Status Bar & Dynamic Island
    ctx.save();
    ctx.globalAlpha = 0.25 + wakeProgress * 0.75;
    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = '600 28px "IBM Plex Mono", monospace';
    ctx.fillText(lockClock, 72, 74);

    // Battery icon on right
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 3;
    h.drawRoundedRect(ctx, vW - 128, 52, 52, 26, 7);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    h.drawRoundedRect(ctx, vW - 122, 58, 34, 14, 4);
    ctx.fill();
    ctx.restore();

    // Dynamic Island pill (with subtle arrival pulse)
    const islandW = 248 * (1 + islandPulse * 0.22);
    const islandH = 62 * (1 + islandPulse * 0.14);
    const islandX = (vW - islandW) / 2;
    const islandY = 40 - (islandH - 62) / 2;
    ctx.save();
    if (islandPulse > 0.05) {
      ctx.shadowColor = `rgba(255,255,255,${islandPulse * 0.35})`;
      ctx.shadowBlur = 28;
    }
    ctx.fillStyle = '#000000';
    h.drawRoundedRect(ctx, islandX, islandY, islandW, islandH, islandH / 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(islandX + islandW - 32, islandY + islandH / 2, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#1C2338';
    ctx.fill();
    ctx.restore();

    // Date & Giant iOS Lock Clock
    ctx.save();
    ctx.globalAlpha = 0.14 + wakeProgress * 0.86;
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = '500 34px "IBM Plex Sans Arabic", sans-serif';
    ctx.fillText(displayTime, vW / 2, vH > 1400 ? 228 : 196);

    ctx.direction = 'ltr';
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    ctx.font = `600 ${vH > 1400 ? 220 : 168}px "Readex Pro", sans-serif`;
    ctx.fillText(lockClock, vW / 2, vH > 1400 ? 416 : 340);
    ctx.restore();

    // Notification glass card with spring arrival animation
    if (notifOpacity > 0.01) {
      const cardW = vW - 96;
      const fontSize = Math.round((vH > 1400 ? 52 : 44) * fontScaleFactor);
      const lineH = Math.round(fontSize * 1.56);
      ctx.font = `600 ${fontSize}px ${fontCanvasFamily}`;
      const lines = h.tokenizeAccentLines(ctx, contentText, cardW - 104);
      const hasSub = post.showReply && Boolean(post.replyContent.trim());
      const cardH = Math.max(300, 178 + lines.length * lineH + (hasSub ? 82 : 0));
      const baseCardY = vH > 1400 ? 790 : 440;
      const offsetY = (1 - notifSpring) * -90;
      const scaleCard = 0.93 + notifSpring * 0.07;

      ctx.save();
      ctx.globalAlpha = notifOpacity;
      ctx.translate(vW / 2, baseCardY + cardH / 2 + offsetY);
      ctx.scale(scaleCard, scaleCard);
      ctx.rotate(tiltRad);
      ctx.translate(-cardW / 2, -cardH / 2);

      // Stacked layer edge
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      h.drawRoundedRect(ctx, 24, 18, cardW - 48, cardH, 46);
      ctx.fill();

      // Main frosted glass panel
      ctx.fillStyle = 'rgba(22,25,34,0.74)';
      h.drawRoundedRect(ctx, 0, 0, cardW, cardH, 46);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Arrival specular sheen sweep
      if (isAnimatedVideo && timeSec >= 1.35 && timeSec <= 2.1) {
        const sp = (timeSec - 1.35) / 0.75;
        ctx.save();
        h.drawRoundedRect(ctx, 0, 0, cardW, cardH, 46);
        ctx.clip();
        const sheenX = cardW * (1.2 - sp * 2.4);
        const sg = ctx.createLinearGradient(sheenX, 0, sheenX + 260, 0);
        sg.addColorStop(0, 'rgba(255,255,255,0)');
        sg.addColorStop(0.5, 'rgba(255,255,255,0.28)');
        sg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sg;
        ctx.fillRect(0, 0, cardW, cardH);
        ctx.restore();
      }

      // Header row inside notification
      if (post.showAvatar) {
        h.drawAvatarCircle(ctx, assets.avatarImg, cardW - 76, 68, 34, profile.name, 'rgba(255,255,255,0.35)');
      }
      ctx.direction = 'rtl';
      ctx.textAlign = 'right';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 32px "Readex Pro", sans-serif';
      const nameRight = post.showAvatar ? cardW - 128 : cardW - 48;
      ctx.fillText(profile.name, nameRight, 64);
      if (profile.badge !== 'none') {
        const nw = ctx.measureText(profile.name).width;
        h.drawVerifiedBadge(ctx, nameRight - nw - 20, 54, 14, profile.badge === 'ink' ? '#D4A853' : badgeFill);
      }
      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      ctx.font = '400 24px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(effectiveMark, nameRight, 98);

      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.font = '400 24px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText('الآن', 48, 66);

      // Notification body
      ctx.font = `600 ${fontSize}px ${fontCanvasFamily}`;
      h.drawAccentRtlLines(
        ctx,
        lines,
        cardW - 52,
        166,
        lineH,
        '#FFFFFF',
        hlMeta.hex,
        centered,
        cardW / 2,
      );

      if (hasSub) {
        ctx.direction = 'rtl';
        ctx.textAlign = centered ? 'center' : 'right';
        ctx.fillStyle = 'rgba(255,255,255,0.78)';
        ctx.font = '400 28px "IBM Plex Sans Arabic", sans-serif';
        ctx.fillText(
          post.replyContent.slice(0, 74),
          centered ? cardW / 2 : cardW - 52,
          166 + lines.length * lineH + 14,
        );
      }
      ctx.restore();
    }

    // Bottom Flashlight / Camera circles + Home Indicator
    ctx.save();
    ctx.globalAlpha = 0.15 + wakeProgress * 0.85;
    const btnY = vH - 132;
    for (const cx of [126, vW - 126]) {
      ctx.beginPath();
      ctx.arc(cx, btnY, 46, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.24)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.86)';
    h.drawRoundedRect(ctx, (vW - 340) / 2, vH - 42, 340, 12, 6);
    ctx.fill();
    ctx.restore();
    return true;
  }

  // 8. TWITTER / X POST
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
    const xBorder = isDark ? 'rgba(231,233,234,0.18)' : 'rgba(15,20,25,0.14)';

    ctx.fillStyle = xBg;
    ctx.fillRect(0, 0, vW, vH);
    h.applyEffectsOverlay();

    // Header
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = xMuted;
    ctx.font = '500 28px "IBM Plex Sans Arabic", sans-serif';
    ctx.fillText(post.issueLabel || 'منشور', vW - padX, 118);

    // X logo mark
    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.fillStyle = xText;
    ctx.font = '700 42px "Readex Pro", sans-serif';
    ctx.fillText('𝕏', padX, 122);

    // Author block
    const blockY = vH > 1400 ? 440 : 250;
    if (post.showAvatar) {
      h.drawAvatarCircle(ctx, assets.avatarImg, vW - padX - 56, blockY, 54, profile.name, xBorder);
    }
    const nameX = post.showAvatar ? vW - padX - 134 : vW - padX;
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = xText;
    ctx.font = '700 38px "Readex Pro", sans-serif';
    ctx.fillText(profile.name, nameX, blockY - 4);
    if (profile.badge !== 'none') {
      const nw = ctx.measureText(profile.name).width;
      h.drawVerifiedBadge(ctx, nameX - nw - 24, blockY - 16, 17, profile.badge === 'ink' ? '#1D9BF0' : badgeFill);
    }
    ctx.direction = 'ltr';
    ctx.fillStyle = xMuted;
    ctx.font = '400 28px "IBM Plex Mono", monospace';
    ctx.fillText(`@${profile.handle}`, nameX, blockY + 34);

    // Tweet body
    const hasPhoto = Boolean(assets.attachmentImg);
    const fontSize = Math.round((hasPhoto ? 50 : 60) * fontScaleFactor);
    const lineH = Math.round(fontSize * 1.6);
    ctx.font = `600 ${fontSize}px ${fontCanvasFamily}`;
    const lines = h.tokenizeAccentLines(ctx, contentText, vW - padX * 2);
    const textY = blockY + 130;
    h.drawAccentRtlLines(
      ctx,
      lines,
      vW - padX,
      textY,
      lineH,
      xText,
      isDark ? hlMeta.hex : hlMeta.lightBgHex,
      centered,
      vW / 2,
    );

    let cursorY = textY + lines.length * lineH + 28;
    if (post.showReply && post.replyContent.trim()) {
      ctx.direction = 'rtl';
      ctx.textAlign = 'right';
      ctx.fillStyle = xMuted;
      ctx.font = '400 30px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(post.replyContent.slice(0, 74), vW - padX, cursorY + 24);
      cursorY += 76;
    }

    if (hasPhoto && assets.attachmentImg) {
      const pH = Math.min(440, vH - cursorY - 260);
      if (pH > 180) {
        ctx.save();
        h.drawRoundedRect(ctx, padX, cursorY, vW - padX * 2, pH, 32);
        ctx.clip();
        drawFilteredCover(assets.attachmentImg, padX, cursorY, vW - padX * 2, pH);
        ctx.restore();
        cursorY += pH + 38;
      }
    }

    // Timestamp & views
    const metaY = Math.min(vH - 220, cursorY + 34);
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = xMuted;
    ctx.font = '400 28px "IBM Plex Sans Arabic", sans-serif';
    ctx.fillText(
      `${post.lockTime || '22:41'} · ${displayTime} · ${formatCompactCount(eng.views)} مشاهدة`,
      vW - padX,
      metaY,
    );
    ctx.strokeStyle = xBorder;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padX, metaY + 32);
    ctx.lineTo(vW - padX, metaY + 32);
    ctx.stroke();

    // Live engagement bar
    const engY = metaY + 90;
    const stats = [
      { label: 'رد', val: formatCompactCount(eng.replies), color: xMuted },
      { label: 'إعادة نشر', val: formatCompactCount(eng.reposts), color: '#10B981' },
      { label: 'إعجاب', val: formatCompactCount(eng.likes), color: '#F43F5E' },
    ];
    ctx.font = '600 32px "IBM Plex Mono", monospace';
    stats.forEach((st, i) => {
      const xPos = vW - padX - i * ((vW - padX * 2) / 3);
      ctx.fillStyle = st.color;
      ctx.textAlign = 'right';
      ctx.direction = 'rtl';
      ctx.fillText(`${st.val} ${st.label}`, xPos, engY);
    });
    return true;
  }

  // 9. iMESSAGE
  if (post.style === 'imessage') {
    const isDark = backdropMeta.isDark;
    const imBg = isDark ? '#0B0B0D' : '#FFFFFF';
    const imText = isDark ? '#F5F5F7' : '#111113';
    const imMuted = isDark ? '#8E8E93' : '#6E6E73';
    const imBorder = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)';

    ctx.fillStyle = imBg;
    ctx.fillRect(0, 0, vW, vH);
    h.applyEffectsOverlay();

    // Top contact header
    if (post.showAvatar) {
      h.drawAvatarCircle(ctx, assets.avatarImg, vW / 2, 130, 56, profile.name, imBorder);
    }
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.fillStyle = imText;
    ctx.font = '600 34px "Readex Pro", sans-serif';
    ctx.fillText(profile.name, vW / 2, 224);
    ctx.fillStyle = imMuted;
    ctx.font = '400 26px "IBM Plex Sans Arabic", sans-serif';
    ctx.fillText(displayTime, vW / 2, 266);

    ctx.strokeStyle = imBorder;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padX, 300);
    ctx.lineTo(vW - padX, 300);
    ctx.stroke();

    // Blue iMessage bubble
    const fontSize = Math.round((vH > 1400 ? 52 : 46) * fontScaleFactor);
    const lineH = Math.round(fontSize * 1.58);
    const useFamily = fontCanvasFamily.includes('Amiri')
      ? fontCanvasFamily
      : '"IBM Plex Sans Arabic", "Readex Pro", sans-serif';
    ctx.font = `500 ${fontSize}px ${useFamily}`;
    const maxBubbleW = vW - padX * 2 - 40;
    const lines = h.tokenizeAccentLines(ctx, contentText, maxBubbleW - 88);
    const bubbleH = lines.length * lineH + 92;
    const bubbleY = Math.round(vH * 0.42) - bubbleH / 2;
    const bubbleX = vW - padX - maxBubbleW;

    ctx.fillStyle = '#007AFF';
    h.drawRoundedRect(ctx, bubbleX, bubbleY, maxBubbleW, bubbleH, 48);
    ctx.fill();

    h.drawAccentRtlLines(
      ctx,
      lines,
      vW - padX - 44,
      bubbleY + 84,
      lineH,
      '#FFFFFF',
      '#FFF3C4',
      false,
      vW / 2,
    );

    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = imMuted;
    ctx.font = '400 24px "IBM Plex Sans Arabic", sans-serif';
    ctx.fillText(post.issueLabel || 'تم التسليم', vW - padX - 10, bubbleY + bubbleH + 40);

    // Optional reply bubble
    if (post.showReply && post.replyContent.trim()) {
      ctx.font = '400 34px "IBM Plex Sans Arabic", sans-serif';
      const rLines = h.tokenizeAccentLines(ctx, post.replyContent, maxBubbleW - 140);
      const rH = rLines.length * 52 + 64;
      const rY = bubbleY + bubbleH + 84;
      ctx.fillStyle = isDark ? '#262629' : '#E9E9EB';
      h.drawRoundedRect(ctx, padX, rY, maxBubbleW - 80, rH, 40);
      ctx.fill();
      h.drawAccentRtlLines(
        ctx,
        rLines,
        padX + maxBubbleW - 120,
        rY + 62,
        52,
        isDark ? '#F5F5F7' : '#111113',
        isDark ? '#F5F5F7' : '#111113',
        false,
        vW / 2,
      );
    }

    // Bottom iMessage input capsule
    ctx.strokeStyle = imBorder;
    ctx.lineWidth = 2.5;
    h.drawRoundedRect(ctx, padX, vH - 140, vW - padX * 2, 76, 38);
    ctx.stroke();
    ctx.fillStyle = imMuted;
    ctx.font = '400 28px "IBM Plex Sans Arabic", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('iMessage', vW - padX - 36, vH - 92);
    return true;
  }

  // 10. SPOTIFY LYRICS
  if (post.style === 'spotify') {
    const g = ctx.createLinearGradient(0, 0, 0, vH);
    if (backdropMeta.id === 'forest') {
      g.addColorStop(0, '#163E2E');
      g.addColorStop(1, '#091712');
    } else if (backdropMeta.id === 'midnight') {
      g.addColorStop(0, '#1D3557');
      g.addColorStop(1, '#0A1320');
    } else if (backdropMeta.id === 'stone') {
      g.addColorStop(0, '#5C3D2E');
      g.addColorStop(1, '#1C120E');
    } else {
      g.addColorStop(0, '#252830');
      g.addColorStop(1, '#0C0D10');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, vW, vH);
    h.applyEffectsOverlay();

    // Album cover & meta
    if (assets.attachmentImg) {
      ctx.save();
      h.drawRoundedRect(ctx, vW - padX - 116, 108, 116, 116, 18);
      ctx.clip();
      drawFilteredCover(assets.attachmentImg, vW - padX - 116, 108, 116, 116);
      ctx.restore();
    }
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 36px "Readex Pro", sans-serif';
    ctx.fillText(post.issueLabel || 'كلمات اللحظة', vW - padX - 148, 158);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = '400 28px "IBM Plex Sans Arabic", sans-serif';
    ctx.fillText(`${profile.name} · ${effectiveMark}`, vW - padX - 148, 202);

    ctx.beginPath();
    ctx.arc(padX + 18, 166, 14, 0, Math.PI * 2);
    ctx.fillStyle = '#1DB954';
    ctx.fill();

    // Lyrics
    const fontSize = Math.round((vH > 1400 ? 74 : 60) * fontScaleFactor);
    const lineH = Math.round(fontSize * 1.52);
    ctx.font = `700 ${fontSize}px ${fontCanvasFamily}`;
    const lines = h.tokenizeAccentLines(ctx, contentText, vW - padX * 2);
    const startY = vH / 2 - ((lines.length - 1) * lineH) / 2;
    h.drawAccentRtlLines(ctx, lines, vW - padX, startY, lineH, '#FFFFFF', hlMeta.hex, centered, vW / 2);

    if (post.showReply && post.replyContent.trim()) {
      ctx.direction = 'rtl';
      ctx.textAlign = centered ? 'center' : 'right';
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.font = '500 34px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(
        post.replyContent.slice(0, 64),
        centered ? vW / 2 : vW - padX,
        startY + lines.length * lineH + 40,
      );
    }

    // Progress bar
    const barY = vH - 220;
    const progress = timeSec > 0 ? Math.min(1, 0.35 + (timeSec / 5) * 0.45) : 0.58;
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    h.drawRoundedRect(ctx, padX, barY, vW - padX * 2, 10, 5);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    h.drawRoundedRect(ctx, padX, barY, (vW - padX * 2) * progress, 10, 5);
    ctx.fill();

    // Play circle
    ctx.beginPath();
    ctx.arc(vW / 2, vH - 118, 46, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.fillStyle = '#111216';
    ctx.fillRect(vW / 2 - 14, vH - 134, 9, 32);
    ctx.fillRect(vW / 2 + 5, vH - 134, 9, 32);
    return true;
  }

  // 11. NEWSPAPER LETTER
  if (post.style === 'letter') {
    const isLight = !backdropMeta.isDark;
    const paperBg = isLight ? '#FAF7F0' : backdropMeta.gradientStart;
    const ink = isLight ? '#181715' : backdropMeta.textColor;
    const muted = isLight ? 'rgba(24,23,21,0.58)' : backdropMeta.mutedColor;
    const rule = isLight ? 'rgba(24,23,21,0.2)' : backdropMeta.ruleColor;

    ctx.fillStyle = paperBg;
    ctx.fillRect(0, 0, vW, vH);
    h.applyEffectsOverlay();

    ctx.strokeStyle = rule;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(padX, 96);
    ctx.lineTo(vW - padX, 96);
    ctx.moveTo(padX, 182);
    ctx.lineTo(vW - padX, 182);
    ctx.stroke();

    ctx.fillStyle = ink;
    ctx.font = '700 46px "Amiri", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.direction = 'rtl';
    ctx.fillText(effectiveMark, vW / 2, 154);

    ctx.fillStyle = muted;
    ctx.font = '400 26px "IBM Plex Sans Arabic", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(post.issueLabel || 'مقالة قصيرة', vW - padX, 150);

    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.font = '400 24px "IBM Plex Mono", monospace';
    ctx.fillText(`NO. ${editionStr}`, padX, 150);

    const fontSize = Math.round((vH > 1400 ? 68 : 56) * fontScaleFactor);
    const lineH = Math.round(fontSize * 1.66);
    ctx.font = `700 ${fontSize}px ${fontCanvasFamily}`;
    const lines = h.tokenizeAccentLines(ctx, contentText, vW - padX * 2 - 44);
    const startY = vH / 2 - ((lines.length - 1) * lineH) / 2;

    if (!centered) {
      ctx.fillStyle = accent;
      ctx.fillRect(vW - padX - 8, startY - fontSize + 8, 8, lines.length * lineH);
    }

    h.drawAccentRtlLines(
      ctx,
      lines,
      centered ? vW - padX : vW - padX - 36,
      startY,
      lineH,
      ink,
      accent,
      centered,
      vW / 2,
    );

    if (post.showReply && post.replyContent.trim()) {
      ctx.direction = 'rtl';
      ctx.textAlign = centered ? 'center' : 'right';
      ctx.fillStyle = muted;
      ctx.font = '400 32px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(
        post.replyContent.slice(0, 74),
        centered ? vW / 2 : vW - padX - 36,
        startY + lines.length * lineH + 30,
      );
    }

    ctx.strokeStyle = rule;
    ctx.beginPath();
    ctx.moveTo(padX, vH - 160);
    ctx.lineTo(vW - padX, vH - 160);
    ctx.stroke();

    if (post.showAvatar) {
      h.drawAvatarCircle(ctx, assets.avatarImg, vW - padX - 36, vH - 102, 34, profile.name, rule);
    }
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = ink;
    ctx.font = '600 30px "Readex Pro", sans-serif';
    ctx.fillText(profile.name, post.showAvatar ? vW - padX - 92 : vW - padX, vH - 104);
    ctx.fillStyle = muted;
    ctx.font = '400 24px "IBM Plex Sans Arabic", sans-serif';
    ctx.fillText(post.sourceLabel || displayTime, post.showAvatar ? vW - padX - 92 : vW - padX, vH - 72);
    return true;
  }

  // 12. VERIFIED EDITORIAL
  if (post.style === 'editorial') {
    h.applyEffectsOverlay();
    const isLight = !backdropMeta.isDark;
    const cardW = vW - padX * 2;
    const fontSize = Math.round((vH > 1400 ? 58 : 50) * fontScaleFactor);
    const lineH = Math.round(fontSize * 1.56);
    ctx.font = `600 ${fontSize}px ${fontCanvasFamily}`;
    const lines = h.tokenizeAccentLines(ctx, contentText, cardW - 110);
    const hasSub = post.showReply && Boolean(post.replyContent.trim());
    const cardH = Math.max(420, 260 + lines.length * lineH + (hasSub ? 84 : 0) + (post.showEngagement ? 76 : 0));

    ctx.save();
    ctx.translate(vW / 2, vH / 2);
    ctx.rotate(tiltRad);
    ctx.translate(-cardW / 2, -cardH / 2);

    ctx.fillStyle = isLight ? '#FFFFFF' : 'rgba(255,255,255,0.08)';
    h.drawRoundedRect(ctx, 0, 0, cardW, cardH, 40);
    ctx.fill();
    ctx.strokeStyle = isLight ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    if (post.showAvatar) {
      h.drawAvatarCircle(ctx, assets.avatarImg, cardW - 88, 92, 42, profile.name, 'rgba(0,0,0,0.1)');
    }
    const textCol = isLight ? '#141518' : '#F5F3EE';
    const mutedCol = isLight ? 'rgba(20,21,24,0.58)' : 'rgba(245,243,238,0.64)';
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = textCol;
    ctx.font = '700 34px "Readex Pro", sans-serif';
    ctx.fillText(profile.name, post.showAvatar ? cardW - 150 : cardW - 56, 86);
    ctx.fillStyle = mutedCol;
    ctx.font = '400 24px "IBM Plex Mono", monospace';
    ctx.direction = 'ltr';
    ctx.fillText(`@${profile.handle}`, post.showAvatar ? cardW - 150 : cardW - 56, 122);

    ctx.font = `600 ${fontSize}px ${fontCanvasFamily}`;
    h.drawAccentRtlLines(ctx, lines, cardW - 56, 210, lineH, textCol, accent, centered, cardW / 2);

    if (hasSub) {
      ctx.direction = 'rtl';
      ctx.textAlign = centered ? 'center' : 'right';
      ctx.fillStyle = mutedCol;
      ctx.font = '400 30px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(post.replyContent.slice(0, 74), centered ? cardW / 2 : cardW - 56, 210 + lines.length * lineH + 14);
    }

    if (post.showEngagement) {
      ctx.strokeStyle = isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.moveTo(56, cardH - 96);
      ctx.lineTo(cardW - 56, cardH - 96);
      ctx.stroke();
      ctx.fillStyle = mutedCol;
      ctx.font = '500 26px "IBM Plex Mono", monospace';
      ctx.direction = 'rtl';
      ctx.textAlign = 'right';
      ctx.fillText(
        `♥ ${formatCompactCount(eng.likes)}    💬 ${formatCompactCount(eng.replies)}    ↻ ${formatCompactCount(eng.reposts)}`,
        cardW - 56,
        cardH - 42,
      );
    }
    ctx.restore();
    return true;
  }

  // 13. PODCAST
  if (post.style === 'podcast') {
    if (assets.attachmentImg) {
      ctx.save();
      ctx.filter = 'blur(26px)';
      h.drawCoverImage(ctx, assets.attachmentImg, -30, -30, vW + 60, vH + 60, zoom);
      ctx.restore();
    }
    ctx.fillStyle = `rgba(10,12,16,${Math.min(0.84, scrimAlpha + 0.24)})`;
    ctx.fillRect(0, 0, vW, vH);
    h.applyEffectsOverlay();

    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255,255,255,0.86)';
    ctx.font = '600 30px "Readex Pro", sans-serif';
    ctx.fillText(post.podcastEpisode || 'الحلقة 014', vW - padX, 114);

    h.drawAvatarCircle(ctx, assets.avatarImg, vW / 2, vH * 0.34, 86, profile.name, 'rgba(255,255,255,0.3)');

    const fontSize = Math.round((vH > 1400 ? 60 : 52) * fontScaleFactor);
    const lineH = Math.round(fontSize * 1.54);
    ctx.font = `700 ${fontSize}px ${fontCanvasFamily}`;
    const lines = h.tokenizeAccentLines(ctx, contentText, vW - padX * 2);
    const textY = vH * 0.5;
    h.drawAccentRtlLines(ctx, lines, vW - padX, textY, lineH, '#FFFFFF', hlMeta.hex, centered, vW / 2);

    // Equalizer bars
    const eqY = textY + lines.length * lineH + 74;
    const heights = [40, 82, 112, 54, 96, 66, 120, 74, 48, 92, 62, 102, 52, 84];
    const totalW = heights.length * 22;
    heights.forEach((baseH, i) => {
      const anim = timeSec > 0 ? 0.45 + 0.55 * Math.abs(Math.sin(timeSec * 5 + i * 0.7)) : 1;
      const barH = baseH * anim;
      const bx = (vW - totalW) / 2 + i * 22;
      ctx.fillStyle = hlMeta.hex;
      h.drawRoundedRect(ctx, bx, eqY - barH / 2, 10, barH, 5);
      ctx.fill();
    });
    return true;
  }

  // 14. BREAKING
  if (post.style === 'breaking') {
    if (assets.attachmentImg) drawFilteredCover(assets.attachmentImg, 0, 0, vW, vH);
    const scrim = ctx.createLinearGradient(0, 0, 0, vH);
    scrim.addColorStop(0, 'rgba(10,11,14,0.45)');
    scrim.addColorStop(1, `rgba(10,11,14,${Math.min(0.94, scrimAlpha + 0.36)})`);
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, vW, vH);
    h.applyEffectsOverlay();

    ctx.fillStyle = '#B91C1C';
    h.drawRoundedRect(ctx, vW - padX - 210, 84, 210, 62, 14);
    ctx.fill();
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 30px "Readex Pro", sans-serif';
    ctx.fillText(post.breakingLabel || 'بيان خاص', vW - padX - 105, 126);

    const fontSize = Math.round((vH > 1400 ? 68 : 56) * fontScaleFactor);
    const lineH = Math.round(fontSize * 1.5);
    ctx.font = `700 ${fontSize}px ${fontCanvasFamily}`;
    const lines = h.tokenizeAccentLines(ctx, contentText, vW - padX * 2);
    const textY = vH - 280 - lines.length * lineH;
    h.drawAccentRtlLines(ctx, lines, vW - padX, textY, lineH, '#FFFFFF', hlMeta.hex, centered, vW / 2);
    return true;
  }

  // 15. QUOTE
  if (post.style === 'quote') {
    h.applyEffectsOverlay();
    ctx.direction = 'ltr';
    ctx.textAlign = centered ? 'center' : 'right';
    ctx.fillStyle = accent;
    ctx.font = '700 180px "Amiri", Georgia, serif';
    ctx.fillText('\u201C', centered ? vW / 2 : vW - padX, vH * 0.33);

    const fontSize = Math.round((vH > 1400 ? 72 : 58) * fontScaleFactor);
    const lineH = Math.round(fontSize * 1.58);
    ctx.font = `700 ${fontSize}px ${fontCanvasFamily}`;
    const lines = h.tokenizeAccentLines(ctx, contentText, vW - padX * 2);
    const startY = vH / 2 - ((lines.length - 1) * lineH) / 2 + 24;
    h.drawAccentRtlLines(ctx, lines, vW - padX, startY, lineH, backdropMeta.textColor, accent, centered, vW / 2);

    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = backdropMeta.textColor;
    ctx.font = '600 32px "Readex Pro", sans-serif';
    ctx.fillText(profile.name, vW - padX, vH - 110);
    ctx.textAlign = 'left';
    ctx.fillStyle = backdropMeta.mutedColor;
    ctx.font = '400 28px "IBM Plex Sans Arabic", sans-serif';
    ctx.fillText(post.sourceLabel || displayTime, padX, vH - 110);
    return true;
  }

  // 16. POLAROID
  if (post.style === 'polaroid') {
    h.applyEffectsOverlay();
    const frameW = Math.min(vW - 180, 820);
    const frameH = frameW + 250;
    ctx.save();
    ctx.translate(vW / 2, vH / 2);
    ctx.rotate(tiltRad);
    ctx.translate(-frameW / 2, -frameH / 2);

    ctx.fillStyle = '#FAF8F3';
    h.drawRoundedRect(ctx, 0, 0, frameW, frameH, 16);
    ctx.fill();

    if (assets.attachmentImg) {
      drawFilteredCover(assets.attachmentImg, 36, 36, frameW - 72, frameW - 72);
    }

    const fontSize = Math.round(38 * fontScaleFactor);
    ctx.font = `700 ${fontSize}px ${fontCanvasFamily}`;
    const lines = h.tokenizeAccentLines(ctx, contentText, frameW - 96);
    h.drawAccentRtlLines(
      ctx,
      lines.slice(0, 2),
      frameW - 48,
      frameW + 44,
      Math.round(fontSize * 1.45),
      '#1A1917',
      hlMeta.lightBgHex,
      centered,
      frameW / 2,
    );

    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#6B675E';
    ctx.font = '500 26px "IBM Plex Sans Arabic", sans-serif';
    ctx.fillText(profile.name, frameW - 48, frameH - 38);
    ctx.restore();
    return true;
  }

  return false;
}
