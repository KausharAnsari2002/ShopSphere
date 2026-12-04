
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Register.css";

function Register() {

    const navigate = useNavigate();

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();

        // Validate full name
        if (fullName.trim().length < 2) {
            alert("Please enter a valid full name.");
            return;
        }

        // Validate email
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email.trim())) {
            alert("Please enter a valid email address.");
            return;
        }

        // Validate password
        if (password.length < 8) {
            alert("Password must contain at least 8 characters.");
            return;
        }

        if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
            alert("Password must contain at least one letter and one number.");
            return;
        }

        // Check password match
        if (password !== confirmPassword) {
            alert("Password and Confirm Password do not match!");
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(
                "https://shopsphere-backend-tzq1.vercel.app/api/auth/register",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        fullName: fullName.trim(),
                        email: email.trim().toLowerCase(),
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Registration failed");
                return;
            }

            alert("Registration successful! Please login.");

            navigate("/login");

        } catch (error) {
            console.error("Register Error:", error);
            alert("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-container">

            <form
                className="register-form"
                onSubmit={handleRegister}
            >

                <h2>Create Account</h2>

                <p>Join ShopSphere today!</p>

                <label>Full Name</label>

                <input
                    type="text"
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    minLength={2}
                    maxLength={60}
                />

                <label>Email Address</label>

                <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <label>Password</label>

                <input
                    type="password"
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
                />

                <label>Confirm Password</label>

                <input
                    type="password"
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={8}
                />

                <button type="submit" disabled={loading}>
                    {loading ? "Registering..." : "Register"}
                </button>

                <p className="register-login">
                    Already have an account?{" "}
                    <Link to="/login">Login</Link>
                </p>

            </form>

        </div>
    );
}

export default Register;
