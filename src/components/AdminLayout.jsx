
import { Outlet } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import "./AdminLayout.css";

function AdminLayout() {

    return (
        <div className="admin-layout">

            <AdminSidebar />

            <main className="admin-main-content">

                <header className="admin-topbar">
                    <h2>Admin Dashboard</h2>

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
