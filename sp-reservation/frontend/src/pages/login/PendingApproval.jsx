// src/pages/login/PendingApproval.jsx
export default function PendingApproval({ user, onSignOut }) {
  const isDisapproved = user?.approvalStatus === "disapproved";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-b from-[#D7EFFB] via-[#E9F7EF] to-white px-5 py-10 text-[#0A5C32]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 left-1/2 h-105 w-210 -translate-x-1/2 rounded-full bg-linear-to-r from-[#008ED6]/15 via-[#68C143]/12 to-[#00A651]/15 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-md text-center">
        <header className="mb-6">
          <h1 className="m-0 text-[32px] leading-tight font-bold tracking-[-0.04em] text-[#4B4742]">
            ABTLab<span className="text-[#00A651]">Reserve</span>
          </h1>
        </header>

        <section className="rounded-3xl border border-white/95 bg-linear-to-b from-[#E5F4FC] via-[#F4FBF7] to-white p-8 shadow-[0_20px_50px_rgba(0,142,214,0.10)]">
          <h2 className="mt-0 mb-2 text-lg font-bold text-[#0A5C32]">
            {isDisapproved
              ? "Registration Disapproved"
              : "Please wait for admin to approve your request"}
          </h2>

          <p className="mt-0 mb-6 text-sm leading-6 text-[#2F6F4E]">
            {isDisapproved
              ? `Your access request for ${user?.email} was not approved. Please contact the laboratory administrator for assistance.`
              : `Thank you, ${user?.firstName || "User"}. Your profile (${user?.email}) has been submitted and is currently pending administrator review.`}
          </p>

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#C7E3D4] bg-white text-sm font-semibold text-[#2F6F4E] transition-colors hover:bg-[#F2FBF6]"
          >
            <span aria-hidden="true">←</span>
            Back
          </button>
        </section>
      </div>
    </main>
  );
}