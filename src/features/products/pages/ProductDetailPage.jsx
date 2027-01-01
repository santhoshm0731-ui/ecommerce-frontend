import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useAuth } from "../../auth/hooks/useAuth";
import { useNavigate, useLocation } from "react-router-dom";
import { getProductById } from "../api/productApi";
import { productImage } from "../productSearch";
import ProductGallery from "../components/ProductGallery";
import RelatedProducts from "../components/RelatedProducts";
import VariantSelector from "../components/VariantSelector";
import { useWishlist } from "../../wishlist/hooks/useWishlist";
import { useCart } from "../../cart/hooks/useCart";
import SEO from "../../../components/SEO";
import LoadError from "../../../components/LoadError";
import StructuredData from "../../../components/StructuredData";
import { createProductSchema } from "../../../utils/productSchema";
import "../styles/ProductDetailPage.css";

function ProductDetailPage() {
    const { id } = useParams();
    const { isAuthenticated, loading: authLoading } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();
    const requestedColor = new URLSearchParams(location.search).get("color");
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [attempt, setAttempt] = useState(0);

    const [selectedColor, setSelectedColor] = useState("");
    const [selectedSize, setSelectedSize] = useState("");
    const [selectedImage, setSelectedImage] = useState(null);
    const {
    isWishlisted,
    toggleWishlist,
    loading: wishlistLoading,
    processing
} = useWishlist();
const {
    cart,
    addItem,
    loading: cartLoading,
    processing: cartProcessing
} = useCart();

const [cartError, setCartError] = useState("");
const [cartSuccess, setCartSuccess] = useState("");

const [wishlistError, setWishlistError] = useState("");

const wishlisted = product ? isWishlisted(product.id) : false;

    useEffect(() => {
        let ignore = false;
        window.scrollTo(0, 0);

        async function loadProduct() {
            setLoading(true);
            setError(null);
            setProduct(null);

            try {
                const data = await getProductById(id);

                if (!ignore) {
                    setProduct(data);

                    const firstVariant =
                        data.variants.find(
                            variant => variant.is_active && variant.color === requestedColor
                        ) ||
                        data.variants.find(
                            variant =>
                                variant.is_active && variant.stock > 0
                        ) ||
                        data.variants.find(
                            variant => variant.is_active
                        );

                    const initialColor = firstVariant?.color || "";

                    const initialImage = productImage(data, initialColor);

                    setSelectedColor(initialColor);
                    setSelectedSize("");
                    setSelectedImage(initialImage);
                }
            } catch (err) {
                if (!ignore) {
                    setError(err);
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        loadProduct();

        return () => {
            ignore = true;
        };
    }, [id, requestedColor, attempt]);

    if (loading) {
        return <p className="detail-status">Loading product...</p>;
    }

    if (error && error.response?.status !== 404) {
        return (
            <main>
                <LoadError error={error} title="We couldn’t load this product"
                    onRetry={() => setAttempt(value => value + 1)}>
                    <Link to="/products" className="button">Continue shopping</Link>
                </LoadError>
            </main>
        );
    }

    if (!product?.is_active) {
        return (
            <div className="detail-status">
                <h2>Product unavailable</h2>
                <Link to="/products">Continue shopping</Link>
            </div>
        );
    }

    const variants = product.variants.filter(
        variant => variant.is_active
    );

    const selectedVariant = variants.find(
        variant =>
            variant.color === selectedColor &&
            variant.size === selectedSize
    );

    const colorVariants = variants.filter(
        variant => variant.color === selectedColor
    );

    const minPrice = colorVariants.length
        ? Math.min(...colorVariants.map(
            variant => Number(variant.price)
        ))
        : null;

    const price = selectedVariant
        ? Number(selectedVariant.price)
        : minPrice;

    const inStock = variants.some(
        variant => variant.stock > 0
    );

   
const productSchema = createProductSchema({
    id: product.id,
    name: product.name,
    description: product.description,
    images: product.images.map(image => image.image),
    variants: product.variants,
});


    function handleColorChange(color) {
        setSelectedColor(color);

        setSelectedImage(productImage(product, color));

        const availableVariant = variants.find(
            variant =>
                variant.color === color &&
                variant.size === selectedSize &&
                variant.stock > 0
        );

        if (!availableVariant) {
            setSelectedSize("");
        }
    }

    function handleImageChange(image) {
        const matchingVariant = variants.find(
            variant =>
                normalizeColor(variant.color) ===
                normalizeColor(image.alt_text)
        );

        if (matchingVariant) {
            handleColorChange(matchingVariant.color);
        }

        setSelectedImage(image);
    }

    function requireAuth() {
    if (authLoading) {
        return false;
    }

    if (!isAuthenticated) {
        navigate("/login", {
            state: { from: location }
        });

        return false;
    }

    return true;
}

 async function handleAddToCart() {
    if (!selectedVariant || selectedVariant.stock <= 0) return;

    if (!requireAuth()) return;

    if (cartLoading || cartProcessing) return;

    setCartError("");
    setCartSuccess("");

    if (!cart) {
        setCartError("Cart is unavailable. Please reload the page.");
        return;
    }

    try {
        await addItem(selectedVariant.id, 1);
        setCartSuccess("Product added to your bag.");
    } catch (err) {
        const data = err.response?.data;
        setCartError(
            data?.quantity?.[0] ||
            data?.variant?.[0] ||
            data?.detail ||
            "Unable to add this product to your bag."
        );
    }
 }

 async function handleWishlist() {
    if (!requireAuth()) return;

    if (!product || wishlistLoading || processing) return;

    setWishlistError("");

    try {
        await toggleWishlist(product.id);
    } catch {
        setWishlistError("Unable to update wishlist. Please try again.");
    }
}


    return (

        <main className="product-detail">

            <SEO
                title={product.name}
                description={
                    product.description ||
                    `Shop ${product.name} online at VASTHRAA.`
                }
                path={`/products/${product.id}`}
            />
            <StructuredData data={productSchema} />

            <div className="product-breadcrumb">
                <Link to="/">Home</Link>
                <span>/</span>
                <Link to="/products">Products</Link>
                <span>/</span>
                <span>{product.name}</span>
            </div>

            <div className="product-detail-layout">

                <ProductGallery
                    key={product.id}
                    images={product.images}
                    productName={product.name}
                    selectedImage={selectedImage}
                    onImageChange={handleImageChange}
                />

                <section className="product-detail-info">

                    <h1>{product.name}</h1>

                    <p className="detail-price">
                        {price !== null
                            ? `${selectedVariant ? "" : "From "}₹${price.toLocaleString("en-IN")}`
                            : "Unavailable"}
                    </p>

                    <p className="detail-description">
                        {product.description}
                    </p>

                    <VariantSelector
                        variants={variants}
                        selectedColor={selectedColor}
                        selectedSize={selectedSize}
                        onColorChange={handleColorChange}
                        onSizeChange={setSelectedSize}
                    />

                    <div className="stock-status">
                        {!inStock ? (
                            <span className="stock-unavailable">
                                Out of stock
                            </span>
                        ) : selectedVariant ? (
                            selectedVariant.stock > 0 ? (
                                <span className="stock-available">
                                    {selectedVariant.stock <= 5
                                        ? `Only ${selectedVariant.stock} left`
                                        : "In stock"}
                                </span>
                            ) : (
                                <span className="stock-unavailable">
                                    Out of stock
                                </span>
                            )
                        ) : (
                            <span>Please select your size</span>
                        )}
                    </div>

                    <div className="detail-actions">

                        <button
    type="button"
    className="button button--primary add-to-cart"
    onClick={handleAddToCart}
    disabled={
        !selectedVariant ||
        selectedVariant.stock <= 0 ||
        authLoading ||
        cartLoading ||
        cartProcessing
    }
>
    {cartProcessing ? "Adding…" : "Add to bag"}
</button>

{cartSuccess && (
    <p className="cart-success">{cartSuccess}</p>
)}

{cartError && (
    <p className="cart-error">{cartError}</p>
)}
<button
    type="button"
    className={`button wishlist-button ${wishlisted ? "wishlisted" : ""}`}
    onClick={handleWishlist}
    disabled={authLoading || wishlistLoading || processing}
    aria-pressed={wishlisted}
>
    <Heart
        size={20}
        fill={wishlisted ? "currentColor" : "none"}
    />

    {processing
        ? "Please wait…"
        : wishlisted
            ? "Saved"
            : "Save"}
</button>

{wishlistError && (
    <p className="wishlist-error">{wishlistError}</p>
)}

                    </div>

                    {selectedVariant && (
                        <div className="additional-info">
                            <strong>Product code</strong> {selectedVariant.sku}
                        </div>
                    )}

                </section>

            </div>

            <RelatedProducts product={product} />
        </main>
    );
}
function normalizeColor(color) {
    return (color || "").trim().toLowerCase();
}


export default ProductDetailPage;
