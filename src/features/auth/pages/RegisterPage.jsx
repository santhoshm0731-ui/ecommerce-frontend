import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { registerUser } from "../api/authApi";
import "../styles/Auth.css";

function RegisterPage() {
    const [form, setForm] = useState({
        first_name: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    function handleChange(e) {
        const { name, value } = e.target;

        setForm(prev => ({
            ...prev,
            [name]: value
        }));

        setError("");
    }

    function validateForm() {
        if (!form.first_name.trim()) {
            return "First name is required.";
        }
        if (!/^[0-9]{10}$/.test(form.phone)) {
            return "Phone number must contain exactly 10 digits.";
        }
        if (!/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(form.email.trim())) {
            return "Please enter a valid email address.";
        }

        if (form.password.length < 8) {
            return "Password must contain at least 8 characters.";
        }

        if (!/\d/.test(form.password)) {
            return "Password must contain at least one digit.";
        }

        if (!/[^\p{L}\p{N}\s]/u.test(form.password)) {
            return "Password must contain a special character.";
        }

        if (form.password !== form.confirmPassword) {
            return "Passwords do not match.";
        }

        return null;
    }

   async function handleSubmit(e) {
    e.preventDefault();

    setError("");

    const validationError = validateForm();

    if (validationError) {
        setError(validationError);
        return;
    }

    setLoading(true);

    try {
        await registerUser({
            first_name: form.first_name.trim(),
            email: form.email.trim(),
            phone: form.phone,
            password: form.password
        });

        navigate("/login", { replace: true });

    } catch (err) {
        const data = err.response?.data;

        if (data && typeof data === "object") {
            const message = Object.values(data)
                .flat()
                .find(value => typeof value === "string");

            setError(message || "Registration failed.");
        } else {
            setError("Unable to register. Please try again.");
        }

    } finally {
        setLoading(false);
    }
}

    return (
        <main className="auth-page">
            <section className="auth-card">

                <span className="auth-eyebrow">
                    THE VASTHRAA EDIT
                </span>

                <h1>Create an Account</h1>

                <p className="auth-subtitle">
                    Begin your personal style journey.
                </p>

                <form onSubmit={handleSubmit}>

                    <div className="auth-field">
                        <label htmlFor="first_name">First Name</label>
                        <input
                            id="first_name"
                            type="text"
                            name="first_name"
                            placeholder="Enter your first name"
                            value={form.first_name}
                            onChange={handleChange}
                            autoComplete="given-name"
                            required
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="email">Email Address</label>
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
                        <label htmlFor="phone">Phone Number</label>
                        <input
                            id="phone"
                            type="tel"
                            name="phone"
                            placeholder="Enter your phone number"
                            value={form.phone}
                            onChange={handleChange}
                            autoComplete="tel"
                            required
                            maxLength={10}
                            inputMode="numeric"
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="password">Password</label>

                        <div className="password-field">
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Create a password"
                                value={form.password}
                                onChange={handleChange}
                                autoComplete="new-password"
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

                        <small className="password-hint">
                            Minimum 8 characters, including a number
                            and a special character.
                        </small>
                    </div>

                    <div className="auth-field">
                        <label htmlFor="confirmPassword">
                            Confirm Password
                        </label>

                        <input
                            id="confirmPassword"
                            type={showPassword ? "text" : "password"}
                            name="confirmPassword"
                            placeholder="Confirm your password"
                            value={form.confirmPassword}
                            onChange={handleChange}
                            autoComplete="new-password"
                            required
                        />
                    </div>

                    {error && (
                        <p className="auth-error" role="alert">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Creating account..."
                            : "CREATE ACCOUNT"}
                    </button>

                </form>

                <p className="auth-footer">
                    Already have an account?{" "}
                    <Link to="/login">Sign In</Link>
                </p>

            </section>
        </main>
    );
}

export default RegisterPage;