
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";

function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);

            const response = await fetch(
                "https://shopsphere-bd-gamma.vercel.app/api/auth/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        email: email,
                        password: password,
                    }),
                }
            );

            const data = await response.json();

            // Check API response
            console.log("STATUS:", response.status);
            console.log("RESPONSE:", data);

            if (!response.ok) {
                alert(data.message || "Login failed");
                return;
            }

            // Store JWT token
            localStorage.setItem("token", data.token);

            // Store user details
            if (data.user) {
                localStorage.setItem(
                    "user",
                    JSON.stringify(data.user)
                );
            }

            console.log("Logged in User:", data.user);
            console.log("User Role:", data.user?.role);

            alert("Login successful!");

            // Role Based Navigation
            if (data.user?.role?.toLowerCase() === "admin") {
                navigate("/admin/orders");
            } else {
                navigate("/");
            }

        } catch (error) {
            console.error("Login Error:", error);
            alert("Something went wrong. Please try again.");

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">

            <form className="login-form" onSubmit={handleLogin}>

                <h2>Welcome Back!</h2>

                <p>Login to your ShopSphere account</p>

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
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? "Logging in..." : "Login"}
                </button>

            </form>

        </div>
    );
}

export default Login;
