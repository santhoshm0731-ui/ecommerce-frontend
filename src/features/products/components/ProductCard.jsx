import { Link } from "react-router-dom";
import { matchesVariant, productImage, productPath } from "../productSearch";

function ProductCard({ product, filters = {} }) {

    const primaryImage = productImage(product);

    const variants = product.variants.filter(variant => matchesVariant(variant, filters));

    const minPrice = variants.length
        ? Math.min(...variants.map(variant => Number(variant.price)))
        : null;

    const inStock = variants.some(variant => variant.stock > 0);

    return (
        <Link
            to={productPath(product)}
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
                    No image available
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
                        Out of stock
                    </span>
                )}
            </div>
        </Link>
    );
}

export default ProductCard;
