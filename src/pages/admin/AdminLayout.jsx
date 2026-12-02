
import { Outlet, useLocation } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import "./AdminLayout.css";

function AdminLayout() {

    const location = useLocation();

    const pageTitles = {
        "/admin": "Dashboard",
        "/admin/dashboard": "Dashboard",
        "/admin/products": "Products Management",
        "/admin/orders": "Orders Management",
        "/admin/users": "Users Management",
        "/admin/categories": "Categories Management",
        "/admin/settings": "Store Settings"
    };

    const title = pageTitles[location.pathname] || "Admin Panel";

    return (
        <div className="admin-layout">

            <AdminSidebar />

            <main className="admin-main-content">

                <header className="admin-topbar">

                    <h2>{title}</h2>

                    <div className="admin-topbar-right">
                        <span>Administrator</span>
                        <div className="admin-avatar">A</div>
                    </div>

                </header>

                <div className="admin-page-content">
                    <Outlet />
                </div>

            </main>

        </div>
    );
}

export default AdminLayout;
