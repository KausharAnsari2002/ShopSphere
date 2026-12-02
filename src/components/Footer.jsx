
import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
    return (
        <footer className="footer">

            <div className="footer-container">

                {/* Company Information */}
                <div className="footer-section">
                    <h2>ShopSphere</h2>

                    <p>
                        Your one-stop destination for quality
                        products and amazing shopping experiences.
                    </p>
                </div>

                {/* Quick Links */}
                <div className="footer-section">
                    <h3>Quick Links</h3>

                    <Link to="/">Home</Link>
                    <Link to="/products">Products</Link>
                    <Link to="/cart">Cart</Link>
                </div>

                {/* Account Links */}
                <div className="footer-section">
                    <h3>My Account</h3>

                    <Link to="/login">Login</Link>
                    <Link to="/register">Register</Link>
                    <Link to="/orders">My Orders</Link>
                </div>

            </div>

            {/* Copyright */}
            <div className="footer-bottom">
                <p>
                    © 2026 ShopSphere. All Rights Reserved.
                </p>
            </div>

        </footer>
    );
}

export default Footer;
