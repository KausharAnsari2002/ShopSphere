
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminOrders.css";

function AdminOrders() {

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    // Fetch Orders
    const fetchOrders = async () => {

        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

                        const response = await fetch(
                `${import.meta.env.VITE_API_URL}/api/orders/all`,
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to fetch orders"
                );
            }

            setOrders(data.orders || []);

        } catch (error) {

            setError(error.message);

        } finally {

            setLoading(false);

        }
    };

    // Initial API Call
    useEffect(() => {
        fetchOrders();
    }, []);

    return (
        <div className="admin-orders-container">

            {/* Header */}

            <div className="admin-orders-header">

                <div>
                    <h2>Order Management</h2>
                    <p>Manage and track all customer orders</p>
                </div>

                <button
                    onClick={fetchOrders}
                    disabled={loading}
                >
                    {loading ? "Refreshing..." : "Refresh Orders"}
                </button>

            </div>


            {/* Error */}

            {error && (
                <div className="admin-orders-error">
                    {error}
                </div>
            )}


            {/* Summary */}

            <div className="admin-orders-summary">
                <h3>Total Orders: {orders.length}</h3>
            </div>


            {/* Loading */}

            {loading ? (

                <h2 className="admin-orders-loading">
                    Loading orders...
                </h2>

            ) : orders.length === 0 ? (

                <div className="admin-no-orders">
                    <h3>No Orders Found</h3>
                </div>

            ) : (

                /* Orders Table */

                <div className="admin-orders-table-wrapper">

                    <table className="admin-orders-table">

                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Customer</th>
                                <th>Products</th>
                                <th>Amount</th>
                                <th>Payment</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>

                            {orders.map((order) => (

                                <tr key={order._id}>

                                    <td>
                                        <span className="admin-order-id">
                                            #{order._id.slice(-8)}
                                        </span>
                                    </td>

                                    <td>
                                        <div className="admin-customer">

                                            <strong>
                                                {order.user?.fullName || "Unknown"}
                                            </strong>

                                            <small>
                                                {order.user?.email || "N/A"}
                                            </small>

                                        </div>
                                    </td>

                                    <td>
                                        <div className="admin-order-products">

                                            {order.items?.map((item, index) => (

                                                <div key={index}>
                                                    {item.product?.name || "Product unavailable"}
                                                    {" × "}
                                                    {item.quantity}
                                                </div>

                                            ))}

                                        </div>
                                    </td>

                                    <td className="admin-order-amount">
                                        ₹{order.totalAmount}
                                    </td>

                                    <td>
                                        <span className={`admin-payment-status ${
                                            order.paymentStatus?.toLowerCase()
                                        }`}>
                                            {order.paymentStatus}
                                        </span>
                                    </td>

                                    <td>
                                        <span className={`admin-order-status ${
                                            order.status
                                        }`}>
                                            {order.status}
                                        </span>
                                    </td>

                                    <td>

                                        <button
                                            className="admin-view-btn"
                                            onClick={() =>
                                                navigate(`/admin/orders/${order._id}`)
                                            }
                                        >
                                            View Details
                                        </button>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            )}

        </div>
    );
}

export default AdminOrders;
