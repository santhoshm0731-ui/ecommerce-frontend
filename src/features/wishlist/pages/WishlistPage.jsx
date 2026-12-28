import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useWishlist } from "../hooks/useWishlist";
import WishlistCard from "../components/WishlistCard";
import "../styles/Wishlist.css";

function WishlistPage() {
    const {
        items,
        loading,
        error,
        processing,
        toggleWishlist
    } = useWishlist();

    const [removeError, setRemoveError] = useState("");

    async function handleRemove(productId) {
        setRemoveError("");

        try {
            await toggleWishlist(productId);
        } catch {
            setRemoveError("Unable to remove product.");
        }
    }

    return (
        <main className="wishlist-page">

            <header className="wishlist-header">
                <h1>My wishlist</h1>
                <p>Your favourite styles, saved for later.</p>
            </header>

            {removeError && (
                <p className="wishlist-error">{removeError}</p>
            )}

            {loading ? (
                <p>Loading wishlist...</p>
            ) : error ? (
                <p className="wishlist-error">{error}</p>
            ) : items.length === 0 ? (
                <div className="wishlist-empty">
                    <Heart size={55} strokeWidth={1} />

                    <h2>Your wishlist is empty</h2>

                    <p>Save the styles you love and find them here.</p>

                    <Link to="/products" className="button button--primary wishlist-view">
                        Shop the collection
                    </Link>
                </div>
            ) : (
                <div className="wishlist-grid">
                    {items.map(item => (
                        <WishlistCard
                            key={item.id}
                            item={item}
                            onRemove={handleRemove}
                            processing={processing}
                        />
                    ))}
                </div>
            )}

        </main>
    );
}

export default WishlistPage;