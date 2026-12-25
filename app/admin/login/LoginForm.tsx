"use client";

import { useActionState } from "react";
import { unanswered } from "@/lib/connection";
import { signIn } from "./actions";

type State = { error?: string; username?: string; password?: string };

/** Keeps both fields when the connection drops, so nothing has to be typed again. */
const send = (state: State, form: FormData): Promise<State> =>
  signIn(state, form).catch((error) => ({ error: unanswered(error), username: String(form.get("username")), password: String(form.get("password")) }));

export function LoginForm() {
  const [state, action, pending] = useActionState(send, {});
  return (
    <form action={action} className="mt-6 grid gap-5" key={`${state.username}|${state.password}`}>
      {state.error && <p role="alert" className="error-text">{state.error}</p>}
      <label className="field"><span className="label">Username</span><input name="username" required autoComplete="username" autoCapitalize="none" defaultValue={state.username} className="input" /></label>
      <label className="field"><span className="label">Password</span><input name="password" type="password" required autoComplete="current-password" defaultValue={state.password} className="input" /></label>
      <button className="btn btn-go" disabled={pending}>{pending ? "Signing in" : "Sign in"}</button>
    </form>
  );
}
