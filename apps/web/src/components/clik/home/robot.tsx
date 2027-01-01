import { RotateCcw } from "lucide-react";
import { useEffect, useId, useState, type CSSProperties } from "react";
import { preload } from "react-dom";
import assembly from "./assembly.webp";
import "./robot.css";

// Each row crops one independently lit part from the same sheet. Draw order
// controls occlusion, while the delay controls when it joins the construction.
type Part = [
  name: string,
  crop: [number, number, number, number],
  x: number,
  y: number,
  delay: number,
  direction?: "left" | "right" | "front",
];
const parts: Part[] = [
  ["leftSole", [1450, 1224, 312, 159], 380, 1164, 0],
  ["leftBoot", [1406, 575, 312, 217], 380, 1070, 130],
  ["leftLeg", [1176, 1224, 264, 162], 430, 1005, 270],
  ["rightSole", [701, 1266, 264, 157], 663, 1206, 70],
  ["rightBoot", [701, 587, 265, 214], 663, 1113, 200],
  ["rightLeg", [437, 1093, 239, 158], 690, 1045, 340],
  ["belt", [0, 1092, 427, 178], 473, 930, 455],
  ["leftHand", [1176, 810, 202, 207], 179, 905, 1040, "left"],
  ["leftSleeve", [213, 893, 166, 183], 275, 794, 900, "left"],
  ["leftShoulder", [1176, 575, 220, 225], 329, 665, 760, "left"],
  ["body", [701, 0, 465, 318], 454, 732, 590],
  ["collar", [0, 427, 469, 233], 452, 652, 740],
  ["rightShoulder", [0, 670, 297, 213], 841, 799, 835, "right"],
  ["rightSleeve", [1542, 802, 201, 209], 1021, 715, 975, "right"],
  ["rightHand", [0, 893, 203, 189], 1094, 574, 1120, "right"],
  ["leftEar", [979, 328, 151, 216], 276, 432, 1380, "left"],
  ["headBase", [479, 892, 630, 191], 366, 571, 1010],
  ["head", [0, 0, 691, 417], 300, 302, 1190],
  ["visor", [1176, 289, 520, 276], 328, 426, 1440, "front"],
  ["cap", [1140, 1027, 632, 187], 294, 260, 1380],
  ["crown", [0, 1280, 425, 144], 407, 223, 1520],
  ["antenna", [979, 1093, 88, 132], 543, 149, 1660],
  ["light", [979, 1235, 111, 111], 504, 74, 1810],
  ["rightEar", [479, 427, 152, 216], 863, 385, 1480, "right"],
];

export default function HomeRobot() {
  const id = useId();
  const [ready, setReady] = useState(false);
  const [replay, setReplay] = useState(0);
  preload(assembly, { as: "image", fetchPriority: "high" });

  // The SVG may already have loaded before hydration. Wait for the same
  // preloaded resource so a slow connection never skips the first bricks.
  useEffect(() => {
    const sheet = new Image();
    sheet.onload = () => setReady(true);
    sheet.src = assembly;
    return () => {
      sheet.onload = null;
    };
  }, []);

  return (
    <div className="home-robot">
      <svg
        className="home-robot-scene"
        data-ready={ready}
        viewBox="0 0 1440 1440"
        role="img"
        aria-label="Un robot en briques bleues et blanches vous salue. Le logo Clik apparaît sur son torse."
      >
        <defs>
          <image id={id} href={assembly} width="1800" height="1523" />
          <radialGradient id={`${id}-shadow`}>
            <stop stopColor="#284682" stopOpacity=".32" />
            <stop offset="1" stopColor="#40629a" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g key={replay} aria-hidden="true">
          <g className="robot-floor" fill={`url(#${id}-shadow)`}>
            <ellipse cx="695" cy="1300" rx="568" ry="116" />
            <ellipse cx="525" cy="1295" rx="205" ry="48" />
            <ellipse cx="780" cy="1328" rx="190" ry="54" />
          </g>
          <g className="robot-bricks">
            <svg
              x="10"
              y="170"
              width="172"
              height="160"
              viewBox="701 328 268 249"
            >
              <use href={`#${id}`} />
            </svg>
            <svg
              x="1030"
              y="112"
              width="185"
              height="132"
              viewBox="701 1093 229 163"
            >
              <use href={`#${id}`} />
            </svg>
            <svg
              x="1195"
              y="1040"
              width="178"
              height="134"
              viewBox="307 670 281 212"
            >
              <use href={`#${id}`} />
            </svg>
            <svg
              x="-62"
              y="1160"
              width="205"
              height="160"
              viewBox="1176 0 356 279"
            >
              <use href={`#${id}`} />
            </svg>
          </g>
          {parts.map(([name, crop, x, y, delay, direction]) => (
            <g
              key={name}
              className="robot-part"
              data-part={name}
              data-from={direction}
              style={
                {
                  "--delay": `${delay}ms`,
                  "--pivot": `${x + crop[2] / 2}px ${y + crop[3] / 2}px`,
                } as CSSProperties
              }
            >
              <svg
                x={x}
                y={y}
                width={crop[2]}
                height={crop[3]}
                viewBox={crop.join(" ")}
              >
                <use href={`#${id}`} />
              </svg>
            </g>
          ))}
          <g className="robot-face">
            <svg
              x="445"
              y="509"
              width="259"
              height="130"
              viewBox="1450 1393 259 130"
            >
              <use href={`#${id}`} />
            </svg>
          </g>
          <g transform="translate(508 875) skewY(9.2) scale(.84)">
            <g className="robot-wordmark" fill="white">
              <path d="M75 48a44 44 0 1 0 0 66L55 91a15 15 0 1 1 0-20Z" />
              <path d="M74 6h32v117H74zm38 33h32v84h-32zM150 6h32v65l21-32h37l-29 39 30 45h-38l-21-35v35h-32z" />
              <circle cx="128" cy="17" r="17" />
              <circle fill="#ffce39" cx="260" cy="107" r="18" />
            </g>
          </g>
          <g
            className="robot-greeting"
            fill="none"
            stroke="#3268ee"
            strokeWidth="12"
            strokeLinecap="round"
          >
            <path d="m1252 516 12-51m43 82 48-40m-23 96 53-7" />
          </g>
        </g>
      </svg>
      {ready && (
        <button
          type="button"
          className="robot-replay"
          aria-label="Rejouer la construction du robot"
          onClick={() => setReplay((n) => n + 1)}
        >
          <RotateCcw size={15} aria-hidden="true" />
          Rejouer
        </button>
      )}
    </div>
  );
}
