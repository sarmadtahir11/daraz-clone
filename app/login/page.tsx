
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { LoginFormData } from "@/types";
import Button from "@/components/Button";
import Input from "@/components/Input";

import {
  UI_STYLES,
  BUTTON_STYLES,
  FORM_STYLES,
} from "@/constants";

export default function LoginPage() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>();

  const onSubmit = async (formData: LoginFormData) => {
    setMessage("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setMessage(data.message || "Login failed");
        return;
      }

      setMessage("Login successful!");

      if (data.user.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/");
      }

      router.refresh();
    } catch {
      setMessage("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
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

        <form
          onSubmit={handleSubmit(onSubmit)}
          className={FORM_STYLES.form}
        >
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
            disabled={isSubmitting}
            className={`${BUTTON_STYLES.primary} ${FORM_STYLES.submitButton}`}
          >
            {isSubmitting ? "Logging in..." : "Login"}
          </Button>
        </form>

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
