import { BouquetFrame } from "./BouquetFrame";
import { useLanguage } from "../i18n/LanguageProvider";
import type { TranslationKey } from "../i18n/translations";
import { DECORATION_STYLES } from "../types";
import type { BouquetWithFlowers, DecorationStyle } from "../types";

const LABELS: Record<DecorationStyle, TranslationKey> = {
  none: "decoration.none",
  sparkle: "decoration.sparkle",
  butterflies: "decoration.butterflies",
  "fairy-lights": "decoration.fairyLights",
  ribbon: "decoration.ribbon",
};

export function DecorationPicker({ bouquet, value, onChange, disabled = false }: {
  bouquet: BouquetWithFlowers;
  value: DecorationStyle;
  onChange: (style: DecorationStyle) => void;
  disabled?: boolean;
}) {
  const { t } = useLanguage();
  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="mb-2 text-sm font-medium text-[var(--color-ink)]">{t("add.placement.addDecoration")}</legend>
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-2">
        {DECORATION_STYLES.map(({ id }) => (
          <button
            key={id}
            type="button"
            aria-pressed={value === id}
            onClick={() => onChange(id)}
            className={`flex w-[88px] shrink-0 flex-col items-center gap-2 rounded-2xl border px-2 py-3 text-[11px] font-medium ${
              value === id
                ? "border-[var(--color-rose)] bg-[var(--color-blush)] text-[var(--color-rose)]"
                : "border-[var(--color-line)] bg-white/70 text-[var(--color-ink)]"
            }`}
          >
            <BouquetFrame imageUrl={bouquet.imageUrl} frameStyle={bouquet.frameStyle} alt="" decorationStyle={id} className="h-16 w-16" />
            {t(LABELS[id])}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
