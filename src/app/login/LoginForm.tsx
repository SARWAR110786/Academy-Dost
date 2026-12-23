"use client";

import { useSearchParams } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Mascot } from "@/components/logo";
import { loginAction, type LoginState } from "./actions";

/** A complete-looking email: something, @, something, a dot, something */
const EMAIL_OK = /@.+\..+/;
const FIELD =
  "min-h-14 w-full rounded-2xl border border-slate-400 bg-white px-5 text-xl text-slate-900 outline-none transition placeholder:text-slate-500 hover:border-slate-600 focus:border-brand-600 focus:ring-4 focus:ring-brand-200";

export function LoginForm() {
  const next = useSearchParams().get("next") ?? "";
  const [state, formAction, pending] = useActionState<LoginState, FormData>(loginAction, {});
  const [email, setEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);


  return (
    <div className="relative pt-36 [@media(max-height:760px)]:pt-24"><Mascot onBlue className="absolute left-1/2 top-0 h-54 w-auto [@media(max-height:760px)]:h-38 -translate-x-1/2" /><div className="relative rounded-3xl bg-white p-6 sm:p-9">
      <h1 className="text-[36px] leading-none text-slate-900">Welcome back</h1>
      <p className="mb-5 mt-2 text-lg text-slate-700">For students, teachers and the office.</p>
      <form action={formAction} className="grid gap-4">
        <input type="hidden" name="next" value={next} />
        {state.error && <p role="alert" className="rounded-2xl bg-rose-50 px-5 py-4 text-lg text-rose-700">{state.error}</p>}
        <label className="block">
          <span className="mb-1.5 block text-lg font-semibold text-slate-900">Email</span>
          <input
            name="email" type="email" autoComplete="email" required value={email} className={FIELD}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <div>
          <label htmlFor="password" className="mb-1.5 block text-lg font-semibold text-slate-900">Password</label>
          <div className="relative">
            <input
              id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required className={`${FIELD} pr-16`}
              
            />
            <button type="button" onMouseDown={(e) => e.preventDefault() /* keeps the password focused */} onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} className="absolute inset-y-0 right-1 flex w-14 cursor-pointer items-center justify-center rounded-2xl text-slate-700 hover:text-brand-600">
              {showPassword ? <EyeOff className="h-6 w-6" /> : <Eye className="h-6 w-6" />}
            </button>
          </div>
        </div>
        <button
          type="submit" disabled={pending}
          className="mt-1 inline-flex min-h-15 w-full cursor-pointer items-center justify-center gap-3 rounded-2xl bg-brand-600 px-8 text-xl font-semibold text-white transition-colors hover:bg-brand-700 disabled:cursor-wait"
        >
          {pending ? <><Loader2 aria-hidden="true" className="h-6 w-6 animate-spin" /> Signing in</> : "Sign in"}
        </button>
      </form>
    </div></div>
  );
}
