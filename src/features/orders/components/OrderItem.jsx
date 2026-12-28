const OrderItem = ({ item }) => {
    const product = item.product_details;
    const variant = item.variant_details;

    const images = product?.images ?? [];

    const formatPrice = (amount) =>
        Number(amount).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
        });

    const selectedImage =
        images.find(
            (image) =>
                variant?.color &&
                image.alt_text
                    ?.toLowerCase()
                    .includes(variant.color.toLowerCase())
        ) ||
        images.find((image) => image.is_primary) ||
        images[0];

    return (
        <article className="order-item">

            <div className="order-item-image">
                {selectedImage?.image ? (
                    <img
                        src={selectedImage.image}
                        alt={product?.name || "Product"}
                        loading="lazy"
                    />
                ) : (
                    <span>No image</span>
                )}
            </div>

            <div className="order-item-details">

                <h3>
                    {product?.name || "Product"}
                </h3>

                <div className="order-item-variant">
                    {variant?.size && (
                        <span>Size: {variant.size}</span>
                    )}

                    {variant?.color && (
                        <span>Colour: {variant.color}</span>
                    )}
                </div>

                <p className="order-item-quantity">
                    Quantity: {item.quantity}
                </p>

                <p className="order-item-unit-price">
                    {formatPrice(item.unit_price)} / item
                </p>

            </div>

            <div className="order-item-subtotal">
                {formatPrice(item.subtotal)}
            </div>

        </article>
    );
};

export default OrderItem;