import { NavLink } from "react-router-dom";
import "./AdminSidebar.css";

function AdminSidebar() {
    return (
        <aside className="admin-sidebar">

            <div className="admin-sidebar-logo">
                <h2>ShopSphere</h2>
                <span>ADMIN PANEL</span>
            </div>

            <nav className="admin-sidebar-nav">

                <NavLink to="/admin/dashboard">
                    Dashboard
                </NavLink>

                <NavLink to="/admin/orders">
                    Orders
                </NavLink>

                <NavLink to="/admin/products">
                    Products
                </NavLink>

                <NavLink to="/admin/users">
                    Users
                </NavLink>

            </nav>

            <div className="admin-sidebar-bottom">
                <NavLink to="/">
                    Back to Store
                </NavLink>
            </div>

        </aside>
    );
}

export default AdminSidebar;