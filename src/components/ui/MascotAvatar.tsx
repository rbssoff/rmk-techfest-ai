import { useState } from 'react';

const MASCOT_ASSET_PATH = '/src/assets/images/techfest_mascot_robot_1797003310099.jpg';

interface MascotAvatarProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<MascotAvatarProps['size']>, string> = {
  sm: 'h-12 w-12 rounded-xl',
  md: 'h-20 w-20 rounded-2xl',
  lg: 'h-24 w-24 rounded-2xl',
};

/**
 * Displays the RMK TECHFEST white & lavender-faced chibi robot mascot
 * framed inside a champagne-gold illuminated medallion with an exact-color SVG fallback.
 */
export function MascotAvatar({ size = 'md', className = '' }: MascotAvatarProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div
      className={`relative shrink-0 overflow-hidden border border-[#FCE297]/65 bg-[#F3E5D0] p-[2px] shadow-[0_0_24px_rgba(252,226,151,0.24)] ${SIZE_CLASSES[size]} ${className}`}
    >
      <div className="h-full w-full overflow-hidden rounded-[inherit]">
        {!imageFailed ? (
          <img
            src={MASCOT_ASSET_PATH}
            alt="RMK TECHFEST smiling white robot mascot with lavender digital face"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover object-center scale-110"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-2">
            <MascotMiniMark className="h-full w-full" />
          </div>
        )}
      </div>
    </div>
  );
}

interface MascotMiniMarkProps {
  className?: string;
}

/**
 * Compact inline vector representation preserving the exact mascot palette:
 * pearl-white rounded head, lavender-purple screen face, happy eyes/smile, and cyan ear/antenna accents.
 */
export function MascotMiniMark({ className = 'h-6 w-6' }: MascotMiniMarkProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <line x1="24" y1="7" x2="24" y2="12" stroke="#EDE7E4" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="24" cy="6" r="2.6" fill="#7CECF4" />

      <rect x="4" y="21" width="5" height="10" rx="2.5" fill="#FAF8F6" stroke="#DDD4D1" strokeWidth="1" />
      <line x1="5.2" y1="23.5" x2="5.2" y2="28.5" stroke="#6CE7F0" strokeWidth="1.6" strokeLinecap="round" />
      <rect x="39" y="21" width="5" height="10" rx="2.5" fill="#FAF8F6" stroke="#DDD4D1" strokeWidth="1" />
      <line x1="42.8" y1="23.5" x2="42.8" y2="28.5" stroke="#6CE7F0" strokeWidth="1.6" strokeLinecap="round" />

      <rect x="8" y="12" width="32" height="28" rx="13" fill="#FAF8F6" stroke="#DDD4D1" strokeWidth="1.4" />
      <rect x="12" y="16.5" width="24" height="19" rx="8.5" fill="#9E7CE0" />

      <path
        d="M16.8 25.2C17.4 23.3 19.8 23.3 20.4 25.2"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M27.6 25.2C28.2 23.3 30.6 23.3 31.2 25.2"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M21.2 29.2C22.4 31.1 25.6 31.1 26.8 29.2"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
