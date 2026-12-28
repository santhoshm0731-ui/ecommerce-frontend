const CheckoutSummary = ({
    cartCount,
    cartTotal,
    paymentMethod,
    disabled = true,
    processing = false,
    onPlaceOrder
}) => {

    const subtotal = Number(cartTotal);
    const deliveryCharge = 0;
    const total = subtotal + deliveryCharge;

    const formatPrice = (amount) => {
        return Number(amount).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR"
        });
    };

    return (
        <aside className="surface checkout-summary">

            <h2>Order summary</h2>

            <div className="checkout-summary-details">

                <div className="checkout-summary-row">
                    <span>Total items</span>
                    <span>{cartCount}</span>
                </div>

                <div className="checkout-summary-row">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                </div>

                <div className="checkout-summary-row">
                    <span>Delivery charges</span>

                    <span className="checkout-free-delivery">
                        {deliveryCharge === 0
                            ? "Free"
                            : formatPrice(deliveryCharge)}
                    </span>
                </div>

            </div>

            <div className="checkout-summary-total">
                <span>Total amount</span>
                <strong>{formatPrice(total)}</strong>
            </div>

           <button
    type="button"
    className="button button--primary checkout-place-order-btn"
    disabled={disabled || processing}
    onClick={onPlaceOrder}
>
    {processing
        ? "Processing..."
        : paymentMethod === "ONLINE"
            ? "Proceed to pay"
            : "Place order"
    }
</button>

            <p className="checkout-secure-text">
                Secure checkout
            </p>

        </aside>
    );
};

export default CheckoutSummary;