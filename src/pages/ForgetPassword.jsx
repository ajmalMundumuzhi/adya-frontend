
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, LoaderCircle, Mail } from "lucide-react";
import { requestPasswordReset } from "../services/auth.service";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    try {
      setLoading(true);

      const result = await requestPasswordReset(email);
      setMessage(
        result.message ||
          "If an account exists with this email, a password reset link has been sent."
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to process your request. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-[75vh] bg-[#F8F3E8] px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-xl border border-[#E7DED2] bg-white shadow-sm md:grid-cols-2">
        <div className="hidden flex-col justify-between bg-[#493829] p-10 text-[#F8F3E8] md:flex lg:p-14">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#C8AE7A]">
              ESTEE
            </p>

            <h1 className="mt-12 font-serif text-4xl leading-tight lg:text-5xl">
              The Art of
              <br />
              Indian Heritage
            </h1>

            <p className="mt-6 max-w-sm text-sm leading-7 text-[#E2D6C5]">
              Timeless elegance, woven into every thread. Your journey with
              ESTEE is always worth returning to.
            </p>
          </div>

          <p className="text-xs tracking-wide text-[#C8AE7A]">
            An expression of elegance
          </p>
        </div>

        <div className="flex items-center justify-center px-6 py-10 sm:px-10 lg:px-14">
          <div className="w-full max-w-md">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-xs text-[#82776E] transition hover:text-[#493829]"
            >
              <ArrowLeft size={15} />
              Back to login
            </Link>

            <div className="mt-10">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F5EFE4] text-[#A77B27]">
                <Mail size={21} strokeWidth={1.5} />
              </div>

              <p className="mt-7 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A77B27]">
                Account recovery
              </p>

              <h2 className="mt-2 font-serif text-3xl text-[#38261F]">
                Forgot your password?
              </h2>

              <p className="mt-3 text-sm leading-7 text-[#82776E]">
                Enter the email address associated with your ESTEE account.
                We'll send you a link to reset your password.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-xs font-medium text-[#493829]"
                >
                  Email address
                </label>

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your email address"
                  autoComplete="email"
                  required
                  className="w-full border border-[#E2D8CA] bg-[#FFFEFC] px-4 py-3 text-sm text-[#493829] outline-none transition placeholder:text-[#B2A69A] focus:border-[#A77B27]"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-md bg-[#FBEFED] p-3 text-sm text-[#A13A35]"
                >
                  {error}
                </p>
              )}

              {message && (
                <div
                  role="status"
                  className="flex gap-3 rounded-md border border-[#D9E7D8] bg-[#F3F8F1] p-4 text-sm leading-6 text-[#476447]"
                >
                  <CheckCircle2
                    size={19}
                    className="mt-0.5 shrink-0"
                  />
                  <p>{message}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 bg-[#493829] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#624B37] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" />
                    Sending...
                  </>
                ) : (
                  "Send reset link"
                )}
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-[#82776E]">
              Remember your password?{" "}
              <Link
                to="/login"
                className="font-semibold text-[#8C6425] hover:text-[#493829]"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
