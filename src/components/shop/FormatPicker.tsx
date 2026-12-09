import type { ItemFormat } from "@/content/types";

/**
 * The formats as pill-shaped native radios (arrow keys move between them). With one format,
 * a plain line instead.
 */
export function FormatPicker({
  formats,
  value,
  onChange,
  legend,
  name,
}: {
  formats: ItemFormat[];
  value: string;
  onChange(id: string): void;
  legend: string;
  name: string;
}) {
  if (formats.length === 1) return <p className="font-sans text-sm font-medium text-paper/80">{formats[0].label}</p>;
  return (
    <fieldset>
      <legend className="sr-only">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {formats.map((format) => (
          <label key={format.id} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              value={format.id}
              checked={value === format.id}
              onChange={() => onChange(format.id)}
              className="peer sr-only"
            />
            <span className="inline-flex rounded-full border border-paper/30 px-4 py-2 font-sans text-sm font-medium transition-colors duration-300 hover:border-paper/70 peer-checked:border-paper peer-checked:bg-paper peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-paper">
              {format.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
