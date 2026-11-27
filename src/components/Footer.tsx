/**
 * Panoramic animated SVG footer showcasing 6 Gujarat heritage panels,
 * swaying marigold toran, and a Garba/Dandiya couple in traditional poshak.
 */
export function Footer() {
  return (
    <footer className="heritage-footer" aria-label="Footer">
      <div className="heritage-footer__scene" aria-hidden="true">
        <svg
          className="heritage-footer__svg"
          viewBox="0 0 1200 220"
          preserveAspectRatio="xMidYMax slice"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <style>{`
            .hf-toran {
              transform-box: fill-box;
              transform-origin: 50% 0%;
              animation: hf-toran-sway 3.6s ease-in-out infinite alternate;
            }
            .hf-woman {
              transform-box: fill-box;
              transform-origin: 50% 100%;
              animation: hf-step-woman 2.4s ease-in-out infinite;
            }
            .hf-man {
              transform-box: fill-box;
              transform-origin: 50% 100%;
              animation: hf-step-man 2.4s ease-in-out infinite;
            }
            .hf-skirt {
              transform-box: fill-box;
              transform-origin: 50% 0%;
              animation: hf-skirt-flare 1.2s ease-in-out infinite alternate;
            }
            .hf-woman-arm-r {
              transform-box: fill-box;
              transform-origin: 10% 80%;
              animation: hf-tap-r 1.2s ease-in-out infinite alternate;
            }
            .hf-woman-arm-l {
              transform-box: fill-box;
              transform-origin: 90% 80%;
              animation: hf-tap-l 1.2s ease-in-out infinite alternate;
            }
            .hf-man-arm-l {
              transform-box: fill-box;
              transform-origin: 90% 80%;
              animation: hf-tap-l 1.2s ease-in-out infinite alternate;
            }
            .hf-man-arm-r {
              transform-box: fill-box;
              transform-origin: 10% 80%;
              animation: hf-tap-r 1.2s ease-in-out infinite alternate;
            }
            @keyframes hf-toran-sway {
              0%   { transform: rotate(-0.6deg) translateY(0px); }
              100% { transform: rotate(0.6deg) translateY(2px); }
            }
            @keyframes hf-step-woman {
              0%, 100% { transform: translate(0px, 0px) rotate(-2deg); }
              25%      { transform: translate(10px, -6px) rotate(1deg); }
              50%      { transform: translate(18px, 0px) rotate(2.5deg); }
              75%      { transform: translate(8px, -5px) rotate(0deg); }
            }
            @keyframes hf-step-man {
              0%, 100% { transform: translate(0px, 0px) rotate(2deg); }
              25%      { transform: translate(-10px, -6px) rotate(-1deg); }
              50%      { transform: translate(-18px, 0px) rotate(-2.5deg); }
              75%      { transform: translate(-8px, -5px) rotate(0deg); }
            }
            @keyframes hf-skirt-flare {
              0%   { transform: scaleX(0.94) skewX(-3deg); }
              100% { transform: scaleX(1.08) skewX(3deg); }
            }
            @keyframes hf-tap-r {
              0%   { transform: rotate(-10deg); }
              100% { transform: rotate(12deg); }
            }
            @keyframes hf-tap-l {
              0%   { transform: rotate(10deg); }
              100% { transform: rotate(-12deg); }
            }
            @media (prefers-reduced-motion: reduce) {
              .hf-toran { animation-duration: 7.2s; }
              .hf-woman, .hf-man { animation-duration: 4.8s; }
              .hf-skirt, .hf-woman-arm-r, .hf-woman-arm-l, .hf-man-arm-l, .hf-man-arm-r {
                animation-duration: 2.4s;
              }
            }
          `}</style>

          {/* 6 Seamless Heritage Panels (200px each) */}
          {/* 1. Rani ki Vav Stepwell Arches (Indigo) */}
          <g>
            <rect x="0" y="0" width="200" height="220" fill="#1d2d44" fillOpacity="0.14" />
            <g stroke="#1d2d44" strokeWidth="1.4" opacity="0.45">
              <path d="M20 212 V112 Q60 66 100 112 V212 M100 212 V112 Q140 66 180 112 V212" />
              <path d="M34 212 V122 Q60 88 86 122 V212 M114 212 V122 Q140 88 166 122 V212" />
              <circle cx="60" cy="96" r="8" />
              <circle cx="140" cy="96" r="8" />
              <line x1="10" y1="68" x2="190" y2="68" strokeDasharray="4 4" />
            </g>
          </g>

          {/* 2. Modhera Sun Temple Pillars & Kund (Saffron) */}
          <g>
            <rect x="200" y="0" width="200" height="220" fill="#d97724" fillOpacity="0.14" />
            <g stroke="#d97724" strokeWidth="1.4" opacity="0.5">
              <path d="M232 212 V88 M268 212 V88 M332 212 V88 M368 212 V88" />
              <path d="M232 88 Q300 42 368 88" />
              <path d="M268 104 Q300 66 332 104" />
              <circle cx="300" cy="68" r="7" fill="#eab308" fillOpacity="0.4" />
              <path d="M220 184 H380 M214 196 H386 M208 208 H392" />
            </g>
          </g>

          {/* 3. Patola Geometric Pattern (Maroon) */}
          <g>
            <rect x="400" y="0" width="200" height="220" fill="#8c241b" fillOpacity="0.13" />
            <g stroke="#8c241b" strokeWidth="1.3" opacity="0.45">
              {[450, 500, 550].map((cx) =>
                [90, 145].map((cy) => (
                  <g key={`${cx}-${cy}`}>
                    <polygon points={`${cx},${cy - 22} ${cx + 22},${cy} ${cx},${cy + 22} ${cx - 22},${cy}`} />
                    <polygon points={`${cx},${cy - 11} ${cx + 11},${cy} ${cx},${cy + 11} ${cx - 11},${cy}`} fill="#d97724" fillOpacity="0.3" />
                    <circle cx={cx} cy={cy} r="3" fill="#8c241b" />
                  </g>
                )),
              )}
            </g>
          </g>

          {/* 4. Bandhani Dot Pattern (Teal) */}
          <g>
            <rect x="600" y="0" width="200" height="220" fill="#1b5e63" fillOpacity="0.14" />
            <g fill="#1b5e63" opacity="0.48">
              {[645, 700, 755].map((cx) =>
                [85, 135, 180].map((cy) => (
                  <g key={`${cx}-${cy}`}>
                    <circle cx={cx} cy={cy} r="3.2" />
                    <circle cx={cx - 9} cy={cy} r="2.2" />
                    <circle cx={cx + 9} cy={cy} r="2.2" />
                    <circle cx={cx} cy={cy - 9} r="2.2" />
                    <circle cx={cx} cy={cy + 9} r="2.2" />
                  </g>
                )),
              )}
            </g>
          </g>

          {/* 5. Sidi Saiyyed Jali Tree-of-Life (Marigold) */}
          <g>
            <rect x="800" y="0" width="200" height="220" fill="#d49b28" fillOpacity="0.14" />
            <g stroke="#b07d18" strokeWidth="1.4" opacity="0.52">
              <path d="M830 212 V108 Q900 38 970 108 V212" />
              <path d="M900 212 V94" />
              <path d="M900 156 Q865 130 848 138 M900 148 Q935 122 952 132" />
              <path d="M900 124 Q874 96 858 102 M900 118 Q926 90 942 98" />
              <circle cx="848" cy="138" r="3" fill="#b07d18" />
              <circle cx="952" cy="132" r="3" fill="#b07d18" />
              <circle cx="900" cy="76" r="4" fill="#8c241b" fillOpacity="0.6" />
            </g>
          </g>

          {/* 6. Kutch Mirror Embroidery & Rann Camel (Cream / Earth) */}
          <g>
            <rect x="1000" y="0" width="200" height="220" fill="#f5efe4" fillOpacity="0.25" />
            <g stroke="#8c241b" strokeWidth="1.2" opacity="0.45">
              <polygon points="1055,80 1080,105 1055,130 1030,105" />
              <circle cx="1055" cy="105" r="5" fill="#1b5e63" fillOpacity="0.45" />
              <polygon points="1145,76 1166,97 1145,118 1124,97" />
              <circle cx="1145" cy="97" r="4" fill="#d49b28" fillOpacity="0.55" />
            </g>
            {/* Rann of Kutch Camel Silhouette */}
            <path
              d="M1070 212 V176 L1076 176 V196 L1088 196 V176 Q1098 158 1110 166 Q1118 172 1124 166 L1128 150 Q1132 142 1140 144 L1144 148 L1135 152 L1132 174 L1132 212 L1126 212 V186 H1114 V212 L1108 212 V186 H1092 V212 Z"
              fill="#1d2d44"
              fillOpacity="0.34"
            />
          </g>

          {/* Top Edge: Marigold Toran (Swaying Garland) */}
          <g className="hf-toran">
            <path
              d="M0 10 Q75 38 150 10 Q225 38 300 10 Q375 38 450 10 Q525 38 600 10 Q675 38 750 10 Q825 38 900 10 Q975 38 1050 10 Q1125 38 1200 10"
              stroke="#1b5e63"
              strokeWidth="1.6"
              opacity="0.7"
            />
            {[75, 225, 375, 525, 675, 825, 975, 1125].map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy="26" r="4.5" fill="#f59e0b" />
                <circle cx={cx - 26} cy="21" r="3" fill="#d97724" />
                <circle cx={cx + 26} cy="21" r="3" fill="#8c241b" />
              </g>
            ))}
          </g>

          {/* Ground Line */}
          <line x1="0" y1="212" x2="1200" y2="212" stroke="#1c140e" strokeOpacity="0.22" strokeWidth="1.5" />

          {/* ── Foreground: 1 Woman & 1 Man facing each other doing Garba/Dandiya ── */}
          {/* Woman (left, facing right toward man) */}
          <g transform="translate(505, 84)">
            <g className="hf-woman">
              {/* Flowing Odhani */}
              <path d="M24 18 Q6 32 4 64" stroke="#d49b28" strokeWidth="3.2" strokeLinecap="round" />
              {/* Head, Bun & Jewelry */}
              <circle cx="28" cy="14" r="7.5" fill="#1c140e" />
              <circle cx="19" cy="15" r="3.5" fill="#1c140e" />
              <circle cx="30" cy="18" r="1.6" fill="#eab308" />
              <path d="M24 23 Q29 27 33 23" stroke="#eab308" strokeWidth="1.6" />
              {/* Choli */}
              <path d="M22 24 L34 24 L32 48 L24 48 Z" fill="#8c241b" />
              {/* Left Arm + Dandiya */}
              <g className="hf-woman-arm-l">
                <path d="M23 28 L10 38" stroke="#1c140e" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="10" y1="38" x2="2" y2="20" stroke="#eab308" strokeWidth="2.2" strokeLinecap="round" />
              </g>
              {/* Right Arm + Dandiya (reaches toward man) */}
              <g className="hf-woman-arm-r">
                <path d="M33 28 L49 22" stroke="#1c140e" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="49" y1="22" x2="60" y2="4" stroke="#eab308" strokeWidth="2.2" strokeLinecap="round" />
              </g>
              {/* Flared Chaniya Skirt */}
              <g className="hf-skirt">
                <path d="M24 48 L4 106 Q28 113 52 106 L32 48 Z" fill="#8c241b" />
                <path d="M8 96 Q28 103 48 96" stroke="#eab308" strokeWidth="2.4" />
                <path d="M14 78 Q28 84 42 78" stroke="#1b5e63" strokeWidth="1.8" />
              </g>
              {/* Feet */}
              <path d="M21 108 L17 124 M34 108 L39 124" stroke="#1c140e" strokeWidth="2.4" strokeLinecap="round" />
            </g>
          </g>

          {/* Man (right, facing left toward woman) */}
          <g transform="translate(632, 80)">
            <g className="hf-man">
              {/* Paghdi (Turban) & Head */}
              <circle cx="24" cy="17" r="7.5" fill="#1c140e" />
              <path d="M14 13 Q24 1 35 13 Q24 16 14 13 Z" fill="#d97724" />
              <path d="M33 10 L39 20" stroke="#8c241b" strokeWidth="2.2" strokeLinecap="round" />
              {/* Kediyu */}
              <path d="M18 26 L31 26 L40 66 Q24 72 8 66 Z" fill="#1d2d44" />
              <path d="M11 60 Q24 66 37 60" stroke="#eab308" strokeWidth="2" />
              {/* Left Arm + Dandiya (reaches toward woman) */}
              <g className="hf-man-arm-l">
                <path d="M18 30 L2 24" stroke="#1c140e" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="2" y1="24" x2="-9" y2="6" stroke="#eab308" strokeWidth="2.2" strokeLinecap="round" />
              </g>
              {/* Right Arm + Dandiya */}
              <g className="hf-man-arm-r">
                <path d="M31 30 L44 40" stroke="#1c140e" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="44" y1="40" x2="52" y2="22" stroke="#eab308" strokeWidth="2.2" strokeLinecap="round" />
              </g>
              {/* Dhoti Legs */}
              <path d="M19 67 L13 128 M29 67 L36 128" stroke="#1c140e" strokeWidth="3" strokeLinecap="round" />
            </g>
          </g>
        </svg>
      </div>

      <div className="heritage-footer__bar">
        <span>© {new Date().getFullYear()} Taana Baana · MIT License</span>
      </div>
    </footer>
  );
}
