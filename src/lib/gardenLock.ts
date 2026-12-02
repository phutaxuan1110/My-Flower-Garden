// Sequential map/level unlock logic.
//
// A garden area can first be unlocked when the previous area is full.
// Moving a bouquet out of an area preserves access to gardens already opened.
//
// The one thing that doesn't exist yet in the data is the "next" area while
// the current last area is still being filled — but the user should always
// be able to see (a locked preview of) it. This file derives that preview
// without writing anything to storage, using the exact same deterministic
// naming/theme rules that will apply once the area is actually created, so
// the preview never has to change.
import { generateAreaName } from "./gardenNaming";
import { SLOTS_PER_GARDEN_AREA, themeForAreaOrder } from "./gardenLayout";
import type { GardenArea, GardenPlacement } from "../types";
export interface DisplayGardenArea {
  id: string;
  name: string;
  theme: string;
  order: number;
  filledCount: number;
  capacity: number;
  isLocked: boolean;
  /** True for the synthesized "next" preview that doesn't exist in storage yet. */
  isVirtual: boolean;
  /**
   * True when the area already exists (isVirtual === false) and every area
   * before it is full, but the person hasn't tapped the unlock gate yet —
   * i.e. it's real and reachable, just still waiting for the explicit
   * "Mở khoá" tap + water-reveal animation before it becomes an open,
   * interactive garden.
   */
  isReadyToUnlock: boolean;
}

export function countFilledSlots(area: Pick<GardenArea, "id">, placements: GardenPlacement[]): number {
  return new Set(placements.filter((p) => p.gardenAreaId === area.id).map((p) => p.slotId)).size;
}

export function isAreaFull(area: Pick<GardenArea, "id">, placements: GardenPlacement[]): boolean {
  return countFilledSlots(area, placements) >= SLOTS_PER_GARDEN_AREA;
}

/**
 * Consecutively unlocked real areas (sorted) + at most one trailing entry:
 * either a "ready to unlock" gate (the next area already exists but hasn't
 * been manually opened yet) or, if it doesn't exist yet, a locked preview.
 *
 * `openedAreaIds` holds the ids of areas the person has explicitly tapped
 * "Mở khoá" on (see openedAreasFlag.ts) — the very first area (order 0)
 * never needs this, it's always open.
 */
export function buildDisplayAreas(
  areas: GardenArea[],
  placements: GardenPlacement[],
  openedAreaIds: ReadonlySet<string> = new Set()
): DisplayGardenArea[] {
  const isOpened = (area: GardenArea) => area.order === 0 || openedAreaIds.has(area.id);

  const sorted = [...areas].sort((a, b) => a.order - b.order);
  const unlocked: GardenArea[] = [];

  for (const area of sorted) {
    const previous = unlocked[unlocked.length - 1];
    if (area.order !== (previous ? previous.order + 1 : 0)) continue;
    if (!isOpened(area)) break;
    unlocked.push(area);
  }

  const result: DisplayGardenArea[] = unlocked.map((area) => ({
    id: area.id,
    // The first three areas always show their fixed names regardless of what's stored — accounts created
    // before these names existed still have the old stored value (e.g.
    // "Garden Corner"), so the first three are always recomputed the same way
    // the theme is, rather than trusted from storage.
    name: area.order <= 2 ? generateAreaName(area.order) : area.name,
    // Deterministic from `order`, not the stored `theme` column: areas
    // created before the alternating garden/river scheme existed can have
    // a stale value (e.g. old default "spring") saved in the database,
    // which made every area render the same garden artwork instead of
    // alternating. Order is the single source of truth for which backdrop
    // an area shows, so it's recomputed here every time rather than
    // trusted from storage.
    theme: themeForAreaOrder(area.order),
    order: area.order,
    filledCount: countFilledSlots(area, placements),
    capacity: SLOTS_PER_GARDEN_AREA,
    isLocked: false,
    isVirtual: false,
    isReadyToUnlock: false,
  }));

  const last = unlocked[unlocked.length - 1];

  // The next unopened area still requires a full preceding garden.
  {
    const nextOrder = last ? last.order + 1 : 0;
    const existingNext = sorted.find((area) => area.order === nextOrder);
    result.push({
      id: existingNext?.id ?? `virtual-${nextOrder}`,
      name: generateAreaName(nextOrder),
      theme: themeForAreaOrder(nextOrder),
      order: nextOrder,
      filledCount: 0,
      capacity: SLOTS_PER_GARDEN_AREA,
      isLocked: Boolean(last), // area 0 (the very first) is never locked
      isVirtual: !existingNext,
      // Real row already exists (created the moment the previous area was
      // completed) and every area before it is full — it's just waiting on
      // the person to tap the unlock gate.
      isReadyToUnlock: Boolean(existingNext && last && isAreaFull(last, placements)),
    });
  }

  return result;
}
