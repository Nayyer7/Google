import {
  BACKDROP_OPTIONS,
  FONT_FAMILY_OPTIONS,
  FONT_SCALE_OPTIONS,
  FORMAT_OPTIONS,
  HIGHLIGHT_OPTIONS,
  IPHONE_WALLPAPERS,
  PHOTO_FILTER_OPTIONS,
  PRESET_ATTACHMENTS,
  type PostItem,
  type Profile,
} from '../types/satr';
import { renderExtraTemplateToCanvas } from './exportExtraTemplates';
import {
  buildInitials,
  formatArabicDayDate,
  formatEditionNumber,
  isTrailingPunctuation,
  parseHighlightSegments,
} from './postUtils';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  zoom = 1,
) {
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) / 2;
  }

  if (zoom > 1) {
    const nw = sw / zoom;
    const nh = sh / zoom;
    sx += (sw - nw) / 2;
    sy += (sh - nh) / 2;
    sw = nw;
    sh = nh;
  }

  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function drawAvatarCircle(
  ctx: CanvasRenderingContext2D,
  avatarImg: HTMLImageElement | null,
  cx: number,
  cy: number,
  radius: number,
  name: string,
  ringColor: string,
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  if (avatarImg) {
    drawCoverImage(ctx, avatarImg, cx - radius, cy - radius, radius * 2, radius * 2);
  } else {
    ctx.fillStyle = '#1D4ED8';
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${Math.round(radius * 0.72)}px "Readex Pro", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(buildInitials(name), cx, cy + 2);
  }
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = ringColor;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawVerifiedBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  fillHex: string,
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = fillHex;
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = Math.max(2, radius * 0.22);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - radius * 0.42, cy + radius * 0.04);
  ctx.lineTo(cx - radius * 0.1, cy + radius * 0.34);
  ctx.lineTo(cx + radius * 0.46, cy - radius * 0.28);
  ctx.stroke();
  ctx.restore();
}

interface AccentWord {
  word: string;
  accented: boolean;
  gluedToPrev?: boolean;
}

function tokenizeAccentLines(
  ctx: CanvasRenderingContext2D,
  raw: string,
  maxWidth: number,
): AccentWord[][] {
  const words: AccentWord[] = [];
  const paragraphs = raw.split('\n');
  for (let p = 0; p < paragraphs.length; p++) {
    const segs = parseHighlightSegments(paragraphs[p]);
    for (const seg of segs) {
      const parts = seg.text.split(/\s+/).filter(Boolean);
      for (const word of parts) {
        const isPunct = isTrailingPunctuation(word);
        if (isPunct && words.length > 0 && !words[words.length - 1].accented) {
          words[words.length - 1].word += word;
        } else {
          words.push({
            word,
            accented: seg.highlighted,
            gluedToPrev: isPunct && words.length > 0,
          });
        }
      }
    }
    if (p < paragraphs.length - 1) {
      words.push({ word: '\n', accented: false });
    }
  }

  const lines: AccentWord[][] = [];
  let current: AccentWord[] = [];
  for (const token of words) {
    if (token.word === '\n') {
      lines.push(current);
      current = [];
      continue;
    }
    const candidateStr = [...current.map((t) => t.word), token.word].join(' ');
    if (current.length > 0 && !token.gluedToPrev && ctx.measureText(candidateStr).width > maxWidth) {
      lines.push(current);
      current = [token];
    } else {
      current.push(token);
    }
  }
  if (current.length > 0) lines.push(current);
  return lines;
}

function drawAccentRtlLines(
  ctx: CanvasRenderingContext2D,
  lines: AccentWord[][],
  rightX: number,
  startY: number,
  lineHeight: number,
  textColor: string,
  accentColor: string,
  centered = false,
  centerX = 540,
) {
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  const spaceW = ctx.measureText(' ').width;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const baselineY = startY + i * lineHeight;
    const widths = line.map((t) => ctx.measureText(t.word).width);

    let totalW = 0;
    for (let j = 0; j < line.length; j++) {
      totalW += widths[j];
      if (j < line.length - 1) {
        totalW += line[j + 1].gluedToPrev ? 2 : spaceW;
      }
    }

    let cursorRight = centered ? centerX + totalW / 2 : rightX;
    for (let j = 0; j < line.length; j++) {
      const token = line[j];
      const w = widths[j];

      ctx.fillStyle = token.accented ? accentColor : textColor;
      ctx.fillText(token.word, cursorRight, baselineY);

      if (token.accented) {
        ctx.save();
        ctx.strokeStyle = `${accentColor}99`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(cursorRight, baselineY + 14);
        ctx.lineTo(cursorRight - w, baselineY + 14);
        ctx.stroke();
        ctx.restore();
      }

      const gapAfter = j < line.length - 1 && line[j + 1].gluedToPrev ? 2 : spaceW;
      cursorRight -= w + gapAfter;
    }
  }
}

function drawAuthorFooter(
  ctx: CanvasRenderingContext2D,
  profile: Profile,
  post: PostItem,
  avatarImg: HTMLImageElement | null,
  vW: number,
  footerY: number,
  padX: number,
  textCol: string,
  mutedCol: string,
  ruleCol: string,
  isDark: boolean,
  centered: boolean,
) {
  const ruleY = footerY - 64;
  ctx.strokeStyle = ruleCol;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, ruleY);
  ctx.lineTo(vW - padX, ruleY);
  ctx.stroke();

  const dateLabel = formatArabicDayDate(post.createdAt);
  const badgeFill =
    profile.badge === 'gold'
      ? '#B45309'
      : profile.badge === 'ink'
      ? isDark
        ? '#B45309'
        : '#141518'
      : '#1D4ED8';

  if (centered) {
    ctx.direction = 'rtl';
    ctx.font = '600 32px "Readex Pro", sans-serif';
    const nameW = ctx.measureText(profile.name).width;
    const avatarSpace = post.showAvatar ? 88 : 0;
    const totalW = avatarSpace + nameW + (profile.badge !== 'none' ? 38 : 0);
    const blockRight = vW / 2 + totalW / 2;

    if (post.showAvatar) {
      drawAvatarCircle(
        ctx,
        avatarImg,
        blockRight - 34,
        footerY,
        34,
        profile.name,
        isDark ? 'rgba(255,255,255,0.34)' : 'rgba(0,0,0,0.16)',
      );
    }

    const nameRight = blockRight - avatarSpace;
    ctx.fillStyle = textCol;
    ctx.textAlign = 'right';
    ctx.fillText(profile.name, nameRight, footerY - 4);
    if (profile.badge !== 'none') {
      drawVerifiedBadge(ctx, nameRight - nameW - 22, footerY - 14, 13, badgeFill);
    }

    ctx.direction = 'ltr';
    ctx.fillStyle = mutedCol;
    ctx.font = '400 24px "IBM Plex Mono", monospace';
    ctx.fillText(`@${profile.handle}`, nameRight, footerY + 28);
    return;
  }

  // Right-aligned author + left date
  const rightX = vW - padX;
  if (post.showAvatar) {
    drawAvatarCircle(
      ctx,
      avatarImg,
      rightX - 36,
      footerY,
      36,
      profile.name,
      isDark ? 'rgba(255,255,255,0.34)' : 'rgba(0,0,0,0.16)',
    );
  }
  const textX = post.showAvatar ? rightX - 94 : rightX;
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.fillStyle = textCol;
  ctx.font = '600 32px "Readex Pro", sans-serif';
  const nameW = ctx.measureText(profile.name).width;
  ctx.fillText(profile.name, textX, footerY - 4);
  if (profile.badge !== 'none') {
    drawVerifiedBadge(ctx, textX - nameW - 22, footerY - 14, 13, badgeFill);
  }
  ctx.direction = 'ltr';
  ctx.fillStyle = mutedCol;
  ctx.font = '400 24px "IBM Plex Mono", monospace';
  ctx.fillText(`@${profile.handle}`, textX, footerY + 28);

  if (post.showTimestamp) {
    ctx.direction = 'rtl';
    ctx.textAlign = 'left';
    ctx.fillStyle = mutedCol;
    ctx.font = '400 26px "IBM Plex Sans Arabic", sans-serif';
    ctx.fillText(dateLabel, padX, footerY + 8);
  }
}

export async function renderFrameToCanvas(
  canvas: HTMLCanvasElement,
  post: PostItem,
  profile: Profile,
  assets: { avatarImg: HTMLImageElement | null; attachmentImg: HTMLImageElement | null },
  timeSec = 0,
  totalSec = 5,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const W = canvas.width;
  const H = canvas.height;
  const scale = W / 1080;

  const backdropMeta = BACKDROP_OPTIONS.find((b) => b.id === post.backdrop) ?? BACKDROP_OPTIONS[0];
  const hlMeta = HIGHLIGHT_OPTIONS.find((h) => h.id === post.highlightColor) ?? HIGHLIGHT_OPTIONS[0];
  const fontMeta = FONT_FAMILY_OPTIONS.find((f) => f.id === post.fontFamily) ?? FONT_FAMILY_OPTIONS[0];
  const scaleMeta = FONT_SCALE_OPTIONS.find((s) => s.id === post.fontScale) ?? FONT_SCALE_OPTIONS[1];
  const filterMeta = PHOTO_FILTER_OPTIONS.find((f) => f.id === post.photoFilter) ?? PHOTO_FILTER_OPTIONS[0];
  const effectiveMark = profile.platformMark.trim() || 'سَطْر';
  const editionStr = formatEditionNumber(post.editionNumber);
  const dateLabel = post.customTimeLabel.trim() || formatArabicDayDate(post.createdAt);
  const progress = Math.min(1, Math.max(0, timeSec / totalSec));
  const zoom = timeSec > 0 ? 1 + progress * 0.06 : 1;
  const scrimAlpha = Math.min(0.88, Math.max(0.22, post.overlayStrength / 100));
  const centered = post.textAlign === 'center';
  const contentText =
    post.content.trim() || 'الأشياء التي تدوم لا تُصنع تحت *الضجيج*، بل في ساعات *الهدوء الطويلة*.';

  const vW = 1080;
  const vH = H / scale;
  const padX = 86;

  ctx.save();
  ctx.scale(scale, scale);

  const applyEffectsOverlay = () => {
    if (post.filmGrain) {
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      for (let gx = 0; gx < vW; gx += 18) {
        for (let gy = 0; gy < vH; gy += 18) {
          if ((gx * 7 + gy * 13) % 5 === 0) ctx.fillRect(gx, gy, 2, 2);
        }
      }
      ctx.restore();
    }
    if (post.frameBorder !== 'none') {
      const isLight =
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
      ctx.save();
      ctx.strokeStyle = isLight ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.26)';
      ctx.lineWidth = 2.5;
      drawRoundedRect(ctx, 28, 28, vW - 56, vH - 56, 36);
      ctx.stroke();
      if (post.frameBorder === 'double') {
        ctx.strokeStyle = isLight ? 'rgba(0,0,0,0.14)' : 'rgba(255,255,255,0.18)';
        ctx.lineWidth = 1.5;
        drawRoundedRect(ctx, 40, 40, vW - 80, vH - 80, 30);
        ctx.stroke();
      }
      ctx.restore();
    }
  };

  // Base gradient background
  const baseGrad = ctx.createLinearGradient(0, 0, 0, vH);
  baseGrad.addColorStop(0, backdropMeta.gradientStart);
  baseGrad.addColorStop(1, backdropMeta.gradientEnd);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, vW, vH);

  // Dispatch extra 6 templates (lockscreen, editorial, podcast, breaking, quote, polaroid)
  const handled = renderExtraTemplateToCanvas(
    ctx,
    post,
    profile,
    assets,
    {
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
      fontCanvasFamily: fontMeta.canvasFamily,
      fontScaleFactor: scaleMeta.factor,
      photoFilterCss: filterMeta.css,
    },
    {
      drawRoundedRect,
      drawCoverImage,
      drawAvatarCircle,
      drawVerifiedBadge,
      tokenizeAccentLines,
      drawAccentRtlLines,
      applyEffectsOverlay,
    },
  );
  if (handled) {
    ctx.restore();
    return;
  }

  // Apply filter & effects helper for core 6 templates
  const drawFilteredCover = (
    img: HTMLImageElement,
    x: number,
    y: number,
    w: number,
    h: number,
  ) => {
    ctx.save();
    ctx.filter = filterMeta.css;
    drawCoverImage(ctx, img, x, y, w, h, zoom);
    ctx.restore();
  };

  // 1. CINEMA POSTER
  if (post.style === 'poster') {
    if (assets.attachmentImg) {
      drawFilteredCover(assets.attachmentImg, 0, 0, vW, vH);
    }
    const scrim = ctx.createLinearGradient(0, 0, 0, vH);
    scrim.addColorStop(0, `rgba(8,9,12,${Math.min(0.78, scrimAlpha * 0.9)})`);
    scrim.addColorStop(0.45, `rgba(8,9,12,${scrimAlpha * 0.65})`);
    scrim.addColorStop(1, `rgba(8,9,12,${Math.min(0.95, scrimAlpha + 0.34)})`);
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, vW, vH);
    applyEffectsOverlay();

    // Top archival masthead
    ctx.direction = 'rtl';
    ctx.fillStyle = '#FAF8F3';
    ctx.textAlign = 'right';
    ctx.font = '700 54px "Amiri", Georgia, serif';
    ctx.fillText(effectiveMark, vW - padX, 118);

    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(250,248,243,0.78)';
    ctx.font = '400 26px "IBM Plex Sans Arabic", sans-serif';
    const metaRight = [post.issueLabel, post.showEdition ? `NO. ${editionStr}` : '']
      .filter(Boolean)
      .join('  ·  ');
    ctx.fillText(metaRight, padX, 114);

    ctx.strokeStyle = 'rgba(250,248,243,0.24)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padX, 148);
    ctx.lineTo(vW - padX, 148);
    ctx.stroke();

    // Statement near bottom
    const fontSize = vH > 1400 ? 74 : 62;
    const lineH = Math.round(fontSize * 1.56);
    ctx.font = `700 ${fontSize}px "Amiri", Georgia, serif`;
    const lines = tokenizeAccentLines(ctx, contentText, vW - padX * 2);
    const hasSub = post.showReply && Boolean(post.replyContent.trim());
    const footerY = vH - 112;
    const subY = footerY - 122;
    const textBottom = hasSub ? subY - 72 : footerY - 134;
    const textStartY = textBottom - (lines.length - 1) * lineH;

    drawAccentRtlLines(
      ctx,
      lines,
      vW - padX,
      textStartY,
      lineH,
      '#FAF8F3',
      hlMeta.hex,
      centered,
      vW / 2,
    );

    if (hasSub) {
      ctx.direction = 'rtl';
      ctx.textAlign = centered ? 'center' : 'right';
      ctx.fillStyle = 'rgba(250,248,243,0.78)';
      ctx.font = '400 32px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(post.replyContent.slice(0, 74), centered ? vW / 2 : vW - padX, subY);
    }

    drawAuthorFooter(
      ctx,
      profile,
      post,
      assets.avatarImg,
      vW,
      footerY,
      padX,
      '#FAF8F3',
      'rgba(250,248,243,0.68)',
      'rgba(250,248,243,0.22)',
      true,
      centered,
    );
    ctx.restore();
    return;
  }

  // 2. MAGAZINE COVER
  if (post.style === 'magazine') {
    if (assets.attachmentImg) {
      drawFilteredCover(assets.attachmentImg, 0, 0, vW, vH);
    }
    const scrim = ctx.createLinearGradient(0, 0, 0, vH);
    scrim.addColorStop(0, `rgba(16,13,10,${Math.min(0.84, scrimAlpha + 0.16)})`);
    scrim.addColorStop(0.42, `rgba(16,13,10,${scrimAlpha * 0.3})`);
    scrim.addColorStop(1, `rgba(16,13,10,${Math.min(0.95, scrimAlpha + 0.36)})`);
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, vW, vH);
    applyEffectsOverlay();

    // Top metadata line
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padX, 126);
    ctx.lineTo(vW - padX, 126);
    ctx.stroke();

    if (post.showEdition) {
      ctx.fillStyle = 'rgba(250,248,243,0.82)';
      ctx.font = '500 24px "IBM Plex Mono", monospace';
      ctx.direction = 'ltr';
      ctx.textAlign = 'left';
      ctx.fillText(`NO. ${editionStr}`, padX, 102);
    }

    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(250,248,243,0.85)';
    ctx.font = '400 26px "IBM Plex Sans Arabic", sans-serif';
    ctx.fillText(post.issueLabel || 'العدد الخاص', vW - padX, 102);

    // Giant masthead
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FAF8F3';
    ctx.font = `700 ${vH > 1400 ? 180 : 144}px "Amiri", Georgia, serif`;
    ctx.fillText(effectiveMark, vW / 2, vH > 1400 ? 352 : 308);

    // Headline
    const fontSize = vH > 1400 ? 68 : 58;
    const lineH = Math.round(fontSize * 1.54);
    ctx.font = `700 ${fontSize}px "Amiri", Georgia, serif`;
    const lines = tokenizeAccentLines(ctx, contentText, vW - padX * 2);
    const hasSub = post.showReply && Boolean(post.replyContent.trim());
    const footerY = vH - 112;
    const subY = footerY - 122;
    const textBottom = hasSub ? subY - 72 : footerY - 134;
    const textStartY = textBottom - (lines.length - 1) * lineH;

    // Topic kicker
    ctx.direction = 'rtl';
    ctx.textAlign = centered ? 'center' : 'right';
    ctx.fillStyle = hlMeta.hex;
    ctx.font = '600 28px "Readex Pro", sans-serif';
    ctx.fillText(post.topic, centered ? vW / 2 : vW - padX, textStartY - 68);

    ctx.font = `700 ${fontSize}px "Amiri", Georgia, serif`;
    drawAccentRtlLines(
      ctx,
      lines,
      vW - padX,
      textStartY,
      lineH,
      '#FAF8F3',
      hlMeta.hex,
      centered,
      vW / 2,
    );

    if (hasSub) {
      ctx.direction = 'rtl';
      ctx.textAlign = centered ? 'center' : 'right';
      ctx.fillStyle = 'rgba(250,248,243,0.8)';
      ctx.font = '400 30px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(post.replyContent.slice(0, 74), centered ? vW / 2 : vW - padX, subY);
    }

    drawAuthorFooter(
      ctx,
      profile,
      post,
      assets.avatarImg,
      vW,
      footerY,
      padX,
      '#FAF8F3',
      'rgba(250,248,243,0.68)',
      'rgba(250,248,243,0.24)',
      true,
      false,
    );
    ctx.restore();
    return;
  }

  // 3. GALLERY PLAQUE
  if (post.style === 'gallery') {
    applyEffectsOverlay();
    const accent = backdropMeta.isDark ? hlMeta.hex : hlMeta.lightBgHex;
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = backdropMeta.textColor;
    ctx.font = '600 32px "Readex Pro", sans-serif';
    ctx.fillText(effectiveMark, vW - padX, 112);

    if (post.showEdition) {
      ctx.direction = 'ltr';
      ctx.textAlign = 'left';
      ctx.fillStyle = backdropMeta.mutedColor;
      ctx.font = '400 24px "IBM Plex Mono", monospace';
      ctx.fillText(`PLATE ${editionStr}`, padX, 110);
    }

    // Inset photograph
    const imgY = 166;
    const imgH = Math.round(vH * 0.48);
    ctx.save();
    drawRoundedRect(ctx, padX, imgY, vW - padX * 2, imgH, 14);
    ctx.clip();
    if (assets.attachmentImg) {
      drawFilteredCover(assets.attachmentImg, padX, imgY, vW - padX * 2, imgH);
    } else {
      ctx.fillStyle = backdropMeta.isDark ? '#25262B' : '#E2DFD7';
      ctx.fillRect(padX, imgY, vW - padX * 2, imgH);
    }
    ctx.restore();

    // Caption under photo
    const fontSize = vH > 1400 ? 58 : 48;
    const lineH = Math.round(fontSize * 1.56);
    ctx.font = `700 ${fontSize}px "Amiri", Georgia, serif`;
    const lines = tokenizeAccentLines(ctx, contentText, vW - padX * 2);
    const captionTop = imgY + imgH + 104;
    drawAccentRtlLines(
      ctx,
      lines,
      vW - padX,
      captionTop,
      lineH,
      backdropMeta.textColor,
      accent,
      centered,
      vW / 2,
    );

    if (post.showReply && post.replyContent.trim()) {
      ctx.direction = 'rtl';
      ctx.textAlign = centered ? 'center' : 'right';
      ctx.fillStyle = backdropMeta.mutedColor;
      ctx.font = '400 30px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(
        post.replyContent.slice(0, 72),
        centered ? vW / 2 : vW - padX,
        captionTop + lines.length * lineH + 14,
      );
    }

    // Bottom museum signature line
    const footY = vH - 96;
    ctx.strokeStyle = backdropMeta.ruleColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padX, footY - 48);
    ctx.lineTo(vW - padX, footY - 48);
    ctx.stroke();

    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = backdropMeta.textColor;
    ctx.font = '600 28px "Readex Pro", sans-serif';
    ctx.fillText(profile.name, vW - padX, footY);

    ctx.textAlign = 'left';
    ctx.fillStyle = backdropMeta.mutedColor;
    ctx.font = '400 24px "IBM Plex Mono", monospace';
    ctx.fillText(post.issueLabel || dateLabel, padX, footY);
    ctx.restore();
    return;
  }

  // 4. CINEMA WIDESCREEN
  if (post.style === 'cinema') {
    ctx.fillStyle = '#050608';
    ctx.fillRect(0, 0, vW, vH);
    applyEffectsOverlay();

    ctx.direction = 'ltr';
    ctx.fillStyle = 'rgba(255,255,255,0.58)';
    ctx.font = '400 24px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('35MM · 24 FPS', padX, 110);
    ctx.textAlign = 'right';
    ctx.fillText(post.cinemaTimecode || '01:42:19', vW - padX, 110);

    const frameW = vW - padX * 2;
    const frameH = Math.round(frameW * 0.625);
    const frameY = Math.round((vH - frameH) * 0.36);

    ctx.save();
    drawRoundedRect(ctx, padX, frameY, frameW, frameH, 8);
    ctx.clip();
    if (assets.attachmentImg) {
      drawFilteredCover(assets.attachmentImg, padX, frameY, frameW, frameH);
    } else {
      ctx.fillStyle = '#11141C';
      ctx.fillRect(padX, frameY, frameW, frameH);
    }
    const fScrim = ctx.createLinearGradient(0, frameY, 0, frameY + frameH);
    fScrim.addColorStop(0, 'rgba(0,0,0,0.22)');
    fScrim.addColorStop(1, 'rgba(0,0,0,0.72)');
    ctx.fillStyle = fScrim;
    ctx.fillRect(padX, frameY, frameW, frameH);
    ctx.restore();

    const fontSize = vH > 1400 ? 64 : 54;
    const lineH = Math.round(fontSize * 1.56);
    ctx.font = `700 ${fontSize}px "Amiri", Georgia, serif`;
    const lines = tokenizeAccentLines(ctx, contentText, frameW - 40);
    const subStart = frameY + frameH + 108;

    drawAccentRtlLines(
      ctx,
      lines,
      vW - padX,
      subStart,
      lineH,
      '#FAF8F3',
      hlMeta.hex,
      centered,
      vW / 2,
    );

    if (post.showReply && post.replyContent.trim()) {
      ctx.direction = 'rtl';
      ctx.textAlign = centered ? 'center' : 'right';
      ctx.fillStyle = 'rgba(255,255,255,0.62)';
      ctx.font = '400 30px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(
        post.replyContent.slice(0, 74),
        centered ? vW / 2 : vW - padX,
        subStart + lines.length * lineH + 18,
      );
    }

    drawAuthorFooter(
      ctx,
      profile,
      post,
      assets.avatarImg,
      vW,
      vH - 110,
      padX,
      '#F5F3EE',
      'rgba(245,243,238,0.56)',
      'rgba(245,243,238,0.16)',
      true,
      false,
    );
    ctx.restore();
    return;
  }

  // 5. MONOLOGUE (Pure typography statement)
  if (post.style === 'monologue') {
    applyEffectsOverlay();
    const accent = backdropMeta.isDark ? hlMeta.hex : hlMeta.lightBgHex;

    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = backdropMeta.textColor;
    ctx.font = '700 54px "Amiri", Georgia, serif';
    ctx.fillText(effectiveMark, vW - padX, 124);

    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.fillStyle = backdropMeta.mutedColor;
    ctx.font = '400 26px "IBM Plex Mono", monospace';
    ctx.fillText(post.showEdition ? `NO. ${editionStr}` : post.issueLabel, padX, 118);

    const fontSize = vH > 1400 ? 78 : 66;
    const lineH = Math.round(fontSize * 1.62);
    ctx.font = `700 ${fontSize}px "Amiri", Georgia, serif`;
    const lines = tokenizeAccentLines(ctx, contentText, vW - padX * 2);
    const hasSub = post.showReply && Boolean(post.replyContent.trim());
    const totalH = lines.length * lineH + (hasSub ? 78 : 0);
    const startY = vH / 2 - totalH / 2 + 24;

    // Quiet hairline accent bar above text
    ctx.fillStyle = accent;
    drawRoundedRect(ctx, centered ? vW / 2 - 48 : vW - padX - 96, startY - 92, 96, 5, 3);
    ctx.fill();

    drawAccentRtlLines(
      ctx,
      lines,
      vW - padX,
      startY,
      lineH,
      backdropMeta.textColor,
      accent,
      centered,
      vW / 2,
    );

    if (hasSub) {
      ctx.direction = 'rtl';
      ctx.textAlign = centered ? 'center' : 'right';
      ctx.fillStyle = backdropMeta.mutedColor;
      ctx.font = '400 32px "IBM Plex Sans Arabic", sans-serif';
      ctx.fillText(
        post.replyContent.slice(0, 74),
        centered ? vW / 2 : vW - padX,
        startY + lines.length * lineH + 18,
      );
    }

    drawAuthorFooter(
      ctx,
      profile,
      post,
      assets.avatarImg,
      vW,
      vH - 112,
      padX,
      backdropMeta.textColor,
      backdropMeta.mutedColor,
      backdropMeta.ruleColor,
      backdropMeta.isDark,
      centered,
    );
    ctx.restore();
    return;
  }

  // 6. SPOTLIGHT (Top photograph + lower editorial statement)
  const topH = Math.round(vH * 0.46);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, vW, topH);
  ctx.clip();
  if (assets.attachmentImg || assets.avatarImg) {
    drawCoverImage(ctx, (assets.attachmentImg || assets.avatarImg)!, 0, 0, vW, topH, zoom);
  }
  const topScrim = ctx.createLinearGradient(0, 0, 0, topH);
  topScrim.addColorStop(0, 'rgba(0,0,0,0.48)');
  topScrim.addColorStop(1, 'rgba(0,0,0,0.2)');
  ctx.fillStyle = topScrim;
  ctx.fillRect(0, 0, vW, topH);
  ctx.restore();

  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#FAF8F3';
  ctx.font = '700 50px "Amiri", Georgia, serif';
  ctx.fillText(effectiveMark, vW - padX, 112);

  if (post.showEdition) {
    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.font = '400 26px "IBM Plex Mono", monospace';
    ctx.fillText(`NO. ${editionStr}`, padX, 108);
  }

  const accent = backdropMeta.isDark ? hlMeta.hex : hlMeta.lightBgHex;
  const contentTop = topH + 126;

  if (post.issueLabel) {
    ctx.direction = 'rtl';
    ctx.textAlign = centered ? 'center' : 'right';
    ctx.fillStyle = accent;
    ctx.font = '600 28px "Readex Pro", sans-serif';
    ctx.fillText(post.issueLabel, centered ? vW / 2 : vW - padX, contentTop - 48);
  }

  const fontSize = vH > 1400 ? 64 : 52;
  const lineH = Math.round(fontSize * 1.54);
  ctx.font = `700 ${fontSize}px "Amiri", Georgia, serif`;
  const lines = tokenizeAccentLines(ctx, contentText, vW - padX * 2);
  drawAccentRtlLines(
    ctx,
    lines,
    vW - padX,
    contentTop + 18,
    lineH,
    backdropMeta.textColor,
    accent,
    centered,
    vW / 2,
  );

  if (post.showReply && post.replyContent.trim()) {
    ctx.direction = 'rtl';
    ctx.textAlign = centered ? 'center' : 'right';
    ctx.fillStyle = backdropMeta.mutedColor;
    ctx.font = '400 30px "IBM Plex Sans Arabic", sans-serif';
    ctx.fillText(
      post.replyContent.slice(0, 72),
      centered ? vW / 2 : vW - padX,
      contentTop + lines.length * lineH + 34,
    );
  }

  drawAuthorFooter(
    ctx,
    profile,
    post,
    assets.avatarImg,
    vW,
    vH - 112,
    padX,
    backdropMeta.textColor,
    backdropMeta.mutedColor,
    backdropMeta.ruleColor,
    backdropMeta.isDark,
    centered,
  );
  ctx.restore();
}

function resolveExportPhotoUrl(post: PostItem): string {
  if (post.style === 'lockscreen' && (post.lockWallpaper || 'titanium') !== 'photo') {
    const wp = IPHONE_WALLPAPERS.find((w) => w.id === (post.lockWallpaper || 'titanium'));
    return wp?.url || IPHONE_WALLPAPERS[0].url;
  }
  if (post.attachmentUrl) return post.attachmentUrl;
  if (post.style === 'poster' || post.style === 'lockscreen' || post.style === 'spotify') {
    return PRESET_ATTACHMENTS[0].url;
  }
  if (post.style === 'magazine' || post.style === 'gallery') return PRESET_ATTACHMENTS[1].url;
  if (post.style === 'cinema' || post.style === 'breaking') return PRESET_ATTACHMENTS[2].url;
  if (post.style === 'podcast') return PRESET_ATTACHMENTS[3].url;
  if (post.style === 'polaroid' || post.style === 'spotlight') return PRESET_ATTACHMENTS[4].url;
  return '';
}

export async function downloadPostCardPng(post: PostItem, profile: Profile): Promise<string> {
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  const formatMeta = FORMAT_OPTIONS.find((f) => f.id === post.format) ?? FORMAT_OPTIONS[0];
  const canvas = document.createElement('canvas');
  canvas.width = formatMeta.width;
  canvas.height = formatMeta.height;

  const [avatarImg, attachmentImg] = await Promise.all([
    loadImage(profile.avatarUrl),
    loadImage(resolveExportPhotoUrl(post)),
  ]);

  await renderFrameToCanvas(canvas, post, profile, { avatarImg, attachmentImg }, 0, 5);

  const filename = `satr-${post.style}-${formatEditionNumber(post.editionNumber)}.png`;
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return filename;
}

export async function exportReelVideoWebm(
  post: PostItem,
  profile: Profile,
  durationSec = 5,
): Promise<string> {
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  const formatMeta = FORMAT_OPTIONS.find((f) => f.id === post.format) ?? FORMAT_OPTIONS[0];
  const canvas = document.createElement('canvas');
  canvas.width = formatMeta.width;
  canvas.height = formatMeta.height;

  const [avatarImg, attachmentImg] = await Promise.all([
    loadImage(profile.avatarUrl),
    loadImage(resolveExportPhotoUrl(post)),
  ]);

  if (typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
    return downloadPostCardPng(post, profile);
  }

  const stream = canvas.captureStream(30);
  const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : 'video/webm';
  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 4_500_000 });
  const chunks: Blob[] = [];

  return new Promise((resolve, reject) => {
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };
    recorder.onerror = () => reject(new Error('تعذّر تسجيل الفيديو.'));
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType });
      const url = URL.createObjectURL(blob);
      const filename = `satr-reel-${post.style}-${formatEditionNumber(post.editionNumber)}.webm`;
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      resolve(filename);
    };

    recorder.start();
    const start = performance.now();
    const tick = async (now: number) => {
      const elapsed = (now - start) / 1000;
      await renderFrameToCanvas(
        canvas,
        post,
        profile,
        { avatarImg, attachmentImg },
        Math.max(0.01, Math.min(elapsed, durationSec)),
        durationSec,
      );
      if (elapsed < durationSec) {
        requestAnimationFrame(tick);
      } else {
        recorder.stop();
      }
    };
    requestAnimationFrame(tick);
  });
}
