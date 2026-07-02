"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (localStorage.getItem("homzz_admin") === "true") {
      router.replace("/admin/dashboard");
    }
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as {
          error?: string;
        };

        setError(data.error || "Incorrect password");
        return;
      }

      localStorage.setItem("homzz_admin", "true");
      localStorage.setItem("homzz_admin_password", password);
      router.replace("/admin/dashboard");
    } catch (submitError) {
      console.error("Admin login error:", submitError);
      setError("Could not sign in right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-4 py-12 text-text-dark">
      <section className="w-full max-w-md rounded-2xl border border-primary/10 bg-white p-6 shadow-xl shadow-primary/10 sm:p-8">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <LockKeyhole aria-hidden="true" className="h-7 w-7" />
          </div>
          <p className="font-heading text-3xl font-bold text-primary">HOMZZ</p>
          <h1 className="mt-3 font-heading text-2xl font-bold">
            Admin Login
          </h1>
          <p className="mt-2 text-sm text-text-dark/60">
            Enter the admin password to review designers and callbacks.
          </p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            autoComplete="current-password"
            placeholder="Enter admin password"
          />

          {error ? (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
              {error === "Unauthorized" ? "Incorrect password" : error}
            </p>
          ) : null}

          <Button type="submit" className="w-full" isLoading={isSubmitting}>
            Login
          </Button>
        </form>
      </section>
    </main>
  );
}
