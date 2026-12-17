import { NavLink } from "react-router-dom";
import { User, Heart, ShoppingBag, Search } from "lucide-react";
import title from "../assets/title.png";
import "../styles/Navbar.css";


function Navbar() {
    return (
        <nav className="site-navbar" aria-label="Main navigation">
            <NavLink className="site-navbar__brand" to="/" aria-label="Vasthraa home">
                <img src={title} alt="Vasthraa" />
            </NavLink>

            <div className="site-navbar__categories">
                <NavLink to="/products?category=2">Men</NavLink>
                <NavLink to="/products?category=4">Women</NavLink>
                <NavLink to="/products?category=3">Kids</NavLink>
            </div>

            <form className="site-navbar__search" role="search" onSubmit={(event) => event.preventDefault()}>
                <input type="search" placeholder="Search products" aria-label="Search products" />
                <button type="submit" aria-label="Search">
                    <Search size={19} aria-hidden="true" />
                </button>
            </form>

            <div className="site-navbar__actions">
                <NavLink to="/login" aria-label="Account"><User size={21} /></NavLink>
                <NavLink to="/wishlist" aria-label="Wishlist"><Heart size={21} /></NavLink>
                <NavLink to="/cart" aria-label="Shopping cart"><ShoppingBag size={21} /></NavLink>
            </div>
        </nav>
    );
}

export default Navbar;