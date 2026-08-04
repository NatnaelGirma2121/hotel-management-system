import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useAuth } from "../../context/AuthContext.jsx";

export default function Register() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState(null);
  const [done, setDone] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (values) => {
    setServerError(null);
    try {
      await registerUser(values);
      setDone(true);
    } catch (err) {
      setServerError(err.response?.data?.message || "Something went wrong. Try again.");
    }
  };

  if (done) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-6 py-16 text-center">
        <div className="max-w-md">
          <h1 className="font-display text-3xl mb-4">Check your inbox</h1>
          <p className="text-ink/60">
            We've sent a verification link to confirm your email. Once
            verified, you can log in and start booking.
          </p>
          <button
            onClick={() => navigate("/login")}
            className="mt-8 bg-ink text-parchment py-3 px-6 font-mono text-sm uppercase tracking-widest2 hover:bg-teal transition-colors"
          >
            Go to login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md">
        <p className="font-mono text-xs uppercase tracking-widest2 text-brass-dark mb-2 text-center">
          Join us
        </p>
        <h1 className="font-display text-3xl text-center mb-8">Create your account</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-widest2 text-ink/50 mb-1">
                First name
              </label>
              <input
                {...register("firstName", { required: "Required" })}
                className="w-full border-b border-ink/20 bg-transparent py-2 focus:border-brass outline-none"
              />
              {errors.firstName && (
                <p className="text-ember text-sm mt-1">{errors.firstName.message}</p>
              )}
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-widest2 text-ink/50 mb-1">
                Last name
              </label>
              <input
                {...register("lastName", { required: "Required" })}
                className="w-full border-b border-ink/20 bg-transparent py-2 focus:border-brass outline-none"
              />
              {errors.lastName && (
                <p className="text-ember text-sm mt-1">{errors.lastName.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-widest2 text-ink/50 mb-1">
              Email
            </label>
            <input
              type="email"
              {...register("email", { required: "Email is required" })}
              className="w-full border-b border-ink/20 bg-transparent py-2 focus:border-brass outline-none"
            />
            {errors.email && <p className="text-ember text-sm mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-widest2 text-ink/50 mb-1">
              Password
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
            <p className="text-xs text-ink/40 mt-1">
              8+ characters, one uppercase letter, one number.
            </p>
          </div>

          {serverError && <p className="text-ember text-sm">{serverError}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-ink text-parchment py-3 font-mono text-sm uppercase tracking-widest2 hover:bg-teal transition-colors disabled:opacity-60"
          >
            {isSubmitting ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="text-center text-sm text-ink/60 mt-8">
          Already have an account?{" "}
          <Link to="/login" className="text-brass-dark font-medium">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
