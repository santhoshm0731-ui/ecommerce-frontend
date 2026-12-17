import { Link } from "react-router-dom";

function ProductCard({ product }) {

    const primaryImage =
        product.images.find(img => img.is_primary)
        ?? product.images[0];

    const variants = product.variants.filter(
        variant => variant.is_active
    );

    const minPrice = variants.length
        ? Math.min(...variants.map(variant => Number(variant.price)))
        : null;

    const inStock = variants.some(variant => variant.stock > 0);

    return (
        <Link
            to={`/products/${product.id}`}
            className="product-card"
        >
            {primaryImage ? (
                <img
                    src={primaryImage.image}
                    alt={product.name}
                    loading="lazy"
                    className="product-image"
                />
            ) : (
                <div className="product-image-placeholder">
                    No Image Available
                </div>
            )}

            <div className="product-info">
                <h3>{product.name}</h3>

                <p className="product-price">
                    {minPrice !== null
                        ? `From ₹${minPrice}`
                        : "Unavailable"}
                </p>

                {!inStock && (
                    <span className="out-of-stock">
                        Out of Stock
                    </span>
                )}
            </div>
        </Link>
    );
}

export default ProductCard;