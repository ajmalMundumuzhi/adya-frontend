
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
} from "lucide-react";
import { resetCustomerPassword } from "../services/auth.service";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!token) {
      setError("This password reset link is invalid or missing its token.");
      return;
    }

    if (password.length < 8 || password.length > 72) {
      setError("Your password must be between 8 and 72 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const result = await resetCustomerPassword(token, password);

      setSuccess(
        result.message ||
          "Your password has been reset successfully. You can now log in."
      );

      setPassword("");
      setConfirmPassword("");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to reset your password. Please try again."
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
              A new beginning, with the same timeless elegance. Secure your
              account and continue your ESTEE journey.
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
                <KeyRound size={21} strokeWidth={1.5} />
              </div>

              <p className="mt-7 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A77B27]">
                Account security
              </p>

              <h2 className="mt-2 font-serif text-3xl text-[#38261F]">
                Create a new password
              </h2>

              <p className="mt-3 text-sm leading-7 text-[#82776E]">
                Choose a new password for your ESTEE account. It must be
                between 8 and 72 characters.
              </p>
            </div>

            {!token ? (
              <div
                role="alert"
                className="mt-8 rounded-md bg-[#FBEFED] p-4 text-sm leading-6 text-[#A13A35]"
              >
                This password reset link is invalid or missing its token.
                Please request a new reset link.
                <Link
                  to="/forgot-password"
                  className="mt-3 block font-semibold underline"
                >
                  Request a new link
                </Link>
              </div>
            ) : success ? (
              <div className="mt-8">
                <div
                  role="status"
                  className="flex gap-3 rounded-md border border-[#D9E7D8] bg-[#F3F8F1] p-4 text-sm leading-6 text-[#476447]"
                >
                  <CheckCircle2
                    size={19}
                    className="mt-0.5 shrink-0"
                  />
                  <p>{success}</p>
                </div>

                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  className="mt-6 w-full bg-[#493829] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#624B37]"
                >
                  Continue to login
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-xs font-medium text-[#493829]"
                  >
                    New password
                  </label>

                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Enter your new password"
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={72}
                      required
                      className="w-full border border-[#E2D8CA] bg-[#FFFEFC] px-4 py-3 pr-12 text-sm text-[#493829] outline-none transition placeholder:text-[#B2A69A] focus:border-[#A77B27]"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute inset-y-0 right-0 flex items-center px-4 text-[#93877D] hover:text-[#493829]"
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-xs font-medium text-[#493829]"
                  >
                    Confirm new password
                  </label>

                  <div className="relative">
                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      placeholder="Confirm your new password"
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={72}
                      required
                      className="w-full border border-[#E2D8CA] bg-[#FFFEFC] px-4 py-3 pr-12 text-sm text-[#493829] outline-none transition placeholder:text-[#B2A69A] focus:border-[#A77B27]"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword((value) => !value)
                      }
                      aria-label={
                        showConfirmPassword ? "Hide password" : "Show password"
                      }
                      className="absolute inset-y-0 right-0 flex items-center px-4 text-[#93877D] hover:text-[#493829]"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-md bg-[#FBEFED] p-3 text-sm text-[#A13A35]"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 bg-[#493829] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#624B37] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <LoaderCircle size={16} className="animate-spin" />
                      Resetting password...
                    </>
                  ) : (
                    "Reset password"
                  )}
                </button>
              </form>
            )}

            <p className="mt-8 text-center text-xs leading-6 text-[#93877D]">
              Your reset link is valid for 15 minutes after it is requested.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
