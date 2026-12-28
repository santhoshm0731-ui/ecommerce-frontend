const PendingCheckout = ({
    session,
    processing,
    onResumePayment,
    onCheckStatus,
}) => {
    if (!session) return null;

    const isPending = session.status === "PENDING";

    const refundRequired =
        session.status === "REFUND_REQUIRED";

    const formatPrice = (amount) =>
        Number(amount).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
        });

    const formatDate = (date) =>
        new Date(date).toLocaleString("en-IN");

    return (
        <section className="surface checkout-section pending-checkout">

            <div className="pending-checkout-header">
                <h2>
                    {refundRequired
                        ? "Refund status"
                        : "Existing checkout"}
                </h2>

                <span className="pending-checkout-badge">
                    {session.status.replaceAll("_", " ")}
                </span>
            </div>

            <p className="pending-checkout-description">
                {refundRequired
                    ? "We need to verify your refund with Razorpay."
                    : "Check your payment status before starting another checkout."}
            </p>

            <div className="pending-checkout-details">

                <div>
                    <span>Checkout reference</span>
                    <strong>#{session.id}</strong>
                </div>

                {session.total_amount != null && (
                    <div>
                        <span>Amount</span>
                        <strong>
                            {formatPrice(session.total_amount)}
                        </strong>
                    </div>
                )}

                <div>
                    <span>Payment status</span>
                    <strong className="pending-payment-status">
                        {session.payment_status?.replaceAll("_", " ") || "Not confirmed"}
                    </strong>
                </div>

                {session.expires_at && isPending && (
                    <div>
                        <span>Reservation expiry</span>
                        <strong>
                            {formatDate(session.expires_at)}
                        </strong>
                    </div>
                )}

            </div>

            {session.shipping_address && (
                <div className="pending-checkout-address">
                    <h4>Delivery address</h4>
                    <p>{session.shipping_address}</p>
                </div>
            )}

            {isPending && !session.can_resume && (
                <p className="pending-checkout-note">
                    {session.verification_pending
                        ? "Payment is still unconfirmed. Do not pay again. Check the status again shortly."
                        : "Payment cannot be resumed. Check payment status to verify this checkout with Razorpay."}
                </p>
            )}

            <div className="pending-checkout-actions">

                {isPending && session.can_resume && (
                    <button
                        type="button"
                        className="button button--primary checkout-primary-btn"
                        disabled={processing}
                        onClick={onResumePayment}
                    >
                        {processing
                            ? "Processing..."
                            : "Resume payment"}
                    </button>
                )}

                <button
                    type="button"
                    className="button pending-checkout-secondary-btn"
                    disabled={processing}
                    onClick={onCheckStatus}
                >
                    Check payment status
                </button>

            </div>

        </section>
    );
};

export default PendingCheckout;
