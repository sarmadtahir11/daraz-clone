
import type { InputProps, TextareaProps } from "@/types";
import { UI_STYLES } from "@/constants";

export default function Input({
  label,
  type = "text",
  placeholder,
  registration,
  error,
}: InputProps) {
  const inputId = registration.name;
  const errorId = `${inputId}-error`;

  return (
    <div>
      <label
        htmlFor={inputId}
        className="block mb-1 font-medium text-gray-800"
      >
        {label}
      </label>

      <input
        id={inputId}
        type={type}
        placeholder={placeholder}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        {...registration}
        className={UI_STYLES.input}
      />

      {error && (
        <p
          id={errorId}
          className="text-red-600 text-sm mt-1"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export function Textarea({
  label,
  placeholder,
  registration,
  error,
  rows = 4,
  className = UI_STYLES.adminTextarea,
  labelClassName = UI_STYLES.adminLabel,
  errorClassName = UI_STYLES.adminError,
}: TextareaProps) {
  const textareaId = registration.name;
  const errorId = `${textareaId}-error`;

  return (
    <div>
      <label
        htmlFor={textareaId}
        className={labelClassName}
      >
        {label}
      </label>

      <textarea
        id={textareaId}
        placeholder={placeholder}
        rows={rows}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        {...registration}
        className={className}
      />

      {error && (
        <p
          id={errorId}
          className={errorClassName}
        >
          {error}
        </p>
      )}
    </div>
  );
}
