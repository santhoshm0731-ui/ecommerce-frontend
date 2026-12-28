const OrderReview = ({
    items,
    onEditCart,
    disabled = false
}) => {

    const formatPrice = (amount) => {
        return Number(amount).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR"
        });
    };

    const getProductImage = (item) => {
        const images = item.product_details?.images || [];
        const color = item.variant_details?.color;

        const colorImage = color
            ? images.find((image) =>
                image.alt_text
                    ?.toLowerCase()
                    .includes(color.toLowerCase())
            )
            : null;

        return (
            colorImage ||
            images.find((image) => image.is_primary) ||
            images[0]
        );
    };

    return (
        <section className="checkout-section" aria-busy={disabled}>

            <div className="checkout-section-header">
                <h2>Order review</h2>

                <button
                    type="button"
                    className="text-action checkout-text-btn"
                    onClick={onEditCart}
                >
                    Edit bag
                </button>
            </div>

            <div className="checkout-review-list">

                {items.map((item) => {
                    const product = item.product_details;
                    const variant = item.variant_details;
                    const image = getProductImage(item);

                    return (
                        <article
                            key={item.id}
                            className="checkout-review-item"
                        >
                            <div className="checkout-review-image">
                                {image?.image ? (
                                    <img
                                        src={image.image}
                                        alt={
                                            image.alt_text ||
                                            product?.name ||
                                            "Product"
                                        }
                                    />
                                ) : (
                                    <span>No image</span>
                                )}
                            </div>

                            <div className="checkout-review-details">
                                <h3>{product?.name}</h3>

                                <p>Size: {variant?.size}</p>

                                <p>Colour: {variant?.color}</p>

                                <p>Quantity: {item.quantity}</p>

                                <span className="checkout-unit-price">
                                    {formatPrice(variant?.price)} each
                                </span>
                            </div>

                            <div className="checkout-review-price">
                                {formatPrice(item.subtotal)}
                            </div>
                        </article>
                    );
                })}

            </div>
        </section>
    );
};

export default OrderReview;