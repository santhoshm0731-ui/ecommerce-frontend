import { BrowserRouter, Route, Routes } from "react-router-dom";
import Navbar from "../components/Navbar"
import CartPage from "../features/cart/pages/CartPage";
import LoginPage from "../features/auth/pages/LoginPage";
import ProductListPage from "../features/products/pages/ProductListPage";
import WishlistPage from "../features/wishlist/pages/WishlistPage";
import HomePage from "../features/home/pages/HomePage";
import ProductDetailPage from "../features/products/pages/ProductDetailPage";
import AuthProvider from "../features/auth/context/AuthProvider";
import WishlistProvider from "../features/wishlist/context/WishlistProvider";
import ProtectedRoute from "./router/ProtectedRoute";
import RegisterPage from "../features/auth/pages/RegisterPage";
import AccountPage from "../features/accounts/pages/AccountPage";
import CartProvider from "../features/cart/context/CartProvider";
import CheckoutPage from "../features/checkout/pages/CheckoutPage";
import OrderConfirmationPage from "../features/orders/pages/OrderConfirmationPage";
import OrdersPage from "../features/orders/pages/OrdersPage";
import OrderDetailsPage from "../features/orders/pages/OrderDetailsPage";


function App() {

    return (
        <BrowserRouter>
            <AuthProvider>
                <WishlistProvider>
                    <CartProvider>
                        <Navbar />
                        <Routes>
                            {/* Public routes */}
                            <Route path="/" element={<HomePage />} />
                            <Route path="/products" element={<ProductListPage />} />
                            <Route path="/products/:id" element={<ProductDetailPage />} />
                            <Route path="/login" element={<LoginPage />} />
                            <Route path="/register" element={<RegisterPage />} />

                            {/* Protected routes */}
                            <Route element={<ProtectedRoute />}>
                                <Route path="/wishlist" element={<WishlistPage />} />
                                <Route path="/cart" element={<CartPage />} />
                                <Route path="/account" element={<AccountPage />} />
                                <Route path="/checkout" element={<CheckoutPage />}/>
                                <Route path="/orders/:orderId/confirmation" element={<OrderConfirmationPage />}/>
                                <Route path="/orders" element={<OrdersPage />}/>
                                <Route path="/orders/:orderId" element={<OrderDetailsPage />}/>
                           </Route>
                            <Route path="*" element={<HomePage />} />
                        </Routes>
                    </CartProvider>
                </WishlistProvider>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;