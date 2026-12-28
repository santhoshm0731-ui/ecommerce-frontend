import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { Link, useNavigate, useLocation } from "react-router-dom";
import "../styles/Auth.css";

function LoginPage() {
    const [form, setForm] = useState({
        email: "",
        password: ""
    });
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from;
    const redirectTo =
        typeof from === "string"
            ? from
            : from
                ? `${from.pathname ?? "/"}${from.search ?? ""}${from.hash ?? ""}`
                : "/";

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");


    function handleChange(e) {
        const { name, value } = e.target;

        setForm(prev => ({
            ...prev,
            [name]: value
        }));

        setError("");
       
    }

  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setError("");
   

    try {
        await login({
            email: form.email.trim(),
            password: form.password
        });

       navigate(redirectTo, { replace: true });

    } catch (err) {
        const data = err.response?.data;

        setError(
            data?.detail ||
            (typeof data?.message === "string" && data.message) ||
            "Unable to sign in. Please check your credentials."
        );
    } finally {
        setLoading(false);
    }
}

    return (
        <main className="auth-page">

            <section className="surface auth-card">

                <h1>Welcome back</h1>

                <p className="auth-subtitle">
                    Sign in to view your orders and saved items.
                </p>

                <form onSubmit={handleSubmit}>

                    <div className="auth-field">
                        <label htmlFor="email">
                            Email address
                        </label>

                        <input
                            id="email"
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            value={form.email}
                            onChange={handleChange}
                            autoComplete="email"
                            required
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="password">
                            Password
                        </label>

                        <div className="password-field">
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Enter your password"
                                value={form.password}
                                onChange={handleChange}
                                autoComplete="current-password"
                                required
                            />

                            <button
                                type="button"
                                aria-label={
                                    showPassword
                                        ? "Hide password"
                                        : "Show password"
                                }
                                onClick={() =>
                                    setShowPassword(prev => !prev)
                                }
                            >
                                {showPassword
                                    ? <EyeOff size={19} />
                                    : <Eye size={19} />}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <p className="auth-error" role="alert">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="button button--primary auth-submit"
                        disabled={loading}
                    >
                        {loading ? "Signing in..." : "Sign in"}
                    </button>

                </form>

                <p className="auth-footer">
                    New to Vasthraa?{" "}
                    <Link to="/register">
                        Create an account
                    </Link>
                </p>

            </section>
          </main>
    );

}

export default LoginPage;