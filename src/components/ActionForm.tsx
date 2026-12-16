"use client";

import { createContext, startTransition, useActionState, useContext } from "react";
import type { FormState } from "@/app/actions";
import { Alert } from "./ui";

const Pending = createContext(false);

// A form whose server action returns { error } for problems the user can fix.
// The message appears below the form. Submitting through onSubmit rather than the
// form's action prop stops React from clearing what the user typed when it fails.
export function ActionForm({
  action,
  id,
  className,
  children,
}: {
  action: (prev: FormState, form: FormData) => Promise<FormState>;
  id?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form
      id={id}
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => formAction(data));
      }}
    >
      <Pending.Provider value={pending}>{children}</Pending.Provider>
      {state?.error && <Alert tone="error">{state.error}</Alert>}
    </form>
  );
}

export function SubmitButton({ label, pendingLabel }: { label: string; pendingLabel: string }) {
  const pending = useContext(Pending);
  return (
    <button disabled={pending} className="btn btn-brand min-w-36">
      {pending ? pendingLabel : label}
    </button>
  );
}
