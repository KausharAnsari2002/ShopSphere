
import { useEffect, useState } from "react";
import "./AdminDashboard.css";

function AdminDashboard() {

    const API_URL = import.meta.env.VITE_API_URL;

    const [stats, setStats] = useState({
        totalProducts: 0,
        totalOrders: 0,
        totalUsers: 0,
        totalRevenue: 0
    });

    const [monthlySales, setMonthlySales] = useState([]);
    const [recentOrders, setRecentOrders] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const fetchDashboardData = async () => {

            try {

                const token = localStorage.getItem("token");

                if (!token) {
                    throw new Error("Please login again. Authentication token not found.");
                }

                const headers = {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json"
                };

                // Fetch all dashboard APIs together
                const [
                    productResponse,
                    orderResponse,
                    userResponse,
                    dashboardResponse
                ] = await Promise.all([

                    fetch(`${API_URL}/api/products`),

                    fetch(`${API_URL}/api/orders/all`, {
                        method: "GET",
                        headers
                    }),

                    fetch(`${API_URL}/api/users`, {
                        method: "GET",
                        headers
                    }),

                    fetch(`${API_URL}/api/admin/dashboard`, {
                        method: "GET",
                        headers
                    })

                ]);

                // Convert responses into JSON
                const [
                    productData,
                    orderData,
                    userData,
                    dashboardData
                ] = await Promise.all([

                    productResponse.json(),
                    orderResponse.json(),
                    userResponse.json(),
                    dashboardResponse.json()

                ]);

                // Check API responses
                if (!productResponse.ok) {
                    throw new Error(
                        productData.message || "Failed to fetch products"
                    );
                }

                if (!orderResponse.ok) {
                    throw new Error(
                        orderData.message || "Failed to fetch orders"
                    );
                }

                if (!userResponse.ok) {
                    throw new Error(
                        userData.message || "Failed to fetch users"
                    );
                }

                if (!dashboardResponse.ok) {
                    throw new Error(
                        dashboardData.message || "Failed to fetch dashboard analytics"
                    );
                }

                // Get orders
                const orders = orderData.orders || [];

                // Calculate revenue from delivered orders
                const deliveredOrders = orders.filter(
                    order => order.status?.toLowerCase() === "delivered"
                );

                const totalRevenue = deliveredOrders.reduce(
                    (total, order) =>
                        total + Number(order.totalAmount || 0),
                    0
                );

                // Update statistics
                setStats({
                    totalProducts: productData.count || 0,
                    totalOrders: orders.length,
                    totalUsers: userData.count || 0,
                    totalRevenue
                });

                // Get monthly sales and recent orders
                const dashboard = dashboardData.dashboard || {};

                setMonthlySales(dashboard.monthlySales || []);
                setRecentOrders(dashboard.recentOrders || []);

            } catch (err) {

                console.error("Dashboard Error:", err);
                setError(err.message || "Something went wrong");

            } finally {

                setLoading(false);

            }
        };

        fetchDashboardData();

    }, [API_URL]);

    // Loading
    if (loading) {
        return (
            <div className="admin-dashboard">
                <h2>Loading Dashboard...</h2>
            </div>
        );
    }

    // Error
    if (error) {
        return (
            <div className="admin-dashboard">
                <h2>Dashboard Error</h2>
                <p>{error}</p>
            </div>
        );
    }

    // Find maximum monthly revenue for chart scaling
    const maxRevenue = Math.max(
        ...monthlySales.map(item => Number(item.revenue || 0)),
        1
    );

    return (

        <div className="admin-dashboard">

            {/* Dashboard Heading */}

            <div className="dashboard-heading">
                <div>
                    <h1>Dashboard Overview</h1>
                    <p>
                        Welcome back! Here's what's happening with your store.
                    </p>
                </div>
            </div>

            {/* Statistics Cards */}

            <div className="dashboard-stats">

                <div className="dashboard-card products-card">
                    <div className="dashboard-card-icon">📦</div>
                    <div>
                        <p>Total Products</p>
                        <h2>{stats.totalProducts}</h2>
                    </div>
                </div>

                <div className="dashboard-card orders-card">
                    <div className="dashboard-card-icon">🛒</div>
                    <div>
                        <p>Total Orders</p>
                        <h2>{stats.totalOrders}</h2>
                    </div>
                </div>

                <div className="dashboard-card users-card">
                    <div className="dashboard-card-icon">👥</div>
                    <div>
                        <p>Total Users</p>
                        <h2>{stats.totalUsers}</h2>
                    </div>
                </div>

                <div className="dashboard-card revenue-card">
                    <div className="dashboard-card-icon">💰</div>
                    <div>
                        <p>Total Revenue</p>
                        <h2>
                            ₹{stats.totalRevenue.toLocaleString("en-IN")}
                        </h2>
                    </div>
                </div>

            </div>

            {/* Monthly Sales Chart */}

            <div className="dashboard-chart-card">

                <div className="dashboard-section-heading">
                    <div>
                        <h3>Monthly Sales</h3>
                        <p>Monthly revenue overview</p>
                    </div>
                </div>

                {monthlySales.length === 0 ? (

                    <p className="dashboard-empty">
                        No monthly sales data available.
                    </p>

                ) : (

                    <div className="monthly-chart">

                        {monthlySales.map((item, index) => {

                            const revenue = Number(item.revenue || 0);

                            const barHeight =
                                revenue > 0
                                    ? Math.max((revenue / maxRevenue) * 100, 5)
                                    : 0;

                            return (

                                <div
                                    className="chart-item"
                                    key={item.month || index}
                                >

                                    <div className="chart-bar-area">

                                        <span className="chart-value">
                                            ₹{revenue.toLocaleString("en-IN")}
                                        </span>

                                        <div
                                            className="chart-bar"
                                            style={{
                                                height: `${barHeight}%`
                                            }}
                                            title={`Revenue: ₹${revenue.toLocaleString("en-IN")}`}
                                        ></div>

                                    </div>

                                    <span className="chart-label">
                                        {item.month}
                                    </span>

                                </div>

                            );

                        })}

                    </div>

                )}

            </div>

            {/* Recent Orders Table */}

            <div className="dashboard-recent-orders">

                <div className="dashboard-section-heading">
                    <div>
                        <h3>Recent Orders</h3>
                        <p>Latest customer orders</p>
                    </div>

                    <a href="/admin/orders">View All →</a>
                </div>

                {recentOrders.length === 0 ? (

                    <p className="dashboard-empty">
                        No recent orders available.
                    </p>

                ) : (

                    <div className="recent-orders-table-wrapper">

                        <table className="recent-orders-table">

                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Customer</th>
                                    <th>Amount</th>
                                    <th>Payment</th>
                                    <th>Order Status</th>
                                    <th>Date</th>
                                </tr>
                            </thead>

                            <tbody>

                                {recentOrders.map(order => (

                                    <tr key={order._id}>

                                        <td>
                                            #{order._id?.slice(-6).toUpperCase()}
                                        </td>

                                        <td>
                                            <div className="recent-customer">
                                                <strong>
                                                    {order.user?.fullName || "Unknown"}
                                                </strong>

                                                <span>
                                                    {order.user?.email || ""}
                                                </span>
                                            </div>
                                        </td>

                                        <td>
                                            ₹{Number(
                                                order.totalAmount || 0
                                            ).toLocaleString("en-IN")}
                                        </td>

                                        <td>
                                            <span className="recent-status">
                                                {order.paymentStatus || "N/A"}
                                            </span>
                                        </td>

                                        <td>
                                            <span className={`recent-status order-${String(order.status || "pending").toLowerCase()}`}>
                                                {order.status || "Pending"}
                                            </span>
                                        </td>

                                        <td>
                                            {order.createdAt
                                                ? new Date(order.createdAt).toLocaleDateString("en-IN")
                                                : "N/A"}
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

            {/* Dashboard Information */}

            <div className="dashboard-bottom">

                <div className="dashboard-info-card">
                    <h3>Store Management</h3>
                    <p>Manage your ShopSphere store from one place.</p>

                    <ul>
                        <li>Manage products and inventory</li>
                        <li>Track customer orders</li>
                        <li>Monitor registered users</li>
                        <li>Track store revenue</li>
                    </ul>
                </div>

                <div className="dashboard-info-card">
                    <h3>Quick Actions</h3>
                    <p>Quickly access important sections.</p>

                    <a href="/admin/orders">View Orders →</a>
                    <a href="/admin/products">Manage Products →</a>
                    <a href="/admin/users">Manage Users →</a>
                </div>

            </div>

        </div>

    );
}

export default AdminDashboard;
