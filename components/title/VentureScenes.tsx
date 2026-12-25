// Illustrated backdrops for the ventures, one per brand. Drawn in the same frame as the course
// scenes (1600 × 900, artwork on the right) and coloured by the brand (--c1, --c2).
// See CourseBackdrop.tsx for how they are placed.
const delay = (s: number) => ({ animationDelay: `${s}s` }) as React.CSSProperties;

const Cap = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path className="cb-solid" d="M-46,8 V36 Q0,64 46,36 V8 Z" />
    <path className="cb-paper" d="M0,-36 L92,0 L0,36 L-92,0 Z" />
    <path className="cb-ink" d="M0,0 L74,12 V52" />
    <circle className="cb-paper" cx="74" cy="58" r="8" />
  </g>
);

// Gourav Gupta: a road climbing from the first milestone to the summit.
export function Journey() {
  const stops = [[812, 806], [1040, 690], [930, 570], [1240, 452]];
  return (
    <>
      <circle className="cb-glow" cx="1400" cy="230" r="240" />
      <path className="cb-hill-far" d="M640,900 L860,480 L980,600 L1180,330 L1330,520 L1480,360 L1680,640 V900 Z" />
      <path className="cb-hill" d="M640,900 L900,700 L1080,760 L1440,200 L1680,560 V900 Z" />
      <path className="cb-road" d="M730,880 C840,760 1090,760 1040,690 S850,620 930,570 S1190,540 1240,452 S1350,300 1430,212" />
      <path className="cb-road-dash" d="M730,880 C840,760 1090,760 1040,690 S850,620 930,570 S1190,540 1240,452 S1350,300 1430,212" />
      {stops.map(([x, y], i) => (
        <circle key={x} className="cb-stop cb-twinkle" cx={x} cy={y} r="13" style={delay(i * 0.6)} />
      ))}
    </>
  );
}

// techcadd: a lesson on screen, a class in front of it, and what they leave with.
export function Classroom() {
  return (
    <>
      <circle className="cb-glow" cx="1160" cy="380" r="280" />
      <rect className="cb-panel" x="820" y="180" width="640" height="380" rx="20" />
      <path className="cb-ink" d="M1140,560 V640 M1040,640 H1240" />
      <path className="cb-ink cb-faint" d="M860,240 H1080 M860,280 H1020 M860,470 H1060 M860,510 H1000" />
      <path className="cb-trend cb-draw" d="M860,420 L940,370 L1010,396 L1090,320" />
      {/* The part being drawn on screen: a machined gear. */}
      <g transform="translate(1290 370)">
        <g className="cb-spin">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <rect key={a} className="cb-solid" x="-18" y="-122" width="36" height="42" rx="6" transform={`rotate(${a})`} />
          ))}
          <circle className="cb-solid" r="90" />
          <circle className="cb-hole" r="40" />
        </g>
      </g>
      {[790, 960, 1130, 1300, 1470].map((x, i) => (
        <g key={x} transform={`translate(${x} ${790 + (i % 2) * 18})`}>
          <circle className="cb-person" cy="-62" r="40" />
          <path className="cb-person" d="M-72,110 V52 Q-72,-8 0,-8 T72,52 V110 Z" />
        </g>
      ))}
      <g className="cb-hover"><Cap x={790} y={120} /></g>
      <g className="cb-hover" style={delay(-2)}><Cap x={1510} y={130} s={0.8} /></g>
    </>
  );
}

// XAI: a neural network with signals travelling between its layers.
export function Neural() {
  const layers = [3, 5, 6, 5, 2].map((n, l) =>
    Array.from({ length: n }, (_, i) => ({ x: 760 + l * 190, y: 450 + (i - (n - 1) / 2) * 126 }))
  );
  return (
    <>
      <circle className="cb-glow" cx="1140" cy="450" r="300" />
      {layers.slice(0, -1).flatMap((layer, l) =>
        layer.flatMap((a, i) =>
          layers[l + 1].map((b, j) => (
            <line key={`${l}-${i}-${j}`} className="cb-link" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
          ))
        )
      )}
      {[[0, 1, 2, 1, 0], [1, 3, 4, 3, 1], [2, 4, 1, 0, 0]].map((route, r) => (
        <path
          key={r}
          className="cb-flow"
          d={route.map((n, l) => `${l ? "L" : "M"}${layers[l][n].x},${layers[l][n].y}`).join(" ")}
          style={delay(r * -1.6)}
        />
      ))}
      {layers.flatMap((layer, l) =>
        layer.map((p, i) => (
          <g key={`${l}${i}`}>
            <circle className="cb-panel" cx={p.x} cy={p.y} r="26" />
            <circle className="cb-dot cb-twinkle" cx={p.x} cy={p.y} r="11" style={delay(((l * 3 + i) % 7) * 0.5)} />
          </g>
        ))
      )}
    </>
  );
}

// Zaavi: a request goes in, an agent works through the steps, a result comes out.
export function Workflow() {
  const wires = ["M940,230 H1100 V400", "M1240,480 H1400 V290", "M1100,560 V700 H960", "M1240,480 H1400 V640"];
  return (
    <>
      <circle className="cb-glow" cx="1170" cy="470" r="260" />
      {wires.map((d, i) => (
        <g key={d}>
          <path className="cb-line" d={d} />
          <path className="cb-flow" d={d} style={delay(i * -1.2)} />
        </g>
      ))}
      <path className="cb-panel" d="M740,150 H920 Q940,150 940,170 V280 Q940,300 920,300 H800 L764,336 V300 H740 Q720,300 720,280 V170 Q720,150 740,150 Z" />
      <path className="cb-ink" d="M756,196 H900 M756,232 H860" />
      {/* The agent */}
      <g className="cb-hover">
        <rect className="cb-solid" x="1080" y="400" width="180" height="150" rx="36" />
        <path className="cb-ink" d="M1170,400 V356 M1126,512 H1214" />
        <circle className="cb-paper" cx="1170" cy="346" r="13" />
        <circle className="cb-paper cb-blink" cx="1130" cy="462" r="15" />
        <circle className="cb-paper cb-blink" cx="1210" cy="462" r="15" />
      </g>
      <rect className="cb-panel" x="1310" y="130" width="230" height="160" rx="18" />
      {[40, 66, 54, 98].map((h, i) => (
        <rect key={i} className="cb-bar" x={1340 + i * 44} y={264 - h} width="28" height={h} rx="4" style={delay(i * 0.3)} />
      ))}
      <rect className="cb-panel" x="740" y="620" width="220" height="160" rx="18" />
      <ellipse className="cb-solid" cx="850" cy="662" rx="56" ry="17" />
      <path className="cb-ink" d="M794,662 V738 Q850,766 906,738 V662 M794,700 Q850,728 906,700" />
      <circle className="cb-solid" cx="1400" cy="710" r="70" />
      <path className="cb-ink cb-bold" d="M1368,712 L1392,736 L1434,686" />
    </>
  );
}

// Syntax Developers: an editor with code being typed, and the app it becomes.
export function Code() {
  const lines = [[0, 90, 170], [40, 140, 90], [80, 70, 220], [80, 190, 60], [120, 110, 130], [80, 60, 100], [40, 120, 0], [0, 50, 0]];
  return (
    <>
      <circle className="cb-glow" cx="1120" cy="420" r="280" />
      <rect className="cb-panel" x="740" y="140" width="660" height="520" rx="20" />
      <path className="cb-ink cb-faint" d="M740,204 H1400" />
      {[776, 808, 840].map((x) => <circle key={x} className="cb-dot" cx={x} cy="172" r="9" />)}
      {lines.map(([indent, a, b], i) => (
        <g key={i} className="cb-type" style={delay(i * 0.35)}>
          <text className="cb-num" x="772" y={258 + i * 50}>{i + 1}</text>
          <rect className="cb-solid" x={820 + indent} y={240 + i * 50} width={a} height="18" rx="9" />
          {b > 0 && <rect className="cb-paper" opacity="0.55" x={836 + indent + a} y={240 + i * 50} width={b} height="18" rx="9" />}
        </g>
      ))}
      <g className="cb-hover">
        <rect className="cb-panel" x="1320" y="360" width="220" height="420" rx="32" />
        <rect className="cb-solid" x="1344" y="404" width="172" height="120" rx="14" />
        <path className="cb-ink" d="M1394,464 L1420,490 L1466,438" />
        <path className="cb-ink cb-faint" d="M1348,564 H1510 M1348,600 H1470" />
        <rect className="cb-paper" x="1348" y="660" width="164" height="50" rx="25" />
      </g>
      <text className="cb-glyph" x="740" y="800">{"</>"}</text>
    </>
  );
}

// Virtual Academy: one live lesson reaching learners all around the globe.
export function Globe() {
  const pins = [[900, 330], [930, 660], [1380, 290], [1420, 560]];
  return (
    <>
      <circle className="cb-glow" cx="1160" cy="450" r="320" />
      <circle className="cb-panel" cx="1160" cy="450" r="320" />
      <g className="cb-globe">
        <ellipse cx="1160" cy="450" rx="120" ry="320" />
        <ellipse cx="1160" cy="450" rx="235" ry="320" />
        <path d="M1160,130 V770 M840,450 H1480 M884,290 H1436 M884,610 H1436" />
      </g>
      {pins.map(([x, y], i) => (
        <g key={x}>
          <path className="cb-flow" d={`M1160,430 Q${(1160 + x) / 2},${Math.min(y, 430) - 130} ${x},${y}`} style={delay(i * -1.1)} />
          <path className="cb-line" d={`M1160,430 Q${(1160 + x) / 2},${Math.min(y, 430) - 130} ${x},${y}`} />
          <g transform={`translate(${x} ${y})`}>
            <path className="cb-solid" d="M0,0 C-44,-50 -36,-96 0,-96 S44,-50 0,0 Z" />
            <circle className="cb-paper" cy="-58" r="14" />
          </g>
        </g>
      ))}
      <g className="cb-hover">
        <rect className="cb-panel" x="1030" y="350" width="260" height="170" rx="16" />
        <path className="cb-paper" d="M1136,396 L1200,435 L1136,474 Z" />
        <path className="cb-solid" d="M990,532 H1330 L1306,562 H1014 Z" />
      </g>
      <g className="cb-hover" style={delay(-2)}><Cap x={810} y={170} s={0.8} /></g>
      <g className="cb-hover" style={delay(-1)}>
        <path className="cb-paper" d="M1470,680 H1570 Q1584,680 1584,694 V750 Q1584,764 1570,764 H1510 L1484,790 V764 H1470 Q1456,764 1456,750 V694 Q1456,680 1470,680 Z" />
        <path className="cb-line" d="M1480,710 H1560 M1480,734 H1536" />
      </g>
    </>
  );
}

// IAM: clapperboard, film, an animation curve and a cube in wireframe.
export function Studio() {
  return (
    <>
      <circle className="cb-glow" cx="1160" cy="420" r="280" />
      <g transform="rotate(-9 1160 740)">
        <rect className="cb-panel" x="660" y="670" width="1040" height="150" rx="8" />
        {Array.from({ length: 15 }, (_, i) => (
          <g key={i}>
            <rect className="cb-paper" opacity="0.5" x={682 + i * 68} y="682" width="30" height="16" rx="4" />
            <rect className="cb-paper" opacity="0.5" x={682 + i * 68} y="792" width="30" height="16" rx="4" />
          </g>
        ))}
        {[690, 890, 1090, 1290, 1490].map((x, i) => (
          <rect key={x} className="cb-solid cb-twinkle" x={x} y="708" width="180" height="74" rx="6" style={delay(i * 0.5)} />
        ))}
      </g>
      <g transform="translate(760 200)">
        <rect className="cb-panel" x="0" y="96" width="400" height="260" rx="14" />
        <path className="cb-ink cb-faint" d="M30,170 H370 M30,230 H370 M150,170 V320 M260,170 V320" />
        <g className="cb-clap">
          <rect className="cb-paper" x="0" y="40" width="400" height="52" rx="8" />
          {[40, 130, 220, 310].map((x) => <path key={x} className="cb-solid" d={`M${x},40 h44 l-32,52 h-44 Z`} />)}
        </g>
      </g>
      <g className="cb-hover">
        <path className="cb-solid" opacity="0.75" d="M1390,130 L1510,190 V330 L1390,400 L1270,330 V190 Z" />
        <path className="cb-ink" d="M1390,130 L1510,190 V330 L1390,400 L1270,330 V190 Z M1270,190 L1390,256 L1510,190 M1390,256 V400" />
      </g>
      <path className="cb-trend cb-draw" d="M1200,620 C1330,620 1300,470 1560,470" />
      <path className="cb-ink cb-faint" d="M1200,620 H1330 M1560,470 H1420" />
      {[[1200, 620], [1330, 620], [1560, 470], [1420, 470]].map(([x, y]) => (
        <rect key={x} className="cb-paper" x={x - 9} y={y - 9} width="18" height="18" />
      ))}
    </>
  );
}

// Edutech Infosys: a campus connected to the cloud.
export function Campus() {
  const wires = ["M900,560 V300 H1040", "M1160,430 V340", "M1430,560 V300 H1280"];
  return (
    <>
      <circle className="cb-glow" cx="1160" cy="300" r="260" />
      {wires.map((d, i) => (
        <g key={d}>
          <path className="cb-line" d={d} />
          <path className="cb-flow" d={d} style={delay(i * -1.4)} />
        </g>
      ))}
      <g className="cb-hover">
        <path className="cb-solid" d="M1050,340 A72,72 0 0 1 1046,198 A104,104 0 0 1 1238,160 A92,92 0 0 1 1284,340 Z" />
        <path className="cb-ink cb-bold" d="M1160,300 V226 M1128,256 L1160,224 L1192,256" />
      </g>
      <rect className="cb-panel" x="780" y="600" width="760" height="220" />
      <path className="cb-panel" d="M980,600 L1160,470 L1340,600 V820 H980 Z" />
      <path className="cb-solid" d="M950,606 L1160,452 L1370,606 L1352,628 L1160,488 L968,628 Z" />
      <circle className="cb-paper" cx="1160" cy="580" r="34" />
      <path className="cb-line" d="M1160,558 V580 L1176,590" />
      <path className="cb-solid" d="M1110,820 V710 Q1160,650 1210,710 V820 Z" />
      {[820, 890, 1390, 1460].flatMap((x, i) =>
        [640, 730].map((y) => (
          <rect key={`${x}${y}`} className="cb-window cb-twinkle" x={x} y={y} width="44" height="56" rx="6" style={delay(i * 0.7 + y / 200)} />
        ))
      )}
      <path className="cb-ink cb-faint" d="M700,820 H1600" />
    </>
  );
}
