import { Link, NavLink, useNavigate, useSearchParams } from "react-router-dom";
import { User, Heart, ShoppingBag } from "lucide-react";
import ProductSearch from "../features/products/components/ProductSearch";
import { useAuth } from "../features/auth/hooks/useAuth";
import title from "../assets/title.png";
import { useWishlist } from "../features/wishlist/hooks/useWishlist";
import { useCart } from "../features/cart/hooks/useCart";
import "../styles/Navbar.css";


function Navbar() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const selectedCategory = searchParams.get("category");
    const showAllActive = !selectedCategory
        && !searchParams.has("search")
        && !searchParams.has("subcategory")
        && !searchParams.has("subcategory_name");
    const { user, isAuthenticated, loading, logout } = useAuth();
    const { wishlistCount } = useWishlist();
    const { cartCount } = useCart();

    async function handleLogout() {
    try {
        await logout();
        navigate("/login", { replace: true });
    } catch {
        alert("Unable to logout. Please try again.");
    }
}
    return (
        <nav className="site-navbar" aria-label="Main navigation">
            <div className="site-navbar__inner">
                <NavLink className="site-navbar__brand" to="/" aria-label="Vasthraa home">
                    <img src={title} alt="Vasthraa" />
                </NavLink>

                <div className="site-navbar__categories" aria-label="Shop by category">
                    <NavLink
                        to="/products"
                        className={({ isActive }) => isActive && showAllActive ? "active" : undefined}
                    >
                        All
                    </NavLink>
                    <NavLink
                        to="/products?category=2"
                        className={({ isActive }) => isActive && selectedCategory === "2" ? "active" : undefined}
                    >
                        Men
                    </NavLink>
                    <NavLink
                        to="/products?category=4"
                        className={({ isActive }) => isActive && selectedCategory === "4" ? "active" : undefined}
                    >
                        Women
                    </NavLink>
                    <NavLink
                        to="/products?category=3"
                        className={({ isActive }) => isActive && selectedCategory === "3" ? "active" : undefined}
                    >
                        Kids
                    </NavLink>
                </div>

                <ProductSearch />

                <div className="site-navbar__actions">
                    {!loading && (
    <div className="account-menu">
        <NavLink aria-label={isAuthenticated ? "My account" : "Sign in"} to={isAuthenticated ? "/account" : "/login"}>
            <User size={22} />
        </NavLink>

        {isAuthenticated && (
            <div className="account-dropdown">
                <p>Hello, {user.first_name+" "+user.last_name}</p>

                <NavLink to="/account">
                    My account
                </NavLink>

                <Link to="/orders">
                    My orders
                </Link>

                <button onClick={handleLogout}>
                    Sign out
                </button>
            </div>
        )}
    </div>
)}
                    <NavLink
    to="/wishlist"
    className="nav-icon-wrapper"
    aria-label={`Wishlist, ${wishlistCount} items`}
>
    <Heart size={22} />

    {isAuthenticated && wishlistCount > 0 && (
        <span className="nav-count">
            {wishlistCount}
        </span>
    )}
</NavLink>
                    <Link
  to="/cart"
  className="navbar-cart-link"
  aria-label={`Shopping bag, ${cartCount} items`}
>
  <ShoppingBag size={23} strokeWidth={1.5} />

  {cartCount > 0 && (
    <span className="navbar-cart-badge">
      {cartCount > 99 ? "99+" : cartCount}
    </span>
  )}
</Link>
                </div>
            </div>
        </nav>
    );
}

export default Navbar;
