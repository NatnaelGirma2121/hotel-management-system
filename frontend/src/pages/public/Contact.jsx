import { useForm } from "react-hook-form";
import { useState } from "react";

export default function Contact() {
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async () => {
    // Wire to a real contact/support endpoint when one exists; for now
    // this just confirms receipt in the UI.
    await new Promise((r) => setTimeout(r, 400));
    setSent(true);
  };

  return (
    <div className="mx-auto max-w-2xl px-6 lg:px-10 py-24">
      <p className="font-mono text-xs uppercase tracking-widest2 text-brass-dark mb-2">
        We reply within a day
      </p>
      <h1 className="font-display text-4xl mb-10">Get in touch</h1>

      {sent ? (
        <p className="text-ink/60">
          Thanks — your message is in. Someone from the front desk team will reply shortly.
        </p>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-widest2 text-ink/50 mb-1">
              Name
            </label>
            <input
              {...register("name", { required: "Required" })}
              className="w-full border-b border-ink/20 bg-transparent py-2 focus:border-brass outline-none"
            />
            {errors.name && <p className="text-ember text-sm mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-widest2 text-ink/50 mb-1">
              Email
            </label>
            <input
              type="email"
              {...register("email", { required: "Required" })}
              className="w-full border-b border-ink/20 bg-transparent py-2 focus:border-brass outline-none"
            />
            {errors.email && <p className="text-ember text-sm mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-widest2 text-ink/50 mb-1">
              Message
            </label>
            <textarea
              rows={5}
              {...register("message", { required: "Required" })}
              className="w-full border-b border-ink/20 bg-transparent py-2 focus:border-brass outline-none resize-none"
            />
            {errors.message && (
              <p className="text-ember text-sm mt-1">{errors.message.message}</p>
            )}
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-ink text-parchment py-3 px-6 font-mono text-sm uppercase tracking-widest2 hover:bg-teal transition-colors disabled:opacity-60"
          >
            {isSubmitting ? "Sending…" : "Send message"}
          </button>
        </form>
      )}
    </div>
  );
}
