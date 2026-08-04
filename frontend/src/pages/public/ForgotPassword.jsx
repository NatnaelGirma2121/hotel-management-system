import { useState } from "react";
import { useForm } from "react-hook-form";
import { authApi } from "../../services/auth.api.js";

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async ({ email }) => {
    await authApi.forgotPassword(email); // backend always responds success — no enumeration
    setSent(true);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md text-center">
        <h1 className="font-display text-3xl mb-4">Reset your password</h1>
        {sent ? (
          <p className="text-ink/60">
            If that email is registered, a reset link is on its way. Check your inbox.
          </p>
        ) : (
          <>
            <p className="text-ink/60 mb-8">
              Enter the email on your account and we'll send a reset link.
            </p>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 text-left">
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-widest2 text-ink/50 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  {...register("email", { required: "Email is required" })}
                  className="w-full border-b border-ink/20 bg-transparent py-2 focus:border-brass outline-none"
                />
                {errors.email && (
                  <p className="text-ember text-sm mt-1">{errors.email.message}</p>
                )}
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-ink text-parchment py-3 font-mono text-sm uppercase tracking-widest2 hover:bg-teal transition-colors disabled:opacity-60"
              >
                {isSubmitting ? "Sending…" : "Send reset link"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
