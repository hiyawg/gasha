"use client";

import { createContext, startTransition, useActionState, useContext } from "react";
import type { FormState } from "@/app/actions";

const Pending = createContext(false);

// A form whose server action returns { error } for problems the user can fix.
// The message appears below the form. Submitting through onSubmit rather than the
// form's action prop stops React from clearing what the user typed when it fails.
export function ActionForm({
  action,
  className,
  children,
}: {
  action: (prev: FormState, form: FormData) => Promise<FormState>;
  className?: string;
  children: React.ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => formAction(data));
      }}
    >
      <Pending.Provider value={pending}>{children}</Pending.Provider>
      {state?.error && (
        <p role="alert" className="rounded-md border border-bad bg-bad-soft px-4 py-3 font-semibold text-bad">
          {state.error}
        </p>
      )}
    </form>
  );
}

export function SubmitButton({ label, pendingLabel }: { label: string; pendingLabel: string }) {
  const pending = useContext(Pending);
  return (
    <button disabled={pending} className="rounded-md bg-teal px-5 py-2.5 font-semibold text-white hover:bg-ink disabled:opacity-60">
      {pending ? pendingLabel : label}
    </button>
  );
}
