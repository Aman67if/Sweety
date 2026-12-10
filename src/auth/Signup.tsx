import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";

export default function Signup() {
  const [shown, setShown] = useState(false);
  const [status, setStatus] = useState("idle");
  const [errMsg, setErrMsg] = useState("");
  const passwordRef = useRef(null);

  const busy = status === "busy";
  const failed = status === "error";

  const signIn = async (event) => {
    event.preventDefault();
    setStatus("busy");
    const response = await fetch("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: event.target.name.value,
        email: event.target.email.value,
        password: event.target.password.value,
      }),
    });

    console.log(response);

    if (!response.ok) {
      const data = await response.json();
      setStatus("error");
      setErrMsg(data.message);
      passwordRef.current?.focus();
    } else {
      window.location.href = "/dashboard";
    }
  };

  return (
    <section
      aria-labelledby="login-card-title"
      className="flex min-h-screen flex-col items-center justify-center bg-[#f5f5f7] px-4 py-16 dark:bg-[#000000]"
    >
      <div className="w-full max-w-sm">
        <div className="rounded-2xl bg-[#ffffff] p-6 shadow-xs ring-1 ring-[#e0e0e0] sm:p-8 dark:bg-[#272729] dark:ring-[#333333]">
          <span className="flex size-10 items-center justify-center rounded-xl bg-[#0066cc] text-[#ffffff] dark:bg-[#2997ff] dark:text-[#ffffff]">
            <svg
              className="size-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" />
              <path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" />
              <path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" />
            </svg>
          </span>
          <h1
            id="login-card-title"
            className="mt-6 text-[28px] font-semibold tracking-tight text-[#1d1d1f] dark:text-[#ffffff]"
          >
            Sign up to Sweety
          </h1>
          <p className="mt-2 text-[14px] text-[#7a7a7a] dark:text-[#cccccc]">
            Enter your details to continue.
          </p>

          <form id="login-card-form" onSubmit={signIn} className="space-y-4">
            {failed && (
              <div
                id="login-card-error"
                role="alert"
                className="mt-2 flex gap-2.5 rounded-lg bg-rose-50 p-3 text-[14px] text-rose-700 ring-1 ring-rose-600/20 ring-inset dark:bg-rose-500/10 dark:text-rose-400 dark:ring-rose-500/20"
              >
                <svg
                  className="mt-0.5 size-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" x2="12" y1="8" y2="12" />
                  <line x1="12" x2="12.01" y1="16" y2="16" />
                </svg>
                <p>{errMsg}</p>
              </div>
            )}
            <div>
              <label
                htmlFor="Signup-card-name"
                className="mt-2 mb-1.5 block text-[14px] font-medium text-[#1d1d1f] dark:text-[#ffffff]"
              >
                Name
              </label>
              <input
                id="Signup-card-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                placeholder="Please Enter Your Name"
                className="block h-10 w-full rounded-lg bg-[#fafafc] px-3 text-[17px] text-[#1d1d1f] outline-1 -outline-offset-1 outline-[#e0e0e0] placeholder:text-[#7a7a7a] hover:outline-[#d2d2d7] focus:outline-2 focus:-outline-offset-2 focus:outline-[#0071e3] dark:bg-[#2a2a2c] dark:text-[#ffffff] dark:outline-[#333333] dark:placeholder:text-[#cccccc] dark:hover:outline-[#7a7a7a] dark:focus:outline-[#2997ff]"
              />
            </div>
            <div>
              <label
                htmlFor="Signup-card-email"
                className="mb-1.5 block text-[14px] font-medium text-[#1d1d1f] dark:text-[#ffffff]"
              >
                Email
              </label>
              <input
                id="Signup-card-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="maya@sweety.com"
                className="block h-10 w-full rounded-lg bg-[#fafafc] px-3 text-[17px] text-[#1d1d1f] outline-1 -outline-offset-1 outline-[#e0e0e0] placeholder:text-[#7a7a7a] hover:outline-[#d2d2d7] focus:outline-2 focus:-outline-offset-2 focus:outline-[#0071e3] dark:bg-[#2a2a2c] dark:text-[#ffffff] dark:outline-[#333333] dark:placeholder:text-[#cccccc] dark:hover:outline-[#7a7a7a] dark:focus:outline-[#2997ff]"
              />
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-4">
                <label
                  htmlFor="Signup-card-password"
                  className="text-[14px] font-medium text-[#1d1d1f] dark:text-[#ffffff]"
                >
                  Password
                </label>
              </div>
              <div className="relative">
                <input
                  ref={passwordRef}
                  id="Signup-card-password"
                  name="password"
                  type={shown ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  aria-invalid={failed ? "true" : undefined}
                  aria-describedby={failed ? "Signup-card-error" : undefined}
                  placeholder="Please Enter Your Password"
                  className="block h-10 w-full rounded-lg bg-[#fafafc] pr-11 pl-3 text-[17px] text-[#1d1d1f] outline-1 -outline-offset-1 outline-[#e0e0e0] hover:outline-[#d2d2d7] focus:outline-2 focus:-outline-offset-2 focus:outline-[#0071e3] aria-[invalid=true]:outline-rose-500 dark:bg-[#2a2a2c] dark:text-[#ffffff] dark:outline-[#333333] dark:hover:outline-[#7a7a7a] dark:focus:outline-[#2997ff] dark:aria-[invalid=true]:outline-rose-400"
                />
                <button
                  type="button"
                  id="Signup-card-toggle"
                  onClick={() => setShown(!shown)}
                  aria-label={shown ? "Hide password" : "Show password"}
                  aria-pressed={shown ? "true" : "false"}
                  aria-controls="Signup-card-password"
                  className="group absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center rounded-r-lg text-[#7a7a7a] transition-colors duration-150 hover:text-[#1d1d1f] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0071e3] dark:text-[#cccccc] dark:hover:text-[#ffffff] dark:focus-visible:outline-[#2997ff]"
                >
                  <svg
                    className="size-4 group-aria-pressed:hidden"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                  <svg
                    className="hidden size-4 group-aria-pressed:block"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
                    <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
                    <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
                    <path d="m2 2 20 20" />
                  </svg>
                </button>
              </div>
            </div>
            <button
              type="submit"
              id="login-card-submit"
              disabled={busy}
              aria-busy={busy ? "true" : undefined}
              className="group mt-2 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0066cc] px-4 text-[17px] font-medium text-[#ffffff] shadow-xs transition-colors duration-150 hover:bg-[#0071e3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071e3] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#0066cc] dark:text-[#ffffff] dark:hover:bg-[#2997ff] dark:focus-visible:outline-[#2997ff]"
            >
              <svg
                className="hidden size-4 animate-spin group-aria-busy:block motion-reduce:animate-none"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
              </svg>
              <span id="login-card-submit-label">
                {busy ? "Signing in…" : "Sign in"}
              </span>
            </button>
          </form>
        </div>
        <p className="mt-6 text-center text-[14px] text-[#7a7a7a] dark:text-[#cccccc]">
          Already have an account?{" "}
          <Link
            to={"/Auth/Login"}
            className="rounded-sm font-medium text-[#0066cc] underline decoration-[#0066cc]/30 underline-offset-4 transition-colors duration-150 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071e3] dark:text-[#2997ff] dark:decoration-[#2997ff]/30 dark:focus-visible:outline-[#2997ff]"
          >
            Login Here
          </Link>
        </p>
      </div>
    </section>
  );
}
