import { Link } from "react-router-dom";
import { Trash2 } from "lucide-react";

function WishlistCard({ item, onRemove, processing }) {
    const product = item.product_details;

    const image = product.images?.find(img => img.is_primary)
        || product.images?.[0];

    const variants = product.variants?.filter(
        variant => variant.is_active
    ) || [];

    const price = variants.length
        ? Math.min(...variants.map(variant => Number(variant.price)))
        : null;

    const available = product.is_active &&
        variants.some(variant => variant.stock > 0);

    return (
        <article className="wishlist-card">
            <div className="wishlist-image">

                <Link to={`/products/${product.id}`}>
                    {image ? (
                        <img
                            src={image.image}
                            alt={product.name}
                        />
                    ) : (
                        <div className="wishlist-no-image">
                            No image
                        </div>
                    )}
                </Link>

                <button
                    className="wishlist-remove"
                    onClick={() => onRemove(product.id)}
                    disabled={processing}
                    aria-label={`Remove ${product.name} from wishlist`}
                >
                    <Trash2 size={18} />
                </button>
            </div>

            <div className="wishlist-info">
                <h3>{product.name}</h3>

                {price !== null && <p>From ₹{price}</p>}

                {available ? (
                    <Link
                        className="text-action wishlist-view"
                        to={`/products/${product.id}`}
                    >
                        View product
                    </Link>
                ) : (
                    <span className="wishlist-unavailable">
                        Currently unavailable
                    </span>
                )}
            </div>
        </article>
    );
}

export default WishlistCard;