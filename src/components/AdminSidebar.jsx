
import { NavLink, useNavigate } from "react-router-dom";
import "./AdminSidebar.css";

function AdminSidebar() {

    const navigate = useNavigate();

    // Logout Admin
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    return (
        <aside className="admin-sidebar">

            {/* Logo */}
            <div className="admin-sidebar-logo">
                <h2>ShopSphere</h2>
                <span>ADMIN PANEL</span>
            </div>

            {/* Navigation */}
            <nav className="admin-sidebar-nav">

                <NavLink
                    to="/admin"
                    end
                    className="admin-nav-link"
                >
                    <span>📊</span>
                    Dashboard
                </NavLink>

                <NavLink
                    to="/admin/products"
                    className="admin-nav-link"
                >
                    <span>📦</span>
                    Products
                </NavLink>

                <NavLink
                    to="/admin/orders"
                    className="admin-nav-link"
                >
                    <span>🛒</span>
                    Orders
                </NavLink>

                <NavLink
                    to="/admin/users"
                    className="admin-nav-link"
                >
                    <span>👥</span>
                    Users
                </NavLink>

                <NavLink
                    to="/admin/categories"
                    className="admin-nav-link"
                >
                    <span>📁</span>
                    Categories
                </NavLink>

                {/* Reports & Analytics */}
                <NavLink
                    to="/admin/reports"
                    className="admin-nav-link"
                >
                    <span>📈</span>
                    Reports & Analytics
                </NavLink>

                <NavLink
                    to="/admin/settings"
                    className="admin-nav-link"
                >
                    <span>⚙️</span>
                    Settings
                </NavLink>

            </nav>

            {/* Bottom Navigation */}
            <div className="admin-sidebar-bottom">

                <NavLink
                    to="/"
                    className="admin-nav-link"
                >
                    <span>🏠</span>
                    Back to Store
                </NavLink>

                {/* Logout */}
                <button
                    className="admin-logout-btn"
                    onClick={handleLogout}
                >
                    <span>🚪</span>
                    Logout
                </button>

            </div>

        </aside>
    );
}

export default AdminSidebar;
