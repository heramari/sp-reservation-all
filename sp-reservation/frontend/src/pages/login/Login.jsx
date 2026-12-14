// Login.jsx
import { useId, useState } from "react";
import { useGoogleLogin } from "@react-oauth/google";
import { loginWithGoogleCode } from "../../api/auth";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "focus-visible:outline-[#00A651]";

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
      />
      <path
        fill="#FF3D00"
        d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-12.034-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
      />
    </svg>
  );
}

export default function Login({
  onGoogleSignIn = (user) => console.log("Google sign-in:", user),
  error = "",
}) {
  const id = useId();
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [localError, setLocalError] = useState("");

  const message = error || localError;

  const handleGooglePopup = useGoogleLogin({
    flow: "auth-code",
    onSuccess: async ({ code }) => {
      setGoogleSubmitting(true);
      setLocalError("");
      try {
        const user = await loginWithGoogleCode(code);
        onGoogleSignIn(user);
      } catch (err) {
        setLocalError(
          err?.message || "Google sign-in failed. Please try again."
        );
      } finally {
        setGoogleSubmitting(false);
      }
    },
    onError: () => {
      setLocalError("Google sign-in popup was closed or failed.");
    },
  });

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-b from-[#D7EFFB] via-[#E9F7EF] to-white px-5 py-10 text-[#0A5C32]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 left-1/2 h-105 w-210 -translate-x-1/2 rounded-full bg-linear-to-r from-[#008ED6]/15 via-[#68C143]/12 to-[#00A651]/15 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-105">
        <header className="mb-6 text-center">
          <h1 className="m-0 text-[32px] leading-tight font-bold tracking-[-0.04em] text-[#4B4742] sm:text-[40px]">
            ABTLab
            <span className="text-[#00A651]">Reserve</span>
          </h1>
        </header>

        <section
          aria-labelledby={`${id}-login-heading`}
          className="rounded-3xl border border-white/95 bg-linear-to-b from-[#E5F4FC] via-[#F4FBF7] to-white p-7 text-[#0A5C32] shadow-[0_20px_50px_rgba(0,142,214,0.10)] backdrop-blur-sm sm:p-9"
        >
          <h2 id={`${id}-login-heading`} className="sr-only">
            Sign in
          </h2>

          <p className="mb-6 mt-0 text-center text-sm leading-5 text-[#2F6F4E]">
            Sign in with your Google account to access the laboratory calendar
            and manage your bookings.
          </p>

          {message && (
            <p
              role="alert"
              className="mb-4 mt-0 rounded-xl border border-[#f3cdcd] bg-[#fff2f2] px-4 py-3 text-sm font-medium text-[#9c2626]"
            >
              {message}
            </p>
          )}

          <button
            type="button"
            disabled={googleSubmitting}
            onClick={() => handleGooglePopup()}
            className={
              "flex h-12 w-full cursor-pointer items-center justify-center " +
              "gap-3 rounded-xl border border-[#C7E3D4] bg-white " +
              "text-sm font-semibold text-[#0A5C32] shadow-xs transition-colors " +
              "hover:border-[#00A651]/50 hover:bg-[#F2FBF6] " +
              "disabled:cursor-not-allowed disabled:opacity-60 " +
              FOCUS_RING
            }
          >
            <GoogleIcon />
            {googleSubmitting ? "Signing in with Google…" : "Sign in with Google"}
          </button>

          <p className="mb-0 mt-5 text-center text-xs leading-4 text-[#4D8568]">
            First-time users will be asked to complete their profile for admin
            approval.
          </p>
        </section>
      </div>
    </main>
  );
}