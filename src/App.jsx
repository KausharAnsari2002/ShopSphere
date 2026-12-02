
import {
    BrowserRouter,
    Routes,
    Route,
    useLocation
} from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./components/AdminLayout";

import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Cart from "./pages/Cart";
import MyOrders from "./pages/MyOrders";
import OrderDetails from "./pages/OrderDetails";
import Checkout from "./pages/Checkout";

// Admin Pages
import AdminOrders from "./pages/admin/AdminOrders";
import AdminOrderDetails from "./pages/admin/AdminOrderDetails";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminReports from "./pages/admin/AdminReports";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminSettings from "./pages/admin/AdminSettings";
import UserManagement from "./pages/admin/UserManagement";

function AppContent() {

    const location = useLocation();

    const isAdminRoute = location.pathname.startsWith("/admin");

    return (
        <>
            {!isAdminRoute && <Navbar />}

            <main>

                <Routes>

                    {/* Public Routes */}

                    <Route path="/" element={<Home />} />

                    <Route path="/products" element={<Products />} />

                    <Route
                        path="/products/:id"
                        element={<ProductDetails />}
                    />

                    <Route path="/login" element={<Login />} />

                    <Route path="/register" element={<Register />} />


                    {/* Protected Routes */}

                    <Route element={<ProtectedRoute />}>

                        {/* Customer Routes */}

                        <Route path="/cart" element={<Cart />} />

                        <Route path="/my-orders" element={<MyOrders />} />

                        <Route path="/orders" element={<MyOrders />} />

                        <Route
                            path="/order/:orderId"
                            element={<OrderDetails />}
                        />

                        <Route path="/checkout" element={<Checkout />} />


                        {/* Admin Routes */}

                        <Route path="/admin" element={<AdminLayout />}>

                            <Route
                                index
                                element={<AdminDashboard />}
                            />

                            <Route
                                path="dashboard"
                                element={<AdminDashboard />}
                            />

                            <Route
                                path="products"
                                element={<AdminProducts />}
                            />

                            <Route
                                path="orders"
                                element={<AdminOrders />}
                            />

                            <Route
                                path="orders/:orderId"
                                element={<AdminOrderDetails />}
                            />

                            <Route
                                path="users"
                                element={<AdminUsers />}
                            />

                            <Route
                                path="categories"
                                element={<AdminCategories />}
                            />

                            <Route
                                path="settings"
                                element={<AdminSettings />}
                            />

                            <Route
                                path="user-management"
                                element={<UserManagement />}
                            />

                            {/* Reports & Analytics */}
                            <Route
                                path="reports"
                                element={<AdminReports />}
                            />

                        </Route>

                    </Route>


                    {/* 404 Route */}

                    <Route
                        path="*"
                        element={<h1>404 - Page Not Found</h1>}
                    />

                </Routes>

            </main>

            {!isAdminRoute && <Footer />}

        </>
    );
}

function App() {

    return (
        <BrowserRouter>
            <AppContent />
        </BrowserRouter>
    );
}

export default App;
