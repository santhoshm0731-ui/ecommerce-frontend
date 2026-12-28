const PaymentMethod = ({
    paymentMethod,
    onSelectPaymentMethod,
    disabled = false
}) => {

    return (
        <section className="checkout-section">

            <div className="checkout-section-header">
                <h2>Payment method</h2>
            </div>

            <p className="checkout-payment-description">
                Choose how to pay.
            </p>

            <div className="checkout-payment-list">

                {/* Cash on Delivery */}

                <label
                    className={`checkout-payment-card ${
                        paymentMethod === "COD"
                            ? "selected"
                            : ""
                    }`}
                >
                    <input
                        type="radio"
                        name="paymentMethod"
                        value="COD"
                        checked={paymentMethod === "COD"}
                        onChange={(e) =>
                            onSelectPaymentMethod(e.target.value)
                        }
                        disabled={disabled}
                    />

                    <div className="checkout-payment-details">

                        <h3>Cash on delivery</h3>

                        <p>
                            Pay when your order arrives.
                        </p>

                    </div>
                </label>

                {/* Online Payment */}

                <label
                    className={`checkout-payment-card ${
                        paymentMethod === "ONLINE"
                            ? "selected"
                            : ""
                    }`}
                >
                    <input
                        type="radio"
                        name="paymentMethod"
                        value="ONLINE"
                        checked={paymentMethod === "ONLINE"}
                        onChange={(e) =>
                            onSelectPaymentMethod(e.target.value)
                        }
                        disabled={disabled}
                    />

                    <div className="checkout-payment-details">

                        <h3>Online payment</h3>

                        <p>Pay securely using Razorpay.</p>

                        <div className="checkout-payment-options">
                            <span>UPI</span>
                            <span>Credit card</span>
                            <span>Debit card</span>
                            <span>Net banking</span>
                        </div>

                    </div>
                </label>

            </div>

            {paymentMethod && (
                <div className="checkout-payment-note">

                    {paymentMethod === "COD"
                        ? "Pay for your order at the time of delivery."
                        : "You will complete your payment through Razorpay Checkout."
                    }

                </div>
            )}

        </section>
    );
};

export default PaymentMethod;