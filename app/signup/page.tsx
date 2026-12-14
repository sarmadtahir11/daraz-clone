
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";

import type { SignupFormData } from "@/types";
import { signupUser } from "@/services/authService";

import Button from "@/components/Button";
import Input from "@/components/Input";
import Form from "@/components/Form";

import {
  UI_STYLES,
  BUTTON_STYLES,
  FORM_STYLES,
} from "@/constants";

export default function SignupPage() {
  const router = useRouter();
  const [message, setMessage] = useState("");

  const signupMutation = useMutation({
    mutationFn: signupUser,

    onSuccess: () => {
      setMessage("Account created successfully!");

      setTimeout(() => {
        router.push("/login");
      }, 1000);
    },

    onError: (error) => {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    },
  });

  const onSubmit = (formData: SignupFormData) => {
    setMessage("");
    signupMutation.mutate(formData);
  };

  return (
    <main className={`${UI_STYLES.page} ${FORM_STYLES.wrapper}`}>
      <div className={FORM_STYLES.card}>
        <h1 className={FORM_STYLES.title}>
          Create Account
        </h1>

        <p className={FORM_STYLES.subtitle}>
          Sign up to continue shopping
        </p>

        <Form<SignupFormData>
          onSubmit={onSubmit}
          className={FORM_STYLES.form}
        >
          {({ register, errors }) => (
            <>
              <Input
                label="Name"
                placeholder="Enter your name"
                registration={register("name", {
                  required: "Name is required",
                  minLength: {
                    value: 2,
                    message: "Name must be at least 2 characters",
                  },
                })}
                error={errors.name?.message}
              />

              <Input
                label="Email"
                type="email"
                placeholder="Enter your email"
                registration={register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^\S+@\S+\.\S+$/,
                    message: "Enter a valid email",
                  },
                })}
                error={errors.email?.message}
              />

              <Input
                label="Password"
                type="password"
                placeholder="Create a password"
                registration={register("password", {
                  required: "Password is required",
                  minLength: {
                    value: 8,
                    message: "Password must be at least 8 characters",
                  },
                })}
                error={errors.password?.message}
              />

              {message && (
                <p className={FORM_STYLES.message}>
                  {message}
                </p>
              )}

              <Button
                type="submit"
                disabled={signupMutation.isPending}
                className={`${BUTTON_STYLES.primary} ${FORM_STYLES.submitButton}`}
              >
                {signupMutation.isPending
                  ? "Creating Account..."
                  : "Sign Up"}
              </Button>
            </>
          )}
        </Form>

        <p className={FORM_STYLES.footer}>
          Already have an account?{" "}
          <Link
            href="/login"
            className={FORM_STYLES.link}
          >
            Login
          </Link>
        </p>
      </div>
    </main>
  );
}
