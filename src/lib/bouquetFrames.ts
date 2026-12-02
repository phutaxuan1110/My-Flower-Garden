import type { FrameStyle } from "../types";

/** Older saved shapes are presented as circles until the owner chooses a new shape. */
export function normalizeFrameStyle(value: unknown): FrameStyle {
  return value === "heart" || value === "star" ? value : "classic-circle";
}
