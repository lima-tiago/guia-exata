interface SelectableChipProps {
  active: boolean;
  label: string;
  onClick: () => void;
}

export function SelectableChip({ active, label, onClick }: SelectableChipProps) {
  return (
    <button
      type="button"
      className={`ge-chip${active ? " ge-chip-active" : ""}`}
      aria-pressed={active}
      onClick={onClick}
    >
      {label}
    </button>
  );
}
