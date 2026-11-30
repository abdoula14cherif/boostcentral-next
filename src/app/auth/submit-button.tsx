"use client";

import { useFormStatus } from "react-dom";

export function SubmitButton({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg bg-cobalt px-4 py-3 font-semibold text-white transition-colors hover:bg-[#0052cc] disabled:opacity-60"
    >
      {pending ? "Patiente…" : children}
    </button>
  );
}
