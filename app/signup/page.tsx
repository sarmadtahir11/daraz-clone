"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import Link from "next/link";

import type { SignupFormData } from "@/types";
import Button from "@/components/Button";
import Input from "@/components/Input";

import {
  UI_STYLES,
  BUTTON_STYLES,
  FORM_STYLES,
} from "@/constants";

export default function SignupPage() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormData>();

  const onSubmit = async (formData: SignupFormData) => {
    setMessage("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Signup failed");
        return;
      }

      setMessage("Account created successfully!");

      setTimeout(() => {
        router.push("/login");
      }, 1000);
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
          Create Account
        </h1>

        <p className={FORM_STYLES.subtitle}>
          Sign up to continue shopping
        </p>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className={FORM_STYLES.form}
        >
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
            disabled={isSubmitting}
            className={`${BUTTON_STYLES.primary} ${FORM_STYLES.submitButton}`}
          >
            {isSubmitting ? "Creating Account..." : "Sign Up"}
          </Button>
        </form>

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