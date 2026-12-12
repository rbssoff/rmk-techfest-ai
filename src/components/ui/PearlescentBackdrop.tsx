/**
 * Full-page flowing liquid-pearl & satin-silk iridescent backdrop.
 * Blends rich lavender, dusty mauve, blush pink, and champagne gold
 * into layered organic silk folds with satin specular highlights.
 */
export function PearlescentBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Rich layered lavender-mauve-plum silk foundation */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(125deg, #4B2261 0%, #7B4791 22%, #B883AF 44%, #8E549B 66%, #5B2B72 86%, #3E1A52 100%)',
        }}
      />

      {/* Luminous champagne & blush silk light pools */}
      <div
        className="absolute -left-[10%] -top-[16%] h-[68vh] w-[58vw] rounded-full opacity-85 blur-3xl"
        style={{
          background:
            'radial-gradient(circle at 45% 45%, rgba(255, 243, 200, 0.78) 0%, rgba(245, 219, 131, 0.54) 32%, rgba(223, 146, 63, 0.24) 58%, transparent 78%)',
        }}
      />

      <div
        className="absolute right-[-8%] top-[-10%] h-[66vh] w-[56vw] rounded-full opacity-80 blur-3xl"
        style={{
          background:
            'radial-gradient(circle at center, rgba(245, 219, 131, 0.64) 0%, rgba(244, 217, 220, 0.48) 38%, rgba(185, 141, 170, 0.30) 64%, transparent 80%)',
        }}
      />

      <div
        className="absolute bottom-[-16%] left-[12%] h-[62vh] w-[62vw] rounded-full opacity-80 blur-3xl"
        style={{
          background:
            'radial-gradient(circle at center, rgba(244, 217, 220, 0.68) 0%, rgba(185, 141, 170, 0.45) 45%, transparent 76%)',
        }}
      />

      <div
        className="absolute bottom-[-8%] right-[-10%] h-[58vh] w-[52vw] rounded-full opacity-75 blur-3xl"
        style={{
          background:
            'radial-gradient(circle at center, rgba(245, 219, 131, 0.56) 0%, rgba(223, 146, 63, 0.30) 42%, rgba(105, 74, 104, 0.40) 70%, transparent 82%)',
        }}
      />

      {/* Organic flowing satin liquid-pearl folds & specular crest lines */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="pearlSilkFoldA" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#461D5C" stopOpacity="0.55" />
            <stop offset="28%" stopColor="#B98DAA" stopOpacity="0.62" />
            <stop offset="56%" stopColor="#F4D9DC" stopOpacity="0.72" />
            <stop offset="80%" stopColor="#F5DB83" stopOpacity="0.76" />
            <stop offset="100%" stopColor="#FFF6D8" stopOpacity="0.68" />
          </linearGradient>

          <linearGradient id="pearlSilkFoldB" x1="100%" y1="10%" x2="0%" y2="90%">
            <stop offset="0%" stopColor="#DF923F" stopOpacity="0.34" />
            <stop offset="32%" stopColor="#F5DB83" stopOpacity="0.58" />
            <stop offset="60%" stopColor="#D7B2E6" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#3B184F" stopOpacity="0.64" />
          </linearGradient>

          <linearGradient id="pearlSilkFoldC" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F4D9DC" stopOpacity="0.52" />
            <stop offset="45%" stopColor="#B98DAA" stopOpacity="0.48" />
            <stop offset="78%" stopColor="#F5DB83" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#5D2D74" stopOpacity="0.45" />
          </linearGradient>

          <linearGradient id="satinCrestGold" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F4D9DC" stopOpacity="0.1" />
            <stop offset="35%" stopColor="#FFF7DC" stopOpacity="0.82" />
            <stop offset="65%" stopColor="#F5DB83" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#DF923F" stopOpacity="0.25" />
          </linearGradient>

          <linearGradient id="satinCrestBlush" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#B98DAA" stopOpacity="0.15" />
            <stop offset="45%" stopColor="#F4D9DC" stopOpacity="0.75" />
            <stop offset="75%" stopColor="#FFF7EE" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#F5DB83" stopOpacity="0.2" />
          </linearGradient>

          <filter id="silkSoftGlow" x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>

        {/* Deep satin valley fold */}
        <path
          d="M-120 340 C 180 180, 440 460, 780 270 C 1060 115, 1270 215, 1560 70 L 1560 490 C 1250 430, 980 650, 620 490 C 310 350, 90 560, -120 510 Z"
          fill="url(#pearlSilkFoldA)"
          filter="url(#silkSoftGlow)"
          opacity="0.78"
        />

        {/* Mid-layer liquid lavender & gold cross-sweep */}
        <path
          d="M-100 680 C 210 510, 510 780, 890 570 C 1170 415, 1360 520, 1560 390 L 1560 940 L -100 940 Z"
          fill="url(#pearlSilkFoldB)"
          filter="url(#silkSoftGlow)"
          opacity="0.72"
        />

        {/* Upper diagonal iridescent ribbon */}
        <path
          d="M-80 120 C 260 20, 520 260, 860 120 C 1120 12, 1340 130, 1540 20 L 1540 240 C 1260 310, 980 140, 660 280 C 360 410, 120 250, -80 310 Z"
          fill="url(#pearlSilkFoldC)"
          filter="url(#silkSoftGlow)"
          opacity="0.65"
        />

        {/* Crisp luminous satin crest highlights */}
        <path
          d="M-80 280 C 230 140, 490 410, 830 235 C 1100 95, 1320 190, 1540 65"
          fill="none"
          stroke="url(#satinCrestGold)"
          strokeWidth="2.5"
          opacity="0.75"
        />
        <path
          d="M-80 635 C 230 480, 530 740, 910 540 C 1180 395, 1360 495, 1540 375"
          fill="none"
          stroke="url(#satinCrestBlush)"
          strokeWidth="2"
          opacity="0.7"
        />
        <path
          d="M120 880 C 440 700, 760 850, 1110 665 C 1280 575, 1410 610, 1540 535"
          fill="none"
          stroke="url(#satinCrestGold)"
          strokeWidth="1.75"
          opacity="0.58"
        />
      </svg>

      {/* Subtle fine pearlescent sheen texture */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255, 247, 224, 0.35) 1px, transparent 1px)',
          backgroundSize: '30px 30px',
        }}
      />
    </div>
  );
}
