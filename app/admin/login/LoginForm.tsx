"use client";

import { useActionState } from "react";
import { signIn } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, {});
  return (
    <form action={action} className="mt-6 grid gap-5" key={state.username}>
      {state.error && <p role="alert" className="error-text">{state.error}</p>}
      <label className="field"><span className="label">Username</span><input name="username" required autoComplete="username" autoCapitalize="none" defaultValue={state.username} className="input" /></label>
      <label className="field"><span className="label">Password</span><input name="password" type="password" required autoComplete="current-password" className="input" /></label>
      <button className="btn btn-go" disabled={pending}>{pending ? "Signing in" : "Sign in"}</button>
    </form>
  );
}
