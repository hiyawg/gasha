"use client";

import { useEffect } from "react";
import { CONTACT_KEY } from "./QuoteWizard";

// Fills the request form's name, phone and city from the answers given in the
// step-by-step quote, so the customer doesn't type them twice.
export function ContactPrefill({ formId }: { formId: string }) {
  useEffect(() => {
    let saved: Record<string, string> = {};
    try {
      saved = JSON.parse(sessionStorage.getItem(CONTACT_KEY) ?? "{}");
    } catch {}
    const form = document.getElementById(formId) as HTMLFormElement | null;
    if (!form) return;
    for (const key of ["name", "phone", "city"]) {
      const input = form.elements.namedItem(key) as HTMLInputElement | null;
      if (input && saved[key] && (!input.value || key === "city")) input.value = saved[key];
    }
  }, [formId]);
  return null;
}
