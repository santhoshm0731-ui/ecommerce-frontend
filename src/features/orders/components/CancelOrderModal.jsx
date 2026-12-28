import { useEffect, useRef } from "react";

const CancelOrderModal = ({
    order,
    processing,
    error,
    onClose,
    onConfirm,
}) => {
    const dialogRef = useRef(null);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (dialog && !dialog.open) {
            dialog.showModal();
        }

        return () => {
            if (dialog?.open) {
                dialog.close();
            }
        };
    }, []);

    return (
        <dialog
            ref={dialogRef}
            className="cancel-order-modal"
            aria-labelledby="cancel-order-title"
            onCancel={(event) => {
                event.preventDefault();

                if (!processing) {
                    onClose();
                }
            }}
        >
            <h2 id="cancel-order-title">
                Cancel this order?
            </h2>

            <p className="cancel-order-reference">
                Order #{order.order_number}
            </p>

            <p className="cancel-order-description">
                You can’t undo this action.
            </p>

            {order.payment_method === "ONLINE" && (
                <div className="cancel-order-refund-info">
                    We’ll request a refund to your original payment method.
                </div>
            )}

            {error && (
                <p
                    className="cancel-order-error"
                    role="alert"
                >
                    {error}
                </p>
            )}

            <div className="cancel-order-modal-actions">

                <button
                    type="button"
                    className="button orders-secondary-btn"
                    disabled={processing}
                    onClick={onClose}
                    autoFocus
                >
                    Keep order
                </button>

                <button
                    type="button"
                    className="button button--danger cancel-order-confirm-btn"
                    disabled={processing}
                    onClick={onConfirm}
                >
                    {processing
                        ? "Cancelling..."
                        : "Yes, cancel order"}
                </button>

            </div>

        </dialog>
    );
};

export default CancelOrderModal;