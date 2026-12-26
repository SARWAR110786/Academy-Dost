"use client";

import { useSearchParams } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { PipLoginCard } from "@/components/pip/PipLoginCard";
import { createPipSignal, now } from "@/components/pip/signal";
import { loginAction, type LoginState } from "./actions";

/** An email needs a dot after the @. Phone and roll numbers have no @. */
const NAME_OK = /^[^@]+$|@.+\..+/;
const FIELD =
  "min-h-14 w-full rounded-2xl border border-slate-400 bg-white px-5 text-xl text-slate-900 outline-none transition placeholder:text-slate-500 hover:border-slate-600 focus:border-brand-600 focus:ring-4 focus:ring-brand-200";

export function LoginForm() {
  const params = useSearchParams();
  const next = params.get("next") ?? "";
  // An institute's own login link: /login?i=its-name
  const link = params.get("i") ?? "";
  const [state, formAction, pending] = useActionState<LoginState, FormData>(loginAction, {});
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [again, setAgain] = useState<LoginState | null>(null);
  const choose = state !== again ? state.choose : undefined;
  const askCode = !link && (state.needInstitute || code !== "");
  const [showPassword, setShowPassword] = useState(false);
  // Pip reads this every frame; changing it never redraws the form.
  const [pip] = useState(createPipSignal);

  useEffect(() => { pip.pending = pending; }, [pip, pending]);
  useEffect(() => { if (state.error) pip.errorAt = now(); }, [pip, state]);
  useEffect(() => { pip.peek = showPassword; }, [pip, showPassword]);
  const active = () => { pip.activeAt = now(); };

  return (
    <PipLoginCard signal={pip}>
      {choose ? (
        <form action={formAction}>
          <h1 className="text-[32px] leading-tight text-slate-900">Who is signing in?</h1>
          <p className="mb-5 mt-2 text-lg text-slate-700">This number belongs to more than one person.</p>
          <input type="hidden" name="email" value={email} /><input type="hidden" name="password" value={password} /><input type="hidden" name="institute" value={link || code} />
          <ul className="grid max-h-[46vh] gap-3 overflow-y-auto">
            {choose.map((p) => (
              <li key={p.id}>
                <button type="submit" name="account" value={p.id} disabled={pending} className="block min-h-14 w-full cursor-pointer rounded-2xl border border-slate-400 bg-white px-5 py-2.5 text-left transition-colors hover:border-brand-600 hover:bg-brand-50 disabled:cursor-wait">
                  <span className="block text-xl font-semibold text-slate-900">{p.name}</span><span className="block text-base text-slate-700">{p.detail}</span>
                </button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => setAgain(state)} className="mt-4 min-h-11 cursor-pointer text-lg font-semibold text-brand-600 underline underline-offset-4">Go back</button>
        </form>
      ) : (<>
      <h1 className="text-[36px] leading-none text-slate-900">Welcome back</h1>
      <p className="mb-5 mt-2 text-lg text-slate-700">For students, teachers and the office.</p>
      <form action={formAction} className="grid gap-4" onKeyDown={active} onPointerDown={active}>
        <input type="hidden" name="next" value={next} />
        {link && <input type="hidden" name="institute" value={link} />}
        {state.error && <p role="alert" className="rounded-2xl bg-rose-50 px-5 py-4 text-lg text-rose-700">{state.error}</p>}
        <label className="block">
          <span className="mb-1.5 block text-lg font-semibold text-slate-900">Email, phone or roll number</span>
          <input
            name="email" type="text" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={254} required value={email} className={FIELD}
            onFocus={() => { pip.focus = "email"; active(); }}
            onBlur={(e) => { if (pip.focus === "email") pip.focus = null; const v = e.currentTarget.value.trim(); if (v && !NAME_OK.test(v)) pip.errorAt = now(); }}
            onChange={(e) => { setEmail(e.target.value); pip.typedAt = now(); pip.emailLength = e.target.value.length; active(); }}
          />
        </label>
        {askCode && (
          <label className="block">
            <span className="mb-1.5 block text-lg font-semibold text-slate-900">Institute code</span>
            <input name="institute" type="text" required autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={80} placeholder="For example CA" value={code} onChange={(e) => { setCode(e.target.value); active(); }} className={FIELD} />
          </label>
        )}
        <div>
          <label htmlFor="password" className="mb-1.5 block text-lg font-semibold text-slate-900">Password</label>
          <div className="relative">
            <input
              id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={`${FIELD} pr-16`}
              onFocus={() => { pip.focus = "password"; active(); }} onBlur={() => { if (pip.focus === "password") pip.focus = null; }} onInput={active}
            />
            <button type="button" onMouseDown={(e) => e.preventDefault() /* keeps the password focused, so Pip can peek */} onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} className="absolute inset-y-0 right-1 flex w-14 cursor-pointer items-center justify-center rounded-2xl text-slate-700 hover:text-brand-600">
              {showPassword ? <EyeOff className="h-6 w-6" /> : <Eye className="h-6 w-6" />}
            </button>
          </div>
        </div>
        <button
          type="submit" disabled={pending} onPointerEnter={() => { pip.overButton = true; active(); }} onPointerLeave={() => { pip.overButton = false; }}
          className="mt-1 inline-flex min-h-15 w-full cursor-pointer items-center justify-center gap-3 rounded-2xl bg-brand-600 px-8 text-xl font-semibold text-white transition-colors hover:bg-brand-700 disabled:cursor-wait"
        >
          {pending ? <><Loader2 aria-hidden="true" className="h-6 w-6 animate-spin" /> Signing in</> : "Sign in"}
        </button>
      </form>
      </>)}
    </PipLoginCard>
  );
}
