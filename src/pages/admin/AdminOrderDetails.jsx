
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./AdminOrderDetails.css";

function AdminOrderDetails() {

    const { orderId } = useParams();
    const navigate = useNavigate();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [newStatus, setNewStatus] = useState("");
    const [cashCollected, setCashCollected] = useState(false);
    const [updating, setUpdating] = useState(false);
    const [message, setMessage] = useState("");

    // Allowed Status Transitions
    const allowedTransitions = {
        pending: ["confirmed", "cancelled"],
        confirmed: ["shipped", "cancelled"],
        shipped: ["delivered"],
        delivered: [],
        cancelled: []
    };

    // Fetch Order Details
    const fetchOrderDetails = async () => {

        try {

            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            if (!token) {
                throw new Error("Admin token not found. Please login.");
            }

            if (!orderId) {
                throw new Error("Order ID is missing.");
            }

            const response = await fetch(
                `https://shopsphere-bd-gamma.vercel.app/app/api/orders/admin/${orderId}`,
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
                    data.message || "Failed to fetch order details"
                );
            }

            setOrder(data.order);

            const availableStatuses =
                allowedTransitions[data.order.status] || [];

            setNewStatus(availableStatuses[0] || "");

        } catch (error) {

            setError(error.message);

        } finally {

            setLoading(false);

        }
    };

    useEffect(() => {
        fetchOrderDetails();
    }, [orderId]);


    // Update Order Status
    const handleUpdateStatus = async () => {

        try {

            setUpdating(true);
            setMessage("");
            setError("");

            const token = localStorage.getItem("token");

            const body = {
                status: newStatus
            };

            if (
                newStatus === "delivered" &&
                order.paymentMethod === "COD"
            ) {
                body.cashCollected = cashCollected;
            }

            const response = await fetch(
                `https://shopsphere-bd-gamma.vercel.app/app/api/orders/update-status/${orderId}`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(body)
                }
            );

            

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to update order status"
                );
            }

            setOrder(data.order);

            const availableStatuses =
                allowedTransitions[data.order.status] || [];

            setNewStatus(availableStatuses[0] || "");

            setCashCollected(false);

            setMessage("Order status updated successfully!");

        } catch (error) {

            setError(error.message);

        } finally {

            setUpdating(false);

        }
    };


    if (loading) {
        return (
            <div className="admin-order-loading">
                <h2>Loading Order Details...</h2>
            </div>
        );
    }

    if (error && !order) {
        return (
            <div className="admin-order-error">
                <h2>Something went wrong!</h2>
                <p>{error}</p>

                <button
                    onClick={() => navigate("/admin/orders")}
                    className="admin-back-btn"
                >
                    Back to Orders
                </button>
            </div>
        );
    }

    if (!order) {
        return (
            <div className="admin-order-error">
                <h2>Order Not Found</h2>

                <button
                    onClick={() => navigate("/admin/orders")}
                    className="admin-back-btn"
                >
                    Back to Orders
                </button>
            </div>
        );
    }

    const availableStatuses =
        allowedTransitions[order.status] || [];


    return (

        <div className="admin-order-details">

            {/* Header */}

            <div className="admin-order-header">

                <div>
                    <h2>Order Details</h2>
                    <p>Manage and review customer order information</p>
                </div>

                <button
                    className="admin-back-btn"
                    onClick={() => navigate("/admin/orders")}
                >
                    ← Back to Orders
                </button>

            </div>


            {/* Messages */}

            {message && (
                <div className="admin-success-message">
                    {message}
                </div>
            )}

            {error && (
                <div className="admin-error-message">
                    {error}
                </div>
            )}


            {/* Order Information */}

            <div className="admin-order-card">

                <h3>Order Information</h3>

                <div className="admin-info-grid">

                    <div>
                        <span>Order ID</span>
                        <p>{order._id}</p>
                    </div>

                    <div>
                        <span>Order Date</span>
                        <p>
                            {new Date(order.createdAt).toLocaleString()}
                        </p>
                    </div>

                    <div>
                        <span>Order Status</span>
                        <p>
                            <span className="admin-status">
                                {order.status}
                            </span>
                        </p>
                    </div>

                </div>

            </div>


            {/* Customer Information */}

            <div className="admin-order-card">

                <h3>Customer Information</h3>

                <div className="admin-info-grid">

                    <div>
                        <span>Customer Name</span>
                        <p>{order.user?.fullName || "N/A"}</p>
                    </div>

                    <div>
                        <span>Email Address</span>
                        <p>{order.user?.email || "N/A"}</p>
                    </div>

                </div>

            </div>


            {/* Ordered Products */}

            <div className="admin-order-card">

                <h3>Ordered Products</h3>

                {order.items && order.items.length > 0 ? (

                    order.items.map((item, index) => (

                        <div
                            className="admin-product"
                            key={item._id || index}
                        >

                            <div>
                                <span>Product</span>
                                <p>
                                    {item.product?.name || "Product unavailable"}
                                </p>
                            </div>

                            <div>
                                <span>Quantity</span>
                                <p>{item.quantity}</p>
                            </div>

                            <div>
                                <span>Price</span>
                                <p>₹{item.price}</p>
                            </div>

                            <div>
                                <span>Subtotal</span>
                                <p>
                                    ₹{item.price * item.quantity}
                                </p>
                            </div>

                        </div>

                    ))

                ) : (

                    <p>No products found.</p>

                )}

                <div className="admin-total">
                    Total Amount: ₹{order.totalAmount}
                </div>

            </div>


            {/* Payment Information */}

            <div className="admin-order-card">

                <h3>Payment Information</h3>

                <div className="admin-info-grid">

                    <div>
                        <span>Payment Method</span>
                        <p>{order.paymentMethod}</p>
                    </div>

                    <div>
                        <span>Payment Status</span>
                        <p>{order.paymentStatus}</p>
                    </div>

                </div>

            </div>


            {/* Delivery Address */}

            <div className="admin-order-card">

                <h3>Delivery Address</h3>

                <div className="admin-info-grid">

                    <div>
                        <span>Full Name</span>
                        <p>
                            {order.shippingAddress?.fullName || "N/A"}
                        </p>
                    </div>

                    <div>
                        <span>Phone Number</span>
                        <p>
                            {order.shippingAddress?.phone || "N/A"}
                        </p>
                    </div>

                    <div>
                        <span>Address</span>
                        <p>
                            {order.shippingAddress?.address || "N/A"}
                        </p>
                    </div>

                    <div>
                        <span>City</span>
                        <p>
                            {order.shippingAddress?.city || "N/A"}
                        </p>
                    </div>

                    <div>
                        <span>State</span>
                        <p>
                            {order.shippingAddress?.state || "N/A"}
                        </p>
                    </div>

                    <div>
                        <span>PIN Code</span>
                        <p>
                            {order.shippingAddress?.pinCode || "N/A"}
                        </p>
                    </div>

                </div>

            </div>


            {/* Update Order Status */}

            <div className="admin-order-card">

                <h3>Update Order Status</h3>

                {availableStatuses.length > 0 ? (

                    <>

                        <div className="admin-info-grid">

                            <div>
                                <span>Select New Status</span>

                                <select
                                    value={newStatus}
                                    onChange={(e) => {
                                        setNewStatus(e.target.value);
                                        setCashCollected(false);
                                    }}
                                >

                                    {availableStatuses.map((status) => (

                                        <option
                                            key={status}
                                            value={status}
                                        >
                                            {status.toUpperCase()}
                                        </option>

                                    ))}

                                </select>

                            </div>

                        </div>


                        {/* COD Cash Confirmation */}

                        {newStatus === "delivered" &&
                            order.paymentMethod === "COD" && (

                            <div className="admin-cash-confirmation">

                                <label>

                                    <input
                                        type="checkbox"
                                        checked={cashCollected}
                                        onChange={(e) =>
                                            setCashCollected(e.target.checked)
                                        }
                                    />

                                    Confirm that cash has been collected

                                </label>

                            </div>

                        )}


                        <button
                            className="admin-update-btn"
                            onClick={handleUpdateStatus}
                            disabled={
                                updating ||
                                !newStatus ||
                                (
                                    newStatus === "delivered" &&
                                    order.paymentMethod === "COD" &&
                                    !cashCollected
                                )
                            }
                        >

                            {updating
                                ? "Updating..."
                                : "Update Status"}

                        </button>

                    </>

                ) : (

                    <p>
                        This order cannot be updated because it is already
                        {` ${order.status}`}.
                    </p>

                )}

            </div>


            {/* Order Status History */}

            <div className="admin-order-card">

                <h3>Order Status History</h3>

                {order.statusHistory &&
                order.statusHistory.length > 0 ? (

                    order.statusHistory.map((history, index) => (

                        <div
                            className="admin-history-item"
                            key={history._id || index}
                        >

                            <div>
                                <span className="admin-status">
                                    {history.status}
                                </span>
                            </div>

                            <p>
                                {history.updatedAt
                                    ? new Date(
                                        history.updatedAt
                                    ).toLocaleString()
                                    : "Date unavailable"}
                            </p>

                        </div>

                    ))

                ) : (

                    <p>No status history available.</p>

                )}

            </div>

        </div>

    );

}

export default AdminOrderDetails;
