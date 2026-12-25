// A small illustration for an episode's artwork, picked from the words in its title.
// White ink over the series colours; the number sits bottom left and the logo top right.

const Bulb = (
  <>
    <path className="ea-soft" d="M160,42 a38,38 0 0 0 -20,70 v12 h40 v-12 a38,38 0 0 0 -20,-70 Z" />
    <path d="M160,42 a38,38 0 0 0 -20,70 v12 h40 v-12 a38,38 0 0 0 -20,-70 Z M144,134 h32 M150,144 h20 M148,84 l12,10 l12,-10 M160,94 v30" />
    <path d="M160,30 v-12 M110,80 h-12 M210,80 h12 M124,44 l-9,-9 M196,44 l9,-9" />
  </>
);
const Summit = (
  <>
    <circle className="ea-fill" cx="206" cy="62" r="17" />
    <path className="ea-soft" d="M92,146 L150,66 L178,104 L194,86 L234,146 Z" />
    <path d="M92,146 L150,66 L178,104 L194,86 L234,146 Z M136,86 l9,7 l7,-7 l9,8 M150,66 V30" />
    <path className="ea-fill" d="M150,30 l28,9 l-28,10 Z" />
  </>
);
const People = (
  <>
    <path className="ea-soft" d="M98,140 v-10 a22,22 0 0 1 44,0 v10 Z M178,140 v-10 a22,22 0 0 1 44,0 v10 Z" />
    <circle cx="120" cy="88" r="13" />
    <circle cx="200" cy="88" r="13" />
    <path d="M98,140 v-10 a22,22 0 0 1 24,-22 M222,140 v-10 a22,22 0 0 0 -24,-22" />
    <circle className="ea-fill" cx="160" cy="66" r="18" />
    <path className="ea-fill" d="M128,140 v-14 a32,32 0 0 1 64,0 v14 Z" />
  </>
);
const Checklist = (
  <>
    <rect className="ea-soft" x="116" y="42" width="88" height="106" rx="8" />
    <rect x="116" y="42" width="88" height="106" rx="8" />
    <rect className="ea-fill" x="142" y="34" width="36" height="16" rx="5" />
    <path d="M130,74 l6,6 l10,-12 M130,100 l6,6 l10,-12 M130,126 l6,6 l10,-12 M158,76 h32 M158,102 h32 M158,128 h22" />
  </>
);
const Screens = (
  <>
    <rect className="ea-soft" x="98" y="44" width="124" height="82" rx="8" />
    <rect x="98" y="44" width="124" height="82" rx="8" />
    <path d="M98,62 h124 M144,146 h32 M160,126 v20" />
    <rect className="ea-fill" x="110" y="72" width="44" height="42" rx="4" />
    <path d="M166,78 h42 M166,92 h42 M166,106 h26" />
  </>
);
const Growth = (
  <>
    <path className="ea-soft" d="M104,144 v-26 h20 v26 Z M136,144 v-46 h20 v46 Z M168,144 v-66 h20 v66 Z" />
    <path d="M94,144 h136 M104,144 v-26 h20 v26 M136,144 v-46 h20 v46 M168,144 v-66 h20 v66 M102,94 L138,68 L156,76 L196,42 M180,42 h16 v16" />
    <circle className="ea-fill" cx="214" cy="118" r="19" />
    <path className="ea-cut" d="M207,110 h14 M207,117 h14 M209,110 q12,0 7,7 h-7 l10,10" />
  </>
);
const Talk = (
  <>
    <path className="ea-soft" d="M102,46 h78 a8,8 0 0 1 8,8 v38 a8,8 0 0 1 -8,8 h-50 l-16,16 v-16 h-12 a8,8 0 0 1 -8,-8 v-38 a8,8 0 0 1 8,-8 Z" />
    <path d="M102,46 h78 a8,8 0 0 1 8,8 v38 a8,8 0 0 1 -8,8 h-50 l-16,16 v-16 h-12 a8,8 0 0 1 -8,-8 v-38 a8,8 0 0 1 8,-8 Z M110,64 h62 M110,80 h40" />
    <path className="ea-fill" d="M168,110 h50 a7,7 0 0 1 7,7 v20 a7,7 0 0 1 -7,7 h-4 v12 l-13,-12 h-33 a7,7 0 0 1 -7,-7 v-20 a7,7 0 0 1 7,-7 Z" />
  </>
);
const Laptop = (
  <>
    <rect className="ea-soft" x="108" y="50" width="104" height="70" rx="7" />
    <path d="M115,50 h90 a7,7 0 0 1 7,7 v63 h-104 v-63 a7,7 0 0 1 7,-7 Z M144,72 l-13,13 l13,13 M176,72 l13,13 l-13,13 M166,68 l-12,34" />
    <path className="ea-fill" d="M92,124 h136 l-9,14 h-118 Z" />
  </>
);
const Award = (
  <>
    <rect className="ea-soft" x="98" y="46" width="124" height="82" rx="6" />
    <path d="M176,128 h-72 a6,6 0 0 1 -6,-6 v-70 a6,6 0 0 1 6,-6 h112 a6,6 0 0 1 6,6 v52 M116,68 h64 M116,84 h48 M116,100 h32" />
    <path className="ea-fill" d="M188,124 l-6,32 l16,-9 l16,9 l-6,-32 Z" />
    <circle className="ea-fill" cx="198" cy="112" r="19" />
    <path className="ea-cut" d="M190,112 l6,6 l11,-12" />
  </>
);
const Compass = (
  <>
    <circle className="ea-soft" cx="160" cy="92" r="52" />
    <circle cx="160" cy="92" r="52" />
    <path d="M160,48 v8 M160,128 v8 M116,92 h8 M196,92 h8" />
    <path className="ea-fill" d="M182,66 L168,100 L152,84 Z" />
    <path d="M182,66 L168,100 L138,118 L152,84 Z" />
  </>
);
const Target = (
  <>
    <circle className="ea-soft" cx="152" cy="84" r="42" />
    <circle cx="152" cy="84" r="42" />
    <circle cx="152" cy="84" r="25" />
    <circle className="ea-fill" cx="152" cy="84" r="9" />
    <path className="ea-bold" d="M183,115 L214,146" />
  </>
);
const Book = (
  <>
    <path className="ea-soft" d="M160,62 Q132,44 98,52 V130 Q132,122 160,140 Q188,122 222,130 V52 Q188,44 160,62 Z" />
    <path d="M160,62 Q132,44 98,52 V130 Q132,122 160,140 Q188,122 222,130 V52 Q188,44 160,62 Z M160,62 V140 M112,72 q18,-3 34,6 M112,90 q18,-3 34,6 M112,108 q18,-3 34,6" />
    <path className="ea-fill" d="M186,49 l16,-2 v44 l-8,-7 l-8,9 Z" />
  </>
);
const Launch = (
  <>
    <g transform="rotate(35 160 92)">
      <path className="ea-soft" d="M160,34 q24,24 18,72 h-36 q-6,-48 18,-72 Z" />
      <path d="M160,34 q24,24 18,72 h-36 q-6,-48 18,-72 Z M142,86 l-16,22 l16,-3 M178,86 l16,22 l-16,-3" />
      <circle className="ea-fill" cx="160" cy="72" r="8" />
      <path className="ea-fill" d="M149,112 h22 l-11,30 Z" />
    </g>
    <path d="M106,58 h14 M113,51 v14 M212,118 h12 M218,112 v12" />
  </>
);

// The first match wins, so the more specific words come first.
const RULES: [RegExp, React.ReactNode][] = [
  [/vision|mission|grow responsibly/i, Summit],
  [/walk away|portfolio|believe/i, Award],
  [/who it's for|audience|learners|real entrepreneur|who i/i, People],
  [/pitch|message|objection|sell|seconds|hook/i, Talk],
  [/income|revenue|financ|cash|pay for|pricing|investment|business models/i, Growth],
  [/turning point|start|launch|first offer/i, Launch],
  [/why|idea|discover/i, Bulb],
  [/customer|opportunit|test|validate|focus|sees|client/i, Target],
  [/decision|leadership|think|approach|responsible|challenge/i, Compass],
  [/works|way|routine|week|checklist|repeatable|today|what i do/i, Checklist],
  [/deliver|does|explore|offer/i, Screens],
  [/\bai\b|tool|demo|pilot|skill/i, Laptop],
  [/about|learn|teach/i, Book],
];
const REST = [Bulb, Screens, Compass, Target, Book];

export default function EpisodeArt({ title, index }: { title: string; index: number }) {
  return (
    <svg className="ea" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid meet" aria-hidden>
      {RULES.find(([words]) => words.test(title))?.[1] ?? REST[index % REST.length]}
    </svg>
  );
}
