import { useState } from 'react';
import { buildInitials } from '../utils/postUtils';

interface AvatarImgProps {
  src: string;
  name: string;
  className?: string;
  fallbackClassName?: string;
}

export function AvatarImg({ src, name, className = '', fallbackClassName = '' }: AvatarImgProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={name}
        className={`flex items-center justify-center bg-[#1D4ED8]/10 text-[#1D4ED8] font-display font-semibold select-none ${className} ${fallbackClassName}`}
      >
        {buildInitials(name)}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
