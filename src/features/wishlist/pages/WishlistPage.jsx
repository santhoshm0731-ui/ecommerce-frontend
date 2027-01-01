import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useWishlist } from "../hooks/useWishlist";
import WishlistCard from "../components/WishlistCard";
import LoadError from "../../../components/LoadError";
import "../styles/Wishlist.css";

function WishlistPage() {
    const {
        items,
        loading,
        error,
        retryWishlist,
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

            {!error && removeError && (
                <p className="wishlist-error">{removeError}</p>
            )}

            {loading ? (
                <p>Loading wishlist...</p>
            ) : error ? (
                <LoadError error={error} title="We couldn’t load your wishlist" onRetry={retryWishlist} />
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
