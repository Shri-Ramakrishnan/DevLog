import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

const LoginPage = () => {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const isFormInvalid = !form.email.trim() || !form.password.trim();

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="panel w-full max-w-xl p-8">
        <p className="text-sm uppercase tracking-[0.35em] text-orange-300">Welcome back</p>
        <h1 className="mt-4 font-heading text-5xl text-white">Sign in to DevLog</h1>
        <p className="mt-3 text-sm leading-7 text-slate-300">
          Pick up your drafts, bookmarks, and reading history right where you left them.
        </p>

        <form
          className="mt-8 space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();
            setError("");
            try {
              await login({
                email: form.email.trim(),
                password: form.password,
              });
              navigate("/");
            } catch (requestError) {
              setError(requestError.response?.data?.message || "Unable to sign in.");
            }
          }}
        >
          <input
            data-testid="login-email"
            className="input"
            type="email"
            placeholder="Email address"
            required
            value={form.email}
            onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
          />
          <input
            data-testid="login-password"
            className="input"
            type="password"
            placeholder="Password"
            required
            value={form.password}
            onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
          />
          {error ? <p data-testid="login-error" className="text-sm text-rose-300">{error}</p> : null}
          <button
            data-testid="login-submit"
            type="submit"
            className="btn-primary w-full"
            disabled={isLoading || isFormInvalid}
          >
            {isLoading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-sm text-slate-400">
          New here?{" "}
          <Link to="/signup" className="text-orange-200 hover:text-orange-100">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
