import type { DecorationStyle } from "../types";

/** Drawn outside the photo clip, using the same scalable coordinates as the frame. */
export function BouquetDecoration({ style }: { style?: DecorationStyle }) {
  switch (style) {
    case "sparkle":
      return (
        <g fill="#FFE39A" stroke="#9E6F35" strokeWidth=".9" strokeLinejoin="round">
          <path d="M16 9Q18 20 26 23Q18 25 16 36Q14 25 6 23Q14 20 16 9Z" />
          <path d="M86 45Q88 53 95 55Q88 57 86 65Q84 57 77 55Q84 53 86 45Z" />
          <path d="M26 79Q27 85 33 87Q27 89 26 95Q25 89 19 87Q25 85 26 79Z" />
          <circle cx="88" cy="29" r="2.4" fill="#FFF3CA" />
        </g>
      );
    case "butterflies":
      return (
        <g stroke="#775173" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
          {[{ x: 16, y: 28, angle: -25, fill: "#E4C4EE" }, { x: 84, y: 69, angle: 20, fill: "#F5B5CB" }].map(({ x, y, angle, fill }) => (
            <g key={x} transform={`translate(${x} ${y}) rotate(${angle})`}>
              <path d="M0 0C-15-19-21-1-8 3C-19 9-8 20 0 6C8 20 19 9 8 3C21-1 15-19 0 0Z" fill={fill} />
              <path d="M0-1V9M0 0Q-1-6-4-7M0 0Q1-6 4-7" fill="none" strokeWidth="1.6" />
              <path d="M-7-3-4 0M7-3 4 0" stroke="#FFF7FC" strokeWidth="2" />
            </g>
          ))}
        </g>
      );
    case "fairy-lights":
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 39Q14 12 27 21Q50 39 73 21Q86 12 92 39" fill="none" stroke="#775F53" strokeWidth="1.6" />
          {[{ x: 12, y: 30 }, { x: 27, y: 22 }, { x: 42, y: 29 }, { x: 58, y: 29 }, { x: 73, y: 22 }, { x: 88, y: 30 }].map(({ x, y }) => (
            <g key={x}>
              <circle cx={x} cy={y + 6} r="7" fill="#FFDF87" opacity=".35" />
              <path d={`M${x} ${y - 1}v4`} stroke="#775F53" strokeWidth="1.3" />
              <ellipse cx={x} cy={y + 6} rx="3" ry="4" fill="#FFE19A" stroke="#A57B3C" strokeWidth=".9" />
              <path d={`M${x - 1} ${y + 4}v2`} stroke="#FFFDF1" strokeWidth="1.2" />
            </g>
          ))}
        </g>
      );
    case "ribbon":
      return (
        <g stroke="#A34F6C" strokeWidth="1" strokeLinejoin="round">
          <path d="M47 83 37 99 34 94 27 95 40 79M53 83 63 99 66 94 73 95 60 79" fill="#D97891" />
          <path d="M48 80C35 64 22 72 28 84C32 92 43 86 50 83C57 86 68 92 72 84C78 72 65 64 52 80Z" fill="#EEA4BC" />
          <path d="M31 78Q38 76 46 81M69 78Q62 76 54 81" fill="none" stroke="#FFF0F5" strokeWidth="1.6" />
          <rect x="45" y="77" width="10" height="9" rx="3.5" fill="#D97891" />
        </g>
      );
    default:
      return null;
  }
}
