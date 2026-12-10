
import type { InputProps, TextareaProps } from "@/types";
import { UI_STYLES } from "@/constants";

export default function Input({
  label,
  type = "text",
  placeholder,
  registration,
  error,
}: InputProps) {
  return (
    <div>
      <label className="block mb-1 font-medium text-gray-800">
        {label}
      </label>

      <input
        type={type}
        placeholder={placeholder}
        {...registration}
        className={UI_STYLES.input}
      />

      {error && (
        <p className="text-red-600 text-sm mt-1">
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
  return (
    <div>
      <label className={labelClassName}>
        {label}
      </label>

      <textarea
        placeholder={placeholder}
        rows={rows}
        {...registration}
        className={className}
      />

      {error && (
        <p className={errorClassName}>
          {error}
        </p>
      )}
    </div>
  );
}
