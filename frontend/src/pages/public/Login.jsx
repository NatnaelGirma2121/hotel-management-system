import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useAuth } from "../../context/AuthContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (values) => {
    setServerError(null);
    try {
      await login(values);
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (err) {
      setServerError(err.response?.data?.message || "Something went wrong. Try again.");
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md">
        <p className="font-mono text-xs uppercase tracking-widest2 text-brass-dark mb-2 text-center">
          Welcome back
        </p>
        <h1 className="font-display text-3xl text-center mb-8">Log in to your account</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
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

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-widest2 text-ink/50 mb-1">
              Password
            </label>
            <input
              type="password"
              {...register("password", { required: "Password is required" })}
              className="w-full border-b border-ink/20 bg-transparent py-2 focus:border-brass outline-none"
            />
            {errors.password && (
              <p className="text-ember text-sm mt-1">{errors.password.message}</p>
            )}
          </div>

          {serverError && <p className="text-ember text-sm">{serverError}</p>}

          <div className="flex justify-end">
            <Link to="/forgot-password" className="text-sm text-teal hover:text-brass-dark">
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-ink text-parchment py-3 font-mono text-sm uppercase tracking-widest2 hover:bg-teal transition-colors disabled:opacity-60"
          >
            {isSubmitting ? "Signing in…" : "Log in"}
          </button>
        </form>

        <p className="text-center text-sm text-ink/60 mt-8">
          New here?{" "}
          <Link to="/register" className="text-brass-dark font-medium">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
