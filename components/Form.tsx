
"use client";

import { useEffect } from "react";
import { useForm, type FieldValues } from "react-hook-form";

type FormProps<T extends FieldValues> = {
  children: (form: {
    register: any;
    errors: any;
  }) => React.ReactNode;
  onSubmit: (data: T) => void;
  className?: string;
  onFormReady?: (reset: (data?: T) => void) => void;
};

export default function Form<T extends FieldValues>({
  children,
  onSubmit,
  className,
  onFormReady,
}: FormProps<T>) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<T>();

  useEffect(() => {
    onFormReady?.(reset);
  }, [onFormReady, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className={className}>
      {children({ register, errors })}
    </form>
  );
}
