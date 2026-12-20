import type { InputHTMLAttributes } from "react";
import { Input } from "@/components/atoms/Input";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  helper?: string;
  helperTone?: "default" | "review" | "error";
  mono?: boolean;
  review?: boolean;
  badge?: React.ReactNode;
}

export function TextField({
  id,
  label,
  helper,
  helperTone = "default",
  mono = false,
  review = false,
  badge,
  required,
  ...props
}: TextFieldProps) {
  const helperId = helper ? `${id}-helper` : undefined;
  const helperClass =
    helperTone === "review"
      ? "ge-field-helper ge-field-helper-review"
      : helperTone === "error"
      ? "ge-field-helper ge-field-helper-error"
      : "ge-field-helper";

  return (
    <div className="ge-field">
      <label htmlFor={id} className="ge-field-label">
        <span>
          {label}
          {required ? <span style={{ color: "var(--color-text-error)" }}> *</span> : null}
        </span>
        {badge}
      </label>
      <Input
        id={id}
        mono={mono}
        review={review}
        required={required}
        aria-describedby={helperId}
        {...props}
      />
      {helper ? (
        <span id={helperId} className={helperClass}>
          {helper}
        </span>
      ) : null}
    </div>
  );
}
