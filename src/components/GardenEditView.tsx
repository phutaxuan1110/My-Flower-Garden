import { DecorationPicker } from "./DecorationPicker";
import { useMemo, useRef, useState } from "react";
import { GardenEditActions } from "./GardenEditActions";
import { GardenEditCanvas } from "./GardenEditCanvas";
import { ConfirmationDialog } from "./ConfirmationDialog";
import { useGarden } from "../store/GardenProvider";
import { buildDisplayAreas } from "../lib/gardenLock";
import { useOpenedAreaIds } from "../lib/openedAreasFlag";
import { useToast } from "../hooks/useToast";
import { useLanguage } from "../i18n/LanguageProvider";
import type { BouquetWithFlowers, DecorationStyle } from "../types";

interface GardenEditViewProps {
  targetBouquet: BouquetWithFlowers;
  onExit: (areaId?: string) => void;
}

export function GardenEditView({ targetBouquet, onExit }: GardenEditViewProps) {
  const { bouquets, gardenAreas, placeBouquet } = useGarden();
  const { show } = useToast();
  const { t } = useLanguage();
  const openedAreaIds = useOpenedAreaIds();
  const scrollRef = useRef<HTMLDivElement>(null);

  const initialAreaId = targetBouquet.placement?.gardenAreaId;
  const initialSlotId = targetBouquet.placement?.slotId;
  const [selectedAreaId, setSelectedAreaId] = useState(initialAreaId);
  const [destination, setDestination] = useState(
    initialAreaId && initialSlotId ? { areaId: initialAreaId, slotId: initialSlotId } : null
  );
  const [decorationStyle, setDecorationStyle] = useState<DecorationStyle>(targetBouquet.placement?.decorationStyle ?? "none");
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);

  const bouquetsById = useMemo(() => new Map(bouquets.map((b) => [b.id, b])), [bouquets]);
  const placements = useMemo(
    () => bouquets.flatMap((bouquet) => bouquet.placement ? [bouquet.placement] : []),
    [bouquets]
  );
  const openAreas = buildDisplayAreas(gardenAreas, placements, openedAreaIds)
    .filter((area) => !area.isLocked && !area.isVirtual);
  const activeArea = openAreas.find((area) => area.id === selectedAreaId)
    ?? openAreas.find((area) => area.filledCount < area.capacity)
    ?? openAreas[0];
  const activeAreaId = activeArea?.id;
  const otherPlacements = placements.filter(
    (placement) => placement.bouquetId !== targetBouquet.id && placement.gardenAreaId === activeAreaId
  );
  const draftSlotId = destination?.areaId === activeAreaId ? destination?.slotId ?? null : null;
  const hasChanges = Boolean(destination && (
    destination.areaId !== initialAreaId || destination.slotId !== initialSlotId
    || decorationStyle !== (targetBouquet.placement?.decorationStyle ?? "none")
  ));

  function handleCancel() {
    if (hasChanges) {
      setConfirmDiscardOpen(true);
    } else {
      onExit();
    }
  }

  async function handleSave() {
    if (!hasChanges || !destination || destination.areaId !== activeAreaId || isSaving) return;
    setIsSaving(true);
    setSaveError(null);
    try {
      const result = await placeBouquet({
        bouquetId: targetBouquet.id,
        gardenAreaId: destination.areaId,
        slotId: destination.slotId,
        vaseStyle: targetBouquet.placement?.vaseStyle,
        decorationStyle,
      });
      if (result.ok) {
        show(t("gardenEdit.saved"));
        onExit(destination.areaId);
      } else {
        setSaveError(t("gardenEdit.slotOccupied"));
      }
    } catch {
      setSaveError(t("gardenEdit.saveFailed"));
    } finally {
      setIsSaving(false);
    }
  }

  if (!activeArea) {
    return (
      <div className="flex h-full flex-col">
        <div className="flex flex-1 items-center justify-center px-6 text-center text-sm text-[var(--color-muted)]">
          {t("gardenEdit.saveFailed")}
        </div>
        <GardenEditActions onCancel={() => onExit()} onSave={handleSave} isSaving={false} saveDisabled />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* Safe-area-top padding lives directly on this scrollable content
          (same background as the rest of the card) instead of a separate
          fixed header bar — that separate bar (with its own bg-white/95)
          was the actual cause of the white gap above Garden Edit Mode. */}
      <div ref={scrollRef} className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pb-4 pt-[max(16px,env(safe-area-inset-top))]">
        <p className="font-display text-base text-[var(--color-ink)]">{t("gardenEdit.title")}</p>
        {openAreas.length > 1 ? (
          <label className="mb-3 mt-2 block text-xs text-[var(--color-muted)]">
            {t("gardenEdit.destination")}
            <select
              value={activeArea.id}
              disabled={isSaving}
              onChange={(event) => {
                setSelectedAreaId(event.target.value);
                setSaveError(null);
              }}
              className="mt-1 block min-h-11 w-full rounded-xl border border-[var(--color-line)] bg-white px-3 text-sm text-[var(--color-ink)]"
            >
              {openAreas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name} ({area.filledCount}/{area.capacity})
                </option>
              ))}
            </select>
          </label>
        ) : (
          <p className="mb-3 font-display text-sm italic text-[var(--color-muted)]">{activeArea.name}</p>
        )}
        {saveError && <p className="mb-3 text-sm text-[var(--color-rose)]">{saveError}</p>}
        <GardenEditCanvas
          key={activeArea.id}
          scrollRef={scrollRef}
          disabled={isSaving}
          otherPlacements={otherPlacements}
          bouquetsById={bouquetsById}
          targetBouquet={{
            ...targetBouquet,
            placement: {
              id: targetBouquet.placement?.id ?? "placement-preview",
              bouquetId: targetBouquet.id,
              gardenAreaId: activeArea.id,
              slotId: draftSlotId ?? "",
              vaseStyle: targetBouquet.placement?.vaseStyle,
              decorationStyle,
              createdAt: targetBouquet.placement?.createdAt ?? "",
              updatedAt: targetBouquet.placement?.updatedAt ?? "",
            },
          }}
          theme={activeArea.theme}
          draftSlotId={draftSlotId}
          onDraftChange={(slotId) => {
            setSaveError(null);
            setDestination({ areaId: activeArea.id, slotId });
          }}
          onConflict={() => show(t("gardenEdit.slotOccupied"), "info")}
        />
        <div className="mt-4">
          <DecorationPicker bouquet={targetBouquet} value={decorationStyle} onChange={setDecorationStyle} disabled={isSaving} />
        </div>
      </div>

      <GardenEditActions onCancel={handleCancel} onSave={handleSave} isSaving={isSaving} saveDisabled={!hasChanges || destination?.areaId !== activeAreaId} />

      <ConfirmationDialog
        open={confirmDiscardOpen}
        title={t("gardenEdit.discardTitle")}
        description={t("gardenEdit.discardBody")}
        confirmLabel={t("gardenEdit.discardConfirm")}
        destructive
        onConfirm={() => {
          setConfirmDiscardOpen(false);
          onExit();
        }}
        onCancel={() => setConfirmDiscardOpen(false)}
      />
    </div>
  );
}
