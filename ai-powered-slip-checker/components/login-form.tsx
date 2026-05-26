"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

import { api } from "@/lib/api";

const storageKey = "slip-checker-auth";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@insureai.demo");
  const [password, setPassword] = useState("demo-pass-2024!");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const storedToken = window.localStorage.getItem(storageKey);

    if (storedToken) {
      router.replace("/dashboard");
    }
  }, [router]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    startTransition(async () => {
      try {
        const { token } = await api.login(email, password);
        window.localStorage.setItem(storageKey, token);
        router.replace("/dashboard");
      } catch (submitError) {
        setError(submitError instanceof Error ? submitError.message : "Login failed");
      }
    });
  }

  return (
    <div className="simple-auth-shell">
      <section className="simple-auth-card">
        <div className="simple-auth-header">
          <p className="eyebrow">AI-Powered Slip Checker</p>
          <h1>Sign in</h1>
          <p className="form-copy">Use the seeded test account to continue.</p>
        </div>

        <form className="stack simple-auth-form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Email</span>
            <input
              autoComplete="email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@insureai.demo"
              type="email"
              value={email}
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              autoComplete="current-password"
              onChange={(event) => setPassword(event.target.value)}
              placeholder="demo-pass-2024!"
              type="password"
              value={password}
            />
          </label>

          {error ? <p className="error-text">{error}</p> : null}

          <button className="primary-button" disabled={isPending} type="submit">
            {isPending ? "Signing in..." : "Open dashboard"}
          </button>
        </form>

        <div className="demo-card simple-demo-card">
          <span>Demo credentials</span>
          <code>admin@insureai.demo</code>
          <code>demo-pass-2024!</code>
        </div>
      </section>
    </div>
  );
}
