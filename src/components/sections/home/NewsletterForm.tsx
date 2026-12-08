"use client";

import { useId, useState, useSyncExternalStore, type FormEvent } from "react";
import { isValidEmail } from "@/lib/validation";

type Status = "idle" | "error" | "success";

const noSubscription = () => () => {};

/** False in the server HTML and during hydration, true once React handles events. */
function useHydrated(): boolean {
  return useSyncExternalStore(noSubscription, () => true, () => false);
}

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const inputId = useId();
  const statusId = useId();
  const hydrated = useHydrated();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "success" && email === "") return;
    if (!isValidEmail(email)) {
      setStatus("error");
      return;
    }
    // TODO(stage 2): send to mailing service. Nothing is saved yet.
    setStatus("success");
    setEmail("");
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="mt-8">
      <label htmlFor={inputId} className="sr-only">
        Email address
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id={inputId}
          type="email"
          name="email"
          autoComplete="email"
          placeholder="Enter your email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (status !== "idle") setStatus("idle");
          }}
          aria-invalid={status === "error"}
          aria-describedby={statusId}
          className="min-w-0 flex-1 rounded-full border border-paper/25 bg-transparent px-6 py-3.5 font-sans text-base text-paper placeholder:text-paper/40 focus:border-paper focus:outline-none aria-[invalid=true]:border-paper"
        />
        <button
          type="submit"
          // Disabled until hydrated: a native submit would GET /?email=… (address in the URL and logs).
          disabled={!hydrated || (status === "success" && email === "")}
          className="rounded-full bg-paper px-8 py-3.5 font-sans text-sm font-semibold text-ink transition-colors hover:bg-neutral-300 disabled:cursor-default disabled:opacity-60"
        >
          Subscribe
        </button>
      </div>
      <p id={statusId} aria-live="polite" className="mt-4 min-h-6 font-sans text-sm text-paper/80">
        {status === "error" && "Please enter a valid email address."}
        {status === "success" && "Thank you, you're on the list."}
      </p>
    </form>
  );
}
