
import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { ShoppingCart, User, Package } from "lucide-react";
import "./Navbar.css";

function Navbar() {

    const navigate = useNavigate();
    const location = useLocation();

    const [isLoggedIn, setIsLoggedIn] = useState(
        !!localStorage.getItem("token")
    );

    // Check login status when route changes
    useEffect(() => {
        setIsLoggedIn(!!localStorage.getItem("token"));
    }, [location.pathname]);

    // Logout function
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setIsLoggedIn(false);

        alert("Logged out successfully!");

        navigate("/");
    };

    return (
        <nav className="navbar">

            <Link to="/" className="logo">
                ShopSphere
            </Link>

            <div className="nav-links">

                <Link to="/">Home</Link>

                <Link to="/products">Products</Link>

                {!isLoggedIn ? (
                    <>
                        <Link to="/login">Login</Link>
                        <Link to="/register">Register</Link>
                    </>
                ) : (
                    <>
                        <Link to="/my-orders">
                            My Orders
                        </Link>

                        <button
                            onClick={handleLogout}
                            style={{
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                                fontSize: "inherit",
                                color: "inherit"
                            }}
                        >
                            Logout
                        </button>
                    </>
                )}

            </div>

            <div className="nav-icons">

                <Link to="/cart">
                    <ShoppingCart size={22} />
                </Link>

                {isLoggedIn && (
                    <Link to="/my-orders" title="My Orders">
                        <Package size={22} />
                    </Link>
                )}

                {!isLoggedIn && (
                    <Link to="/login">
                        <User size={22} />
                    </Link>
                )}

            </div>

        </nav>
    );
}

export default Navbar;
