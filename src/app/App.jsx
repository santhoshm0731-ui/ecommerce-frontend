import { BrowserRouter,Route,Routes,Link } from "react-router-dom";
import Navbar from "../components/Navbar"
import CartPage from "../features/cart/pages/CartPage";
import LoginPage from "../features/auth/pages/LoginPage";
import ProductListPage from "../features/products/pages/ProductListPage";
import WishlistPage from "../features/wishlist/pages/WishlistPage";
import HomePage from "../features/home/pages/HomePage";
import ProductDetailPage from "../features/products/pages/ProductDetailPage";

function App(){
   return (
        <BrowserRouter>
            <Navbar />

            <Routes>
                <Route path="/" element={<HomePage/>} />
                <Route path="/products" element={<ProductListPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/wishlist" element={<WishlistPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route
    path="/products/:id"
    element={<ProductDetailPage />}
/>
            </Routes>
        </BrowserRouter>
    );
}

export default App;