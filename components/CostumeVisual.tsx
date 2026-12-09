import { safeImage } from '@/lib/images';

type Props = {
  art: string;
  name: string;
  image?: string;
  decorative?: boolean;
};

function Stage({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 200 250" className="h-full w-full" aria-hidden>
      <rect width="200" height="250" fill="#f3efe8" />
      <ellipse cx="100" cy="214" rx="48" ry="8" fill="#e4ddd3" />
      {children}
    </svg>
  );
}

function Art({ art }: { art: string }) {
  switch (art) {
    case 'shark':
      return (
        <Stage>
          <path d="M28 132c18-46 62-62 108-34 16 10 28 32 22 52-28 14-62 24-96 16-16-4-28-16-34-34z" fill="#79c7e2" />
          <path d="M46 138c22 16 58 22 92 8 6 14-8 28-36 32-30 4-52-8-56-40z" fill="#f7fbfc" />
          <path d="M132 104l34-22-8 34z" fill="#5eb4d2" />
          <path d="M78 86c8-28 28-18 24 6" fill="#5eb4d2" />
          <circle cx="78" cy="124" r="3.2" fill="#1c1c1f" />
          <path d="M92 146c8 6 16 4 22-2" stroke="#1c1c1f" strokeWidth="2" fill="none" strokeLinecap="round" />
        </Stage>
      );
    case 'unicorn':
      return (
        <Stage>
          <path d="M78 54l10-28 8 26" fill="#ffe08a" />
          <path d="M58 118c2-36 22-58 48-58 20 0 38 16 42 42 8 4 18 16 16 30-8 18-28 28-52 28-34 0-56-16-54-42z" fill="#f7f4ef" />
          <path d="M96 78c18-6 34 8 38 22" stroke="#ff8fba" strokeWidth="8" fill="none" strokeLinecap="round" />
          <path d="M48 96c10-20 8-34-6-42 16 6 28 24 24 46" fill="#7d6cff" />
          <path d="M150 108c16-8 24-2 22 12-10 2-20 0-22-12z" fill="#ff8fba" />
          <circle cx="86" cy="112" r="3" fill="#1c1c1f" />
          <circle cx="108" cy="112" r="3" fill="#1c1c1f" />
          <path d="M92 126c6 6 14 6 20 0" stroke="#ff4b93" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M118 150c22 8 36 28 34 48" stroke="#ffb703" strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M118 162c20 10 28 26 24 40" stroke="#7d6cff" strokeWidth="5" fill="none" strokeLinecap="round" />
        </Stage>
      );
    case 'chicken':
      return (
        <Stage>
          <path d="M86 62c6-16 18-22 22-8 6-12 18-10 16 6 10 2 16 12 12 22H78c-4-8 0-18 8-20z" fill="#ff4b55" />
          <ellipse cx="100" cy="132" rx="48" ry="46" fill="#f7f4ef" />
          <ellipse cx="100" cy="148" rx="34" ry="26" fill="#fffdf9" />
          <circle cx="86" cy="124" r="3.2" fill="#1c1c1f" />
          <circle cx="112" cy="124" r="3.2" fill="#1c1c1f" />
          <path d="M94 136l6 6 8-8" fill="#ffb703" />
          <path d="M70 168c-8 20-6 36 8 36 8 0 10-10 8-20" fill="#ffb703" />
          <path d="M122 170c6 18 8 28 16 26 10-2 8-18 2-32" fill="#ffb703" />
        </Stage>
      );
    case 'trex':
      return (
        <Stage>
          <path d="M48 150c8-48 40-78 78-70 18 4 30 18 36 34 16 2 28 16 24 32-10 22-36 28-62 24-8 16-20 28-36 30-10-18-16-28-18-42-16 0-28-2-22-8z" fill="#7dbe7a" />
          <path d="M70 156c16 10 40 16 62 6 2 12-10 24-32 28-20 2-34-8-30-34z" fill="#e7f2cf" />
          <circle cx="118" cy="112" r="3.4" fill="#1c1c1f" />
          <path d="M128 124l18 6-16 8z" fill="#f3efe8" />
          <path d="M86 96c6 16 2 28-8 34" stroke="#5e9a62" strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M78 168c8 10 8 20 2 28" stroke="#5e9a62" strokeWidth="7" fill="none" strokeLinecap="round" />
        </Stage>
      );
    case 'alien':
      return (
        <Stage>
          <ellipse cx="100" cy="118" rx="46" ry="54" fill="#8dce74" />
          <ellipse cx="78" cy="116" rx="16" ry="20" fill="#1c1c1f" />
          <ellipse cx="122" cy="116" rx="16" ry="20" fill="#1c1c1f" />
          <ellipse cx="82" cy="112" rx="5" ry="6" fill="#d7ffcf" opacity="0.7" />
          <ellipse cx="126" cy="112" rx="5" ry="6" fill="#d7ffcf" opacity="0.7" />
          <path d="M92 150c6 6 12 6 18 0" stroke="#1c1c1f" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M70 168c10 28 50 28 60 0-18 10-42 10-60 0z" fill="#6eae58" />
        </Stage>
      );
    case 'flamingo':
      return (
        <Stage>
          <path d="M118 150c8-36 2-62-18-84 20 10 36 40 28 78" stroke="#ff8fb8" strokeWidth="16" fill="none" strokeLinecap="round" />
          <circle cx="92" cy="62" r="14" fill="#ff8fb8" />
          <path d="M100 58h18l-8 6z" fill="#1c1c1f" />
          <circle cx="88" cy="60" r="1.8" fill="#1c1c1f" />
          <ellipse cx="112" cy="156" rx="28" ry="24" fill="#ffb3cc" />
          <path d="M102 176c-2 24 4 32 2 40M124 178c2 22 8 30 6 38" stroke="#ff8fb8" strokeWidth="4" fill="none" strokeLinecap="round" />
        </Stage>
      );
    case 'sumo':
      return (
        <Stage>
          <circle cx="100" cy="78" r="22" fill="#f0c7a4" />
          <path d="M52 168c4-42 22-64 48-64s44 22 48 64c-20 16-76 16-96 0z" fill="#f3d2b4" />
          <path d="M78 132h44c4 14 4 28-2 46H80c-6-18-6-32-2-46z" fill="#1c1c1f" />
          <circle cx="92" cy="76" r="2.2" fill="#1c1c1f" />
          <circle cx="108" cy="76" r="2.2" fill="#1c1c1f" />
          <path d="M94 86c4 4 8 4 12 0" stroke="#1c1c1f" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <path d="M64 112c-16 8-20 22-12 30 10-8 16-16 12-30zM136 112c16 8 20 22 12 30-10-8-16-16-12-30z" fill="#e7b894" />
        </Stage>
      );
    case 'astronaut':
      return (
        <Stage>
          <circle cx="100" cy="86" r="28" fill="#f7f4ef" />
          <path d="M78 90a22 18 0 0 0 44 0c-8 10-36 10-44 0z" fill="#2a2e38" />
          <path d="M74 78h52" stroke="#ff4b93" strokeWidth="3" strokeLinecap="round" />
          <path d="M70 150c6-28 16-40 30-40s24 12 30 40c-16 18-44 18-60 0z" fill="#f7f4ef" />
          <rect x="88" y="124" width="24" height="16" rx="4" fill="#ffd0e4" />
          <path d="M62 132c-14 6-18 20-8 28 12-8 16-16 8-28zM138 132c14 6 18 20 8 28-12-8-16-16-8-28z" fill="#ece7df" />
        </Stage>
      );
    default:
      return (
        <Stage>
          <path d="M100 48v18" stroke="#1c1c1f" strokeWidth="3" strokeLinecap="round" />
          <path d="M86 52h28" stroke="#1c1c1f" strokeWidth="3" strokeLinecap="round" />
          <path d="M62 168c6-46 18-70 38-70s32 24 38 70c-18 16-58 16-76 0z" fill="#f7f4ef" />
          <path d="M84 112c10 8 22 8 32 0" stroke="#ff4b93" strokeWidth="3" fill="none" strokeLinecap="round" />
        </Stage>
      );
  }
}

export function CostumeVisual({ art, name, image, decorative = false }: Props) {
  const src = image ? safeImage(image) : '';
  if (src) {
    return <img src={src} alt={decorative ? '' : name} className="h-full w-full object-cover" />;
  }
  return (
    <div className="h-full w-full" {...(decorative ? {} : { role: 'img' as const, 'aria-label': name })}>
      <Art art={art} />
    </div>
  );
}
