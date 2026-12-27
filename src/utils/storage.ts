import {
  DEFAULT_ENGAGEMENT,
  DEFAULT_PROFILE,
  SEED_POSTS,
  type PostItem,
  type Profile,
} from '../types/satr';

const PROFILE_KEY = 'satr_profile_v3';
const POSTS_KEY = 'satr_posts_v3';
const DRAFT_KEY = 'satr_draft_v3';

function normalizePost(raw: Partial<PostItem>): PostItem {
  const base = SEED_POSTS[0];
  return {
    ...base,
    ...raw,
    fontFamily: raw.fontFamily ?? 'editorial',
    fontScale: raw.fontScale ?? 'md',
    photoFilter: raw.photoFilter ?? 'normal',
    filmGrain: raw.filmGrain ?? false,
    frameBorder: raw.frameBorder ?? 'none',
    cardTilt: typeof raw.cardTilt === 'number' ? raw.cardTilt : 0,
    lockTime: raw.lockTime ?? '22:41',
    lockWallpaper: raw.lockWallpaper ?? 'titanium',
    breakingLabel: raw.breakingLabel ?? 'بيان خاص',
    podcastEpisode: raw.podcastEpisode ?? 'الحلقة 014',
    sourceLabel: raw.sourceLabel ?? '',
    customTimeLabel: raw.customTimeLabel ?? '',
    showEngagement: raw.showEngagement ?? false,
    engagement: raw.engagement ? { ...DEFAULT_ENGAGEMENT, ...raw.engagement } : { ...DEFAULT_ENGAGEMENT },
  };
}

export function loadProfile(): Profile {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<Profile>;
    return {
      ...DEFAULT_PROFILE,
      ...parsed,
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile: Profile): void {
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadPosts(): PostItem[] {
  try {
    const raw = window.localStorage.getItem(POSTS_KEY);
    if (!raw) return SEED_POSTS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return SEED_POSTS;
    return parsed.map((item) => normalizePost(item as Partial<PostItem>));
  } catch {
    return SEED_POSTS;
  }
}

export function savePosts(posts: PostItem[]): void {
  try {
    window.localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadDraft(): PostItem | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    return normalizePost(JSON.parse(raw) as Partial<PostItem>);
  } catch {
    return null;
  }
}

export function saveDraft(draft: PostItem): void {
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function readImageAsDataUrl(file: File, maxDimension = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('تعذّرت قراءة ملف الصورة.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('ملف الصورة غير صالح.'));
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(result);
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}
