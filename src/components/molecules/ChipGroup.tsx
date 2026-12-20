import { SelectableChip } from "@/components/atoms/SelectableChip";

interface ChipOption<T extends string> {
  value: T;
  label: string;
}

interface ChipGroupProps<T extends string> {
  label: string;
  options: readonly ChipOption<T>[];
  value: T;
  onChange: (next: T) => void;
  required?: boolean;
}

export function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  required,
}: ChipGroupProps<T>) {
  return (
    <div className="ge-field" role="group" aria-label={label}>
      <span className="ge-field-label">
        {label}
        {required ? <span style={{ color: "var(--color-text-error)" }}> *</span> : null}
      </span>
      <div className="ge-chip-group">
        {options.map((option) => (
          <SelectableChip
            key={option.value}
            label={option.label}
            active={option.value === value}
            onClick={() => onChange(option.value)}
          />
        ))}
      </div>
    </div>
  );
}
