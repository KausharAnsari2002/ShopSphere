
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./MyOrders.css";

function MyOrders() {

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [cancellingOrderId, setCancellingOrderId] = useState(null);

    const token = localStorage.getItem("token");

    const navigate = useNavigate();

    // Get User Orders
    const fetchOrders = async () => {
        try {
            setLoading(true);

                    const response = await fetch(
                `${import.meta.env.VITE_API_URL}/api/orders/my-orders`,
                {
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
            setError("");

        } catch (error) {
            console.error("Orders Error:", error);
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    // Format Order Date
    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    // Format Order Status
    const getStatusClass = (status) => {
        switch (status?.toLowerCase()) {
            case "pending":
                return "status-pending";

            case "confirmed":
                return "status-processing";

            case "shipped":
                return "status-shipped";

            case "delivered":
                return "status-delivered";

            case "cancelled":
                return "status-cancelled";

            default:
                return "";
        }
    };

    // View Order Details
    const handleViewDetails = (orderId) => {
        navigate(`/order/${orderId}`);
    };

    // Cancel Order
    const handleCancelOrder = async (orderId) => {

        const confirmCancel = window.confirm(
            "Are you sure you want to cancel this order?"
        );

        if (!confirmCancel) return;

        try {

            setCancellingOrderId(orderId);

                        const response = await fetch(
                "https://shopsphere-bd-gamma.vercel.app/api/categories",
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json"
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to cancel order"
                );
            }

            alert("Order cancelled successfully!");

            // Refresh Orders
            await fetchOrders();

        } catch (error) {

            console.error("Cancel Order Error:", error);
            alert(error.message);

        } finally {
            setCancellingOrderId(null);
        }
    };

    // Loading
    if (loading) {
        return (
            <h2 className="cart-message">
                Loading Orders...
            </h2>
        );
    }

    // Error
    if (error) {
        return (
            <div className="no-orders">
                <h2>{error}</h2>

                <button
                    className="view-order-btn"
                    onClick={fetchOrders}
                >
                    Try Again
                </button>
            </div>
        );
    }

    // No Orders
    if (orders.length === 0) {
        return (
            <div className="no-orders">
                <h2>No Orders Found</h2>
                <p>You haven't placed any orders yet.</p>
            </div>
        );
    }

    return (
        <div className="my-orders-container">

            <h1>My Orders</h1>

            <p className="orders-subtitle">
                Track and manage your purchases
            </p>

            <div className="orders-list">

                {orders.map((order) => (

                    <div className="order-card" key={order._id}>

                        {/* Order Header */}
                        <div className="order-header">

                            <div className="order-id">
                                <span>Order ID:</span>
                                <strong>{order._id}</strong>
                            </div>

                            <span
                                className={`order-status ${getStatusClass(order.status)}`}
                            >
                                {order.status?.toUpperCase()}
                            </span>

                        </div>

                        {/* Order Date */}
                        <p className="order-date">
                            Order Date: {formatDate(order.createdAt)}
                        </p>

                        {/* Products */}
                        {order.items.map((item, index) => {

                            const product = item.product;

                            if (!product) {
                                return null;
                            }

                            return (
                                <div
                                    className="order-product"
                                    key={product._id || index}
                                >

                                    <img
                                        src={`https://shopsphere-bd-gamma.vercel.app/images/${product.image}`}
                                        alt={product.name}
                                    />

                                    <div className="order-product-info">

                                        <h3>{product.name}</h3>

                                        <p>
                                            Quantity: {item.quantity}
                                        </p>

                                        <p>
                                            Price: ₹{item.price}
                                        </p>

                                        <p>
                                            Subtotal: ₹
                                            {item.price * item.quantity}
                                        </p>

                                    </div>

                                </div>
                            );
                        })}

                        {/* Order Total */}
                        <div className="order-total">

                            <h3>Total Amount</h3>

                            <h3>
                                ₹{order.totalAmount}
                            </h3>

                        </div>

                        {/* Order Actions */}
                        <div className="order-actions">

                            <button
                                className="view-order-btn"
                                onClick={() => handleViewDetails(order._id)}
                            >
                                View Details
                            </button>

                            {order.status?.toLowerCase() === "pending" && (

                                <button
                                    className="cancel-order-btn"
                                    disabled={cancellingOrderId === order._id}
                                    onClick={() => handleCancelOrder(order._id)}
                                >
                                    {cancellingOrderId === order._id
                                        ? "Cancelling..."
                                        : "Cancel Order"}
                                </button>

                            )}

                        </div>

                    </div>

                ))}

            </div>

        </div>
    );
}

export default MyOrders;
