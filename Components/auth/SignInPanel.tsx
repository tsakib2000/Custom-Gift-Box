const ERRORS: Record<string, string> = {
  auth: "We couldn't sign you in. Please try again.",
  setup: "Accounts are temporarily unavailable. Please try again later.",
  https: "Signing in needs a secure (https) address, so it doesn't work on localhost.",
};

interface SignInPanelProps {
  label: string;
  next?: string;
  error?: string;
}

export default function SignInPanel({ label, next, error }: SignInPanelProps) {
  return (
    <div className="grid gap-5">
      {error && (
        <p
          role="alert"
          className="rounded-lg border border-[#e2b8b3] bg-[#fbf1ef] px-3.5 py-2.5 text-sm text-[#b4534a]"
        >
          {ERRORS[error] ?? ERRORS.auth}
        </p>
      )}
      <p className="text-sm leading-relaxed text-[#8a7560]">
        No password needed. Enter your email on the next page and we&apos;ll send
        you a code.
      </p>
      {/* A form, not a Link: Next must never prefetch the sign-in redirect. */}
      <form action="/auth/login">
        {next && <input type="hidden" name="next" value={next} />}
        <button
          type="submit"
          className="h-11 w-full cursor-pointer rounded-full bg-[#2c2420] text-sm font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-[#8a7560]"
        >
          {label}
        </button>
      </form>
    </div>
  );
}
