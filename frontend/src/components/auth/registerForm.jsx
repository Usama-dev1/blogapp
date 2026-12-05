import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../../hooks/useAuth";

export default function RegisterForm() {
  const { register, state } = useAuth();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register({ username, email, password });
      navigate("/");
    } catch (err) {
      console.error("register failed:", err);
    }
  };

  useEffect(() => {
    if (state.isAuthenticated) {
      navigate("/");
    }
  }, [state.isAuthenticated, navigate]);

  return (
    <div className="w-full max-w-md mx-auto px-4 py-14">
      <form
        onSubmit={handleSubmit}
        className="w-full bg-primary border border-border rounded-2xl shadow-sm p-6 sm:p-8 flex flex-col gap-5"
      >
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight text-body-text">
            Create an account
          </h2>
          <p className="text-sm text-muted-text mt-1">
            Start writing and sharing your stories
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="username"
            className="text-sm font-medium text-body-text"
          >
            Username
          </label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="johndoe"
            required
            className="w-full bg-secondary/40 border border-border rounded-lg px-3.5 py-2.5 text-sm text-body-text focus:bg-primary focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand transition-all"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="text-sm font-medium text-body-text">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            className="w-full bg-secondary/40 border border-border rounded-lg px-3.5 py-2.5 text-sm text-body-text focus:bg-primary focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand transition-all"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="password"
            className="text-sm font-medium text-body-text"
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            className="w-full bg-secondary/40 border border-border rounded-lg px-3.5 py-2.5 text-sm text-body-text focus:bg-primary focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand transition-all"
          />
        </div>

        {state.error && (
          <p className="text-sm text-state-error bg-state-error/10 border border-state-error/20 rounded-lg px-3 py-2">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={state.isLoading}
          className="btn-primary btn-md w-full mt-1"
        >
          {state.isLoading ? "Registering..." : "Create Account"}
        </button>

        <p className="text-center text-sm text-muted-text">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-link hover:text-link-hover font-medium"
          >
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}
