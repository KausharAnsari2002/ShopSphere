
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./MyOrders.css";

function OrderDetails() {

    const { orderId } = useParams();
    const navigate = useNavigate();

    const [order, setOrder] = useState(null);
    const [statusHistory, setStatusHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cancelLoading, setCancelLoading] = useState(false);
    const [error, setError] = useState("");

    const token = localStorage.getItem("token");

    // Fetch Order Details
    const fetchOrderDetails = async () => {
        try {
            const response = await fetch(
                `https://shopsphere-bd-gamma.vercel.app/app/api/orders/${orderId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to fetch order");
            }

            setOrder(data.order);

        } catch (err) {
            setError(err.message);
        }
    };

    // Fetch Order Status History
    const fetchOrderStatusHistory = async () => {
        try {
            const response = await fetch(
                `https://shopsphere-bd-gamma.vercel.app/app/api/orders/${orderId}/history`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to fetch order history");
            }

            setStatusHistory(data.statusHistory || []);

        } catch (err) {
            console.log("Status history error:", err.message);
        }
    };

    // Initial Fetch
    useEffect(() => {
        const loadOrder = async () => {
            setLoading(true);

            await fetchOrderDetails();
            await fetchOrderStatusHistory();

            setLoading(false);
        };

        loadOrder();
    }, [orderId]);

    // Cancel Order
    const handleCancelOrder = async () => {

        const confirmCancel = window.confirm(
            "Are you sure you want to cancel this order?"
        );

        if (!confirmCancel) {
            return;
        }

        try {
            setCancelLoading(true);
            setError("");

            const response = await fetch(
                `https://shopsphere-bd-gamma.vercel.app/app/api/orders/cancel/${orderId}`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to cancel order");
            }

            alert(data.message || "Order cancelled successfully");

            // Refresh order and tracking information
            await fetchOrderDetails();
            await fetchOrderStatusHistory();

        } catch (err) {
            setError(err.message);
        } finally {
            setCancelLoading(false);
        }
    };

    // Format Date
    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-IN");
    };

    const formatDateTime = (date) => {
        return new Date(date).toLocaleString("en-IN");
    };

    // Status CSS Class
    const getStatusClass = (status) => {
        const statusClasses = {
            pending: "status-pending",
            confirmed: "status-processing",
            shipped: "status-shipped",
            delivered: "status-delivered",
            cancelled: "status-cancelled"
        };

        return statusClasses[status] || "";
    };

    // Product Image URL
    const getImageUrl = (image) => {

        if (!image) {
            return "";
        }

        if (image.startsWith("http")) {
            return image;
        }

        const imageName = image
            .replace(/^\/+/, "")
            .replace(/^images\//, "");

        return `/images/${imageName}`;
    };

    if (loading) {
        return <div className="my-orders-container">Loading order details...</div>;
    }

    if (error && !order) {
        return <div className="my-orders-container">{error}</div>;
    }

    if (!order) {
        return <div className="my-orders-container">Order not found.</div>;
    }

    const trackingStatuses = [
        "pending",
        "confirmed",
        "shipped",
        "delivered"
    ];

    const currentStatusIndex = trackingStatuses.indexOf(order.status);

    return (
        <div className="my-orders-container">

            <div className="my-orders-header">
                <h1>Order Details</h1>
                <p>View your order information and track your order.</p>
            </div>

            <div className="order-card">

                {/* Order Header */}
                <div className="order-header">

                    <div>
                        <h3>Order ID: {order._id}</h3>

                        <p>
                            Order Date: {formatDate(order.createdAt)}
                        </p>
                    </div>

                    <span className={`order-status ${getStatusClass(order.status)}`}>
                        {order.status}
                    </span>

                </div>

                {/* Order Tracking */}
                <div className="order-tracking">

                    <h3>Order Tracking</h3>

                    {order.status === "cancelled" ? (

                        <p className="tracking-cancelled">
                            This order has been cancelled.
                        </p>

                    ) : (

                        <div className="tracking-timeline">

                            {trackingStatuses.map((status, index) => {

                                const history = statusHistory.find(
                                    (item) => item.status === status
                                );

                                let statusClass = "upcoming";

                                if (index < currentStatusIndex) {
                                    statusClass = "completed";
                                } else if (index === currentStatusIndex) {
                                    statusClass = "current";
                                }

                                return (
                                    <div
                                        className={`tracking-step ${statusClass}`}
                                        key={status}
                                    >

                                        <div className="tracking-circle">
                                            {index < currentStatusIndex ? "✓" : index + 1}
                                        </div>

                                        <div className="tracking-info">

                                            <h4>{status}</h4>

                                            {history?.updatedAt && (
                                                <p>
                                                    {formatDateTime(history.updatedAt)}
                                                </p>
                                            )}

                                        </div>

                                    </div>
                                );
                            })}

                        </div>

                    )}

                </div>

                {/* Shipping Address */}
                <div className="order-section">

                    <h3>Shipping Address</h3>

                    {order.shippingAddress ? (

                        <div className="shipping-address-details">

                            <p>
                                <strong>Name:</strong>{" "}
                                {order.shippingAddress.fullName}
                            </p>

                            <p>
                                <strong>Phone:</strong>{" "}
                                {order.shippingAddress.phone}
                            </p>

                            <p>
                                <strong>Address:</strong>{" "}
                                {order.shippingAddress.address}
                            </p>

                            <p>
                                <strong>City:</strong>{" "}
                                {order.shippingAddress.city}
                            </p>

                            <p>
                                <strong>State:</strong>{" "}
                                {order.shippingAddress.state}
                            </p>

                            <p>
                                <strong>PIN Code:</strong>{" "}
                                {order.shippingAddress.pinCode}
                            </p>

                        </div>

                    ) : (
                        <p>Shipping address not available.</p>
                    )}

                </div>

                {/* Payment Information */}
                <div className="order-section">

                    <h3>Payment Information</h3>

                    <p>
                        <strong>Payment Method:</strong>{" "}
                        {order.paymentMethod === "COD"
                            ? "Cash on Delivery"
                            : order.paymentMethod}
                    </p>

                    <p>
                        <strong>Payment Status:</strong>{" "}
                        {order.paymentStatus}
                    </p>

                </div>

                {/* Ordered Products */}
                <div className="order-products">

                    <h3>Ordered Products</h3>

                    {order.items.map((item, index) => {

                        const product = item.product;

                        if (!product) {
                            return null;
                        }

                        const itemPrice = item.price ?? product.price;

                        return (
                            <div className="order-product" key={item._id || index}>

                                <img
                                    src={getImageUrl(product.image)}
                                    alt={product.name}
                                    onError={(e) => {
                                        e.target.style.display = "none";
                                    }}
                                />

                                <div className="order-product-info">

                                    <h4>{product.name}</h4>

                                    <p>
                                        Quantity: {item.quantity}
                                    </p>

                                    <p>
                                        Price: ₹{itemPrice}
                                    </p>

                                    <p>
                                        Subtotal: ₹{itemPrice * item.quantity}
                                    </p>

                                </div>

                            </div>
                        );
                    })}

                </div>

                {/* Order Total */}
                <div className="order-total">

                    <h3>
                        Total Amount: ₹{order.totalAmount}
                    </h3>

                </div>

                {/* Error */}
                {error && (
                    <p className="order-error">
                        {error}
                    </p>
                )}

                {/* Cancel Order */}
                {order.status === "pending" && (

                    <button
                        className="cancel-order-btn"
                        onClick={handleCancelOrder}
                        disabled={cancelLoading}
                    >
                        {cancelLoading ? "Cancelling..." : "Cancel Order"}
                    </button>

                )}

                {/* Back Button */}
                <button
                    className="back-orders-btn"
                    onClick={() => navigate("/my-orders")}
                >
                    Back to My Orders
                </button>

            </div>

        </div>
    );
}

export default OrderDetails;
