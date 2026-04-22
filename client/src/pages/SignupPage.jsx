import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

const SignupPage = () => {
  const navigate = useNavigate();
  const signup = useAuthStore((state) => state.signup);
  const isLoading = useAuthStore((state) => state.isLoading);
  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const isFormInvalid =
    !form.name.trim() || !form.username.trim() || !form.email.trim() || !form.password.trim();

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="panel w-full max-w-2xl p-8">
        <p className="text-sm uppercase tracking-[0.35em] text-orange-300">Join the platform</p>
        <h1 className="mt-4 font-heading text-5xl text-white">Create your DevLog identity</h1>
        <p className="mt-3 text-sm leading-7 text-slate-300">
          Start writing, following builders, and curating a personal reading list built around craft.
        </p>

        <form
          className="mt-8 grid gap-4 md:grid-cols-2"
          onSubmit={async (event) => {
            event.preventDefault();
            setError("");
            try {
              await signup({
                name: form.name.trim(),
                username: form.username.trim(),
                email: form.email.trim(),
                password: form.password,
              });
              navigate("/");
            } catch (requestError) {
              setError(requestError.response?.data?.message || "Unable to create the account.");
            }
          }}
        >
          <input
            data-testid="signup-name"
            className="input"
            placeholder="Full name"
            required
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
          />
          <input
            data-testid="signup-username"
            className="input"
            placeholder="Username"
            required
            value={form.username}
            onChange={(event) => setForm((current) => ({ ...current, username: event.target.value }))}
          />
          <input
            data-testid="signup-email"
            className="input md:col-span-2"
            type="email"
            placeholder="Email address"
            required
            value={form.email}
            onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
          />
          <input
            data-testid="signup-password"
            className="input md:col-span-2"
            type="password"
            placeholder="Password"
            required
            value={form.password}
            onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
          />
          {error ? <p data-testid="signup-error" className="text-sm text-rose-300 md:col-span-2">{error}</p> : null}
          <button
            data-testid="signup-submit"
            type="submit"
            className="btn-primary md:col-span-2"
            disabled={isLoading || isFormInvalid}
          >
            {isLoading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-sm text-slate-400">
          Already have an account?{" "}
          <Link to="/login" className="text-orange-200 hover:text-orange-100">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default SignupPage;
