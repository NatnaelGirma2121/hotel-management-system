import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { authApi } from "../../services/auth.api.js";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();
  const [serverError, setServerError] = useState(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async ({ password }) => {
    setServerError(null);
    try {
      await authApi.resetPassword({ token, password });
      navigate("/login");
    } catch (err) {
      setServerError(err.response?.data?.message || "That reset link is invalid or expired.");
    }
  };

  if (!token) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-6 text-center">
        <p className="text-ink/60">
          Missing reset token. Use the link from your email, or request a new one from{" "}
          <a href="/forgot-password" className="text-brass-dark">
            here
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md">
        <h1 className="font-display text-3xl text-center mb-8">Choose a new password</h1>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-widest2 text-ink/50 mb-1">
              New password
            </label>
            <input
              type="password"
              {...register("password", {
                required: "Password is required",
                minLength: { value: 8, message: "At least 8 characters" },
              })}
              className="w-full border-b border-ink/20 bg-transparent py-2 focus:border-brass outline-none"
            />
            {errors.password && (
              <p className="text-ember text-sm mt-1">{errors.password.message}</p>
            )}
          </div>

          {serverError && <p className="text-ember text-sm">{serverError}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-ink text-parchment py-3 font-mono text-sm uppercase tracking-widest2 hover:bg-teal transition-colors disabled:opacity-60"
          >
            {isSubmitting ? "Saving…" : "Save new password"}
          </button>
        </form>
      </div>
    </div>
  );
}
