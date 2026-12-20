import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  mono?: boolean;
  review?: boolean;
}

export function Input({
  mono = false,
  review = false,
  className = "",
  ...props
}: InputProps) {
  const classes = [
    "ge-input",
    mono ? "mono" : "",
    review ? "ge-input-review" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <input className={classes} {...props} />;
}
