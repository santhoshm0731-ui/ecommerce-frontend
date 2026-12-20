import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Heart, ShoppingBag } from "lucide-react";
import { useAuth } from "../../auth/hooks/useAuth";
import { useNavigate, useLocation } from "react-router-dom";
import { getProductById } from "../api/productApi";
import ProductGallery from "../components/ProductGallery";
import VariantSelector from "../components/VariantSelector";

import "../styles/ProductDetailPage.css";

function ProductDetailPage() {
    const { id } = useParams();
    const { isAuthenticated, loading: authLoading } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [selectedColor, setSelectedColor] = useState("");
    const [selectedSize, setSelectedSize] = useState("");
    const [selectedImage, setSelectedImage] = useState(null);

    useEffect(() => {
        let ignore = false;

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
                            variant =>
                                variant.is_active && variant.stock > 0
                        ) ||
                        data.variants.find(
                            variant => variant.is_active
                        );

                    const initialColor = firstVariant?.color || "";

                    const initialImage =
                        data.images.find(
                            image =>
                                normalizeColor(image.alt_text) ===
                                normalizeColor(initialColor)
                        ) ||
                        data.images.find(image => image.is_primary) ||
                        data.images[0] ||
                        null;

                    setSelectedColor(initialColor);
                    setSelectedSize("");
                    setSelectedImage(initialImage);
                }
            } catch (err) {
                if (!ignore) {
                    setError("Unable to load product");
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
    }, [id]);

    if (loading) {
        return <p className="detail-status">Loading product...</p>;
    }

    if (error || !product || !product.is_active) {
        return (
            <div className="detail-status">
                <h2>{error || "Product unavailable"}</h2>
                <Link to="/products">Continue Shopping</Link>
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

    function handleColorChange(color) {
        setSelectedColor(color);

        const matchingImage = product.images.find(
            image =>
                normalizeColor(image.alt_text) ===
                normalizeColor(color)
        );

        setSelectedImage(
            matchingImage ||
            product.images.find(image => image.is_primary) ||
            product.images[0] ||
            null
        );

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

    function handleAddToCart() {
        if (!selectedVariant || selectedVariant.stock <= 0) {
            return;
        }

        if (!requireAuth()) return;

        console.log("Selected variant:", selectedVariant.id);
    }

    function handleWishlist() {
        if (!requireAuth()) return;

        console.log("Wishlist product:", product.id);
    }


    return (
        <main className="product-detail">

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

                    <span className="detail-eyebrow">
                        THE VASTHRAA EDIT
                    </span>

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
                                Out of Stock
                            </span>
                        ) : selectedVariant ? (
                            selectedVariant.stock > 0 ? (
                                <span className="stock-available">
                                    {selectedVariant.stock <= 5
                                        ? `Only ${selectedVariant.stock} left!`
                                        : "In Stock"}
                                </span>
                            ) : (
                                <span className="stock-unavailable">
                                    Out of Stock
                                </span>
                            )
                        ) : (
                            <span>Please select your size</span>
                        )}
                    </div>

                    <div className="detail-actions">

                        <button
                            className="add-to-bag"
                            disabled={
                                !selectedVariant ||
                                selectedVariant.stock <= 0
                            }
                            onClick={handleAddToCart}
                        >
                            <ShoppingBag size={20} />
                            ADD TO BAG
                        </button>

                        <button
                            className="wishlist-button"
                            onClick={handleWishlist}
                        >
                            <Heart size={20} />
                            WISHLIST
                        </button>

                    </div>

                    <div className="additional-info">
                        <h3>Product Details</h3>

                        <p>{product.description}</p>

                        {selectedVariant && (
                            <p>
                                <strong>Product Code:</strong>{" "}
                                {selectedVariant.sku}
                            </p>
                        )}
                    </div>

                </section>

            </div>
        </main>
    );
}
function normalizeColor(color) {
    return (color || "").trim().toLowerCase();
}


export default ProductDetailPage;