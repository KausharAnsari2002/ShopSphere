
import { useEffect, useState } from "react";
import { adminFetch } from "../../utils/adminApi";
import "./AdminReports.css";

function AdminReports() {
    const currentDate = new Date();

    const [month, setMonth] = useState(currentDate.getMonth() + 1);
    const [year, setYear] = useState(currentDate.getFullYear());

    const [overview, setOverview] = useState({});
    const [sales, setSales] = useState([]);
    const [products, setProducts] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [orderStats, setOrderStats] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch all reports
    const fetchReports = async () => {
        try {
            setLoading(true);
            setError("");

            const query = `?month=${month}&year=${year}`;

            const [
                summaryRes,
                salesRes,
                productsRes,
                customersRes,
                orderStatsRes
            ] = await Promise.all([
                adminFetch(`/admin/analytics/summary${query}`),
                adminFetch(`/admin/analytics/sales${query}`),
                adminFetch(`/admin/analytics/best-selling-products${query}`),
                adminFetch(`/admin/analytics/top-customers${query}`),
                adminFetch(`/admin/analytics/order-statistics${query}`)
            ]);

            setOverview(summaryRes.overview || {});
            setSales(salesRes.sales || []);
            setProducts(productsRes.products || []);
            setCustomers(customersRes.customers || []);
            setOrderStats(orderStatsRes.orderStats || []);

        } catch (error) {
            console.error("Admin Reports Error:", error);
            setError(error.message || "Something went wrong");

            setOverview({});
            setSales([]);
            setProducts([]);
            setCustomers([]);
            setOrderStats([]);

        } finally {
            setLoading(false);
        }
    };

    // Fetch reports when month or year changes
    useEffect(() => {
        fetchReports();
    }, [month, year]);

    // Export CSV
    const exportCSV = () => {
        const query = `?month=${month}&year=${year}`;

        window.open(
            `https://shopsphere-backend-tzq1.vercel.app/api/admin/analytics/export${query}`,
            "_blank"
        );
    };

    return (
        <div className="admin-reports">

            {/* Header */}
            <div className="reports-header">
                <div>
                    <h2>Reports & Analytics</h2>
                    <p>
                        View your store performance and sales reports.
                    </p>
                </div>

                <button
                    className="export-btn"
                    onClick={exportCSV}
                >
                    Export CSV
                </button>
            </div>

            {/* Filters */}
            <div className="reports-filters">

                <div>
                    <label>Month</label>

                    <select
                        value={month}
                        onChange={(e) => setMonth(Number(e.target.value))}
                    >
                        {[
                            "January", "February", "March", "April",
                            "May", "June", "July", "August",
                            "September", "October", "November", "December"
                        ].map((name, index) => (
                            <option key={index} value={index + 1}>
                                {name}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label>Year</label>

                    <select
                        value={year}
                        onChange={(e) => setYear(Number(e.target.value))}
                    >
                        {Array.from(
                            { length: 5 },
                            (_, index) => currentDate.getFullYear() - index
                        ).map((value) => (
                            <option key={value} value={value}>
                                {value}
                            </option>
                        ))}
                    </select>
                </div>

                <button
                    className="refresh-btn"
                    onClick={fetchReports}
                    disabled={loading}
                >
                    {loading ? "Loading..." : "Refresh"}
                </button>

            </div>

            {/* Error */}
            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="reports-loading">
                    <div className="reports-spinner"></div>
                    <p>Loading reports...</p>
                </div>
            ) : (
                <>

                    {/* Overview Cards */}
                    <div className="reports-overview">

                        <div className="report-card">
                            <h3>Total Revenue</h3>
                            <p>
                                ₹{Number(
                                    overview.totalRevenue || 0
                                ).toLocaleString("en-IN")}
                            </p>
                        </div>

                        <div className="report-card">
                            <h3>Total Orders</h3>
                            <p>
                                {overview.totalOrders || 0}
                            </p>
                        </div>

                        <div className="report-card">
                            <h3>Total Customers</h3>
                            <p>
                                {overview.totalCustomers || 0}
                            </p>
                        </div>

                        <div className="report-card">
                            <h3>Average Order Value</h3>
                            <p>
                                ₹{Number(
                                    overview.averageOrderValue || 0
                                ).toLocaleString("en-IN")}
                            </p>
                        </div>

                    </div>

                    {/* Sales Report */}
                    <div className="reports-section">
                        <h3>Sales Report</h3>

                        {sales.length === 0 ? (
                            <p>No sales data available.</p>
                        ) : (
                            <div className="sales-list">
                                {sales.map((item, index) => (
                                    <div key={item.date || index}>
                                        <span>{item.date}</span>

                                        <span>
                                            ₹{Number(
                                                item.totalSales || 0
                                            ).toLocaleString("en-IN")}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Best Selling Products */}
                    <div className="reports-section">
                        <h3>Best Selling Products</h3>

                        {products.length === 0 ? (
                            <p>No best-selling products found.</p>
                        ) : (
                            <div className="table-container">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Product Name</th>
                                            <th>Quantity Sold</th>
                                            <th>Total Revenue</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {products.map((product) => (
                                            <tr key={product.productId}>
                                                <td>
                                                    {product.productName}
                                                </td>

                                                <td>
                                                    {product.totalQuantitySold}
                                                </td>

                                                <td>
                                                    ₹{Number(
                                                        product.totalRevenue || 0
                                                    ).toLocaleString("en-IN")}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    {/* Top Customers */}
                    <div className="reports-section">
                        <h3>Top Customers</h3>

                        {customers.length === 0 ? (
                            <p>No customer data available.</p>
                        ) : (
                            <div className="table-container">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Customer Name</th>
                                            <th>Total Orders</th>
                                            <th>Total Spent</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {customers.map((customer) => (
                                            <tr key={customer._id}>
                                                <td>
                                                    {customer.name}
                                                </td>

                                                <td>
                                                    {customer.totalOrders}
                                                </td>

                                                <td>
                                                    ₹{Number(
                                                        customer.totalSpent || 0
                                                    ).toLocaleString("en-IN")}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    {/* Order Statistics */}
                    <div className="reports-section">
                        <h3>Order Statistics</h3>

                        {orderStats.length === 0 ? (
                            <p>No order statistics available.</p>
                        ) : (
                            orderStats.map((item, index) => (
                                <p key={item._id || index}>
                                    {item._id}: {item.count}
                                </p>
                            ))
                        )}
                    </div>

                </>
            )}

        </div>
    );
}

export default AdminReports;
