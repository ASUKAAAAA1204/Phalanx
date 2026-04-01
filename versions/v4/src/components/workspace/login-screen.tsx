"use client";

import { cyanButtonClass, helperTextClass, inputClass, labelClass } from "./ui";

interface LoginScreenProps {
  busy: string;
  loginUser: string;
  loginKey: string;
  message: string;
  onLogin: () => void;
  onLoginKeyChange: (value: string) => void;
  onLoginUserChange: (value: string) => void;
  seedAdmin: {
    username: string;
    accessKey: string;
  };
}

export function LoginScreen({
  busy,
  loginUser,
  loginKey,
  message,
  onLogin,
  onLoginKeyChange,
  onLoginUserChange,
  seedAdmin
}: LoginScreenProps) {
  const showSeedAdmin = process.env.NODE_ENV !== "production";

  return (
    <main className="phalanx-grid flex min-h-screen items-center justify-center p-6">
      <section className="panel-shell w-full max-w-xl rounded-3xl p-8">
        <p className="panel-title text-xs text-phalanx-copper/80">Private Console</p>
        <h1 className="mt-3 font-display text-3xl text-white">AI Contest Assistant</h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">
          Private access only. Sign in with an invited key to work on the shared contest spine.
        </p>
        <div className="mt-6 grid gap-4">
          <div>
            <label className={labelClass} htmlFor="login-user">
              Username
            </label>
            <input
              id="login-user"
              className={inputClass}
              value={loginUser}
              onChange={(event) => onLoginUserChange(event.target.value)}
              placeholder="Username"
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="login-key">
              Access key
            </label>
            <input
              id="login-key"
              className={inputClass}
              type="password"
              value={loginKey}
              onChange={(event) => onLoginKeyChange(event.target.value)}
              placeholder="Access key"
            />
          </div>
          <button className={cyanButtonClass} onClick={onLogin}>
            {busy || "Enter Console"}
          </button>
          {showSeedAdmin ? (
            <details className="rounded-2xl border border-phalanx-copper/12 bg-black/20 p-3">
              <summary className="cursor-pointer text-sm text-phalanx-cyan">Development bootstrap credentials</summary>
              <p className={helperTextClass}>
                Seed admin: {seedAdmin.username} / {seedAdmin.accessKey}
              </p>
            </details>
          ) : null}
          {message ? (
            <p aria-live="polite" className="text-sm text-rose-300">
              {message}
            </p>
          ) : null}
        </div>
      </section>
    </main>
  );
}
