import { BrowserRouter, Route, Routes, Link } from "react-router-dom";
import Navbar from "../components/Navbar"
import CartPage from "../features/cart/pages/CartPage";
import LoginPage from "../features/auth/pages/LoginPage";
import ProductListPage from "../features/products/pages/ProductListPage";
import WishlistPage from "../features/wishlist/pages/WishlistPage";
import HomePage from "../features/home/pages/HomePage";
import ProductDetailPage from "../features/products/pages/ProductDetailPage";
import AuthProvider from "../features/auth/context/AuthProvider";
import ProtectedRoute from "./router/ProtectedRoute";
import RegisterPage from "../features/auth/pages/RegisterPage";
function App() {

    return (
        <BrowserRouter>
            <AuthProvider>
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
    </Route>
</Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;