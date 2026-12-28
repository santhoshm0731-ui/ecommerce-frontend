import { Link, NavLink, useSearchParams } from "react-router-dom";
import { User, Heart, ShoppingBag, Search } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../features/auth/hooks/useAuth";
import title from "../assets/title.png";
import { useWishlist } from "../features/wishlist/hooks/useWishlist";
import { useCart } from "../features/cart/hooks/useCart";
import "../styles/Navbar.css";


function Navbar() {
    const [search, setSearch] = useState("");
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

    function handleSearch(e) {
        e.preventDefault();

        if (search.trim()) {
            navigate(`/products?search=${encodeURIComponent(search.trim())}`);
        }
    }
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

                <form className="site-navbar__search" role="search" onSubmit={handleSearch}>
                    <input
                        type="search"
                        placeholder="Search the collection"
                        aria-label="Search products"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <button type="submit" aria-label="Search products">
                        <Search size={18} aria-hidden="true" />
                    </button>
                </form>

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