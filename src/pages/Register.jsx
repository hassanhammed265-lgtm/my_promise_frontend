import { useState, useContext } from "react";
import {
  FaArrowRight,
  FaEnvelope,
  FaEye,
  FaEyeSlash,
  FaHandshake,
  FaLock,
} from "react-icons/fa6";
import { Link, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { storeContext } from "../context/storeContext";
import { toast } from "react-toastify";
import Spinner from "../layout/Spinner";

function Register() {
  const { email, setEmail, password, setPassword, isLoading, setIsLoading, apiUrl, setToken } = useContext(storeContext);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  function toggle() {
    setShowPassword((prev) => !prev);
  }

  async function registerUser() {
    setIsLoading(true);
    try {
      const response = await fetch(`${apiUrl}/users/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });
      const data = await response.json();

      if (response.ok) {
        toast.success(data.message);

        // Clear form fields
        clearForm();

        //Navigate to login page
        navigate("/login");
      } else {
        // Joi validation errors come back as an array, other errors as { message }
        const message = Array.isArray(data)
          ? data.map((err) => err.message).join(", ")
          : data.message;
        toast.error(message || "Something went wrong");
      }
    } catch (error) {
      console.log(error);
      toast.error("Unable to reach the server. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  // Function to clear form fields
  function clearForm() {
    setEmail("");
    setPassword("");
  }

  function submitHandler(e) {
    e.preventDefault();

    if (!email || !password) {
      toast.error("Please enter your email and password");
      return;
    }

    registerUser();
  }

  return (
    <>
      {isLoading && <Spinner text="Creating your account..." />}

      <main className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-linear-to-br from-ink-900 via-ink-800 to-brand-900 px-4 py-12 sm:px-6">
        <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-brand-500/20 blur-3xl sm:h-96 sm:w-96" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-accent-600/15 blur-3xl sm:h-96 sm:w-96" />
        <div className="relative mx-auto w-full max-w-lg">
          <div className="rounded-3xl bg-white p-6 shadow-2xl shadow-black/25 ring-1 ring-white/20 sm:p-8">
            <div className="text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-brand-400 to-brand-700 shadow-lg shadow-brand-900/25 ring-4 ring-brand-50 sm:h-16 sm:w-16">
                <FaHandshake className="h-6 w-6 text-white sm:h-7 sm:w-7" aria-hidden="true" />
              </span>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-brand-600">
                PromiseApp
              </p>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
                Create your account
              </h1>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-gray-500 sm:text-base">
                Start keeping track of the promises you make.
              </p>
            </div>

          <form onSubmit={submitHandler} className="mb-0 mt-7 space-y-5">
            <section className="rounded-2xl border border-brand-100 bg-linear-to-br from-brand-50 via-white to-accent-50 p-4 shadow-inner shadow-brand-100/50 sm:p-5">
              <div className="mb-4 text-center">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-700 ring-1 ring-brand-100">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]" />
                  Quick &amp; secure
                </span>
                <p className="mt-2 text-sm font-semibold text-gray-700">
                  Start keeping your promises
                </p>
              </div>
              <div className="mx-auto w-fit max-w-full overflow-hidden rounded-full shadow-md shadow-brand-900/10 transition-shadow hover:shadow-lg hover:shadow-brand-900/15">
                <GoogleLogin
                  theme="filled_blue"
                  size="large"
                  shape="pill"
                  text="continue_with"
                  logo_alignment="center"
                  width={Math.min(360, Math.max(220, window.innerWidth - 112))}
                  onSuccess={async (credentialResponse) => {
                    try {
                      setIsLoading(true);
                      const response = await fetch(`${apiUrl}/auth/google`, {
                        method: "POST",
                        headers: {
                          "Content-Type": "application/json",
                        },
                        body: JSON.stringify({
                          googleToken: credentialResponse.credential,
                        }),
                      });
                      const data = await response.json();

                      if (!response.ok) {
                        toast.error(data.message || "Google signup failed");
                        return;
                      }

                      localStorage.setItem("token", data.access_token);
                      setToken(data.access_token);
                      clearForm();
                      toast.success(data.message || "Google signup successful");
                      navigate("/");
                    } catch (error) {
                      console.error("Error:", error);
                      toast.error("Unable to reach the server. Please try again.");
                    } finally {
                      setIsLoading(false);
                    }
                  }}
                  onError={() => {
                    toast.error("Google signup failed. Please try again.");
                  }}
                />
              </div>
            </section>
            <div className="relative py-1">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-gray-200" />
              </div>
              <p className="relative mx-auto w-fit bg-white px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-gray-400">
                Or use email
              </p>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email
              </label>

              <div className="relative mt-1">
                <FaEnvelope
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  aria-hidden="true"
                />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  className="w-full rounded-xl border border-gray-200 bg-paper/50 py-3 pl-10 pr-3 text-gray-900 placeholder-gray-400 transition-shadow focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                  placeholder="Enter email"
                  onChange={(e) => setEmail(e.target.value)}
                  value={email}
                  required
                />

              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>

              <div className="relative mt-1">
                <FaLock
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  aria-hidden="true"
                />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-gray-200 bg-paper/50 py-3 pl-10 pr-12 text-gray-900 placeholder-gray-400 transition-shadow focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                  placeholder="Enter password"
                  onChange={(e) => setPassword(e.target.value)}
                  value={password}
                  required
                />

                <button
                  type="button"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-gray-400 transition-colors hover:bg-brand-50 hover:text-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                  onClick={toggle}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>

              <p className="mt-2 rounded-lg bg-paper px-3 py-2 text-xs leading-relaxed text-gray-500">
                10 to 30 characters, using at least 2 of: lowercase, uppercase,
                number, symbol.
              </p>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-brand-600 to-brand-500 px-5 py-3 font-bold text-white shadow-lg shadow-brand-900/20 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-900/25 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Create account
              {!isLoading && <FaArrowRight className="transition-transform group-hover:translate-x-1" aria-hidden="true" />}
            </button>

            <p className="text-center text-sm text-gray-600">
              Have an account?{" "}
              <Link className="font-bold text-brand-700 underline decoration-brand-300 underline-offset-4 transition-colors hover:text-brand-500" to="/login">
                Login
              </Link>
            </p>
          </form>
          </div>
        </div>
      </main>
    </>
  );
}
export default Register;
