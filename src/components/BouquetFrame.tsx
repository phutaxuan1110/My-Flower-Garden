import { useId } from "react";
import type { CSSProperties } from "react";
import { normalizeFrameStyle } from "../lib/bouquetFrames";
import type { DecorationStyle, FrameStyle } from "../types";
import { BouquetDecoration } from "./BouquetDecoration";

interface BouquetFrameProps {
  imageUrl: string;
  frameStyle: FrameStyle;
  alt: string;
  className?: string;
  rounded?: boolean;
  style?: CSSProperties;
  decorationStyle?: DecorationStyle;
}

const SHAPES: Record<FrameStyle, string> = {
  "classic-circle": "M50 2A48 48 0 1 1 50 98A48 48 0 1 1 50 2Z",
  heart: "M50 96C44 96 5 70 3 39C1 17 14 4 30 5C39 5 45 11 48 17Q50 21 52 17C55 11 61 5 70 5C86 4 99 17 97 39C95 70 56 96 50 96Z",
  star: "M50 3C56 3 61 17 65 27Q66 29 69 29C82 30 96 32 97 39C98 47 85 56 76 63Q74 64 74.5 67C77 80 80 94 74 97C67 101 56 90 52 86Q50 84 48 86C40 92 29 101 23 97C16 93 21 79 23.5 67Q24 64 22 62.5C12 56 1 47 3 39C5 31 20 30 31 29Q34 29 35 26C40 14 44 3 50 3Z",
};

export function BouquetFrame({ imageUrl, frameStyle, alt, className = "", style, decorationStyle }: BouquetFrameProps) {
  const clipId = `bouquet-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const shape = normalizeFrameStyle(frameStyle);

  return (
    <div className={`relative flex items-center justify-center ${className}`} style={style} data-frame={shape}>
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid meet"
        className="no-callout block h-full w-full overflow-visible"
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        focusable="false"
        onContextMenu={(event) => event.preventDefault()}
      >
        <defs>
          <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
            <path d={SHAPES[shape]} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect width="100" height="100" fill="var(--color-blush)" />
          <image href={imageUrl} width="100" height="100" preserveAspectRatio="xMidYMid slice" />
        </g>
        <g className="pointer-events-none" aria-hidden="true" data-decoration={decorationStyle ?? "none"}>
          <BouquetDecoration style={decorationStyle} />
        </g>
      </svg>
    </div>
  );
}
