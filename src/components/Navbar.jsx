import { NavLink, useSearchParams } from "react-router-dom";
import { User, Heart, ShoppingBag, Search } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../features/auth/hooks/useAuth";
import title from "../assets/title.png";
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
    } catch (error) {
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
        <NavLink to={isAuthenticated ? "/account" : "/login"}>
            <User size={22} />
        </NavLink>

        {isAuthenticated && (
            <div className="account-dropdown">
                <p>Hello, {user.name}</p>

                <NavLink to="/account">
                    My Account
                </NavLink>

                <button onClick={handleLogout}>
                    Logout
                </button>
            </div>
        )}
    </div>
)}
                    <NavLink to="/wishlist" aria-label="Wishlist"><Heart size={19} aria-hidden="true" /></NavLink>
                    <NavLink to="/cart" aria-label="Shopping cart"><ShoppingBag size={19} aria-hidden="true" /></NavLink>
                </div>
            </div>
        </nav>
    );
}

export default Navbar;