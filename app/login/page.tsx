
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useMutation } from "@tanstack/react-query";

import type { LoginFormData } from "@/types";
import { loginUser } from "@/services/authService";

import Button from "@/components/Button";
import Input from "@/components/Input";
import Form from "@/components/Form";

import {
  UI_STYLES,
  BUTTON_STYLES,
  FORM_STYLES,
} from "@/constants";

export default function LoginPage() {
  const router = useRouter();
  const [message, setMessage] = useState("");

  const loginMutation = useMutation({
    mutationFn: loginUser,

    onSuccess: (user) => {
      setMessage("Login successful!");

      window.dispatchEvent(new Event("auth-changed"));

      if (user.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/");
      }

      router.refresh();
    },

    onError: (error) => {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    },
  });

  const onSubmit = (formData: LoginFormData) => {
    setMessage("");
    loginMutation.mutate(formData);
  };

  return (
    <main className={`${UI_STYLES.page} ${FORM_STYLES.wrapper}`}>
      <div className={FORM_STYLES.card}>
        <h1 className={FORM_STYLES.title}>
          Welcome Back
        </h1>

        <p className={FORM_STYLES.subtitle}>
          Login to your account
        </p>

        <Form<LoginFormData>
          onSubmit={onSubmit}
          className={FORM_STYLES.form}
        >
          {({ register, errors }) => (
            <>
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
                placeholder="Enter your password"
                registration={register("password", {
                  required: "Password is required",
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
                disabled={loginMutation.isPending}
                className={`${BUTTON_STYLES.primary} ${FORM_STYLES.submitButton}`}
              >
                {loginMutation.isPending
                  ? "Logging in..."
                  : "Login"}
              </Button>
            </>
          )}
        </Form>

        <p className={FORM_STYLES.footer}>
          Don't have an account?{" "}
          <Link
            href="/signup"
            className={FORM_STYLES.link}
          >
            Sign Up
          </Link>
        </p>
      </div>
    </main>
  );
}
