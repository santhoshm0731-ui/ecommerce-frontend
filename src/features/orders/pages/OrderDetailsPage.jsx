
import { useEffect, useState } from "react";
import {
    Link,
    useParams,
} from "react-router-dom";

import { checkRefundStatus, getOrder } from "../api/orderApi";

import OrderItem from "../components/OrderItem";
import OrderStatus from "../components/OrderStatus";
import OrderTimeline from "../components/OrderTimeline";
import CancelOrderModal from "../components/CancelOrderModal";
import ReturnRequest from "../components/ReturnRequest";
import useCancelOrder from "../hooks/useCancelOrder";
import "../styles/Orders.css";

const OrderDetailsPage = () => {
    const { orderId } = useParams();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);
    const [checkingRefund, setCheckingRefund] = useState(false);
    const [refundMessage, setRefundMessage] = useState("");
    const [showCancelModal, setShowCancelModal] =
    useState(false);

const [actionMessage, setActionMessage] =
    useState("");

const [cancellationUncertain, setCancellationUncertain] =
    useState(false);

const [synchronizing, setSynchronizing] =
    useState(false);

const {
    requestCancellation,
    processing: cancelling,
    error: cancelError,
    clearError: clearCancelError,
} = useCancelOrder();

const cancellationBusy = cancelling || synchronizing;

const handleOpenCancelModal = () => {
    clearCancelError();
    setActionMessage("");
    setShowCancelModal(true);
};

const handleCloseCancelModal = () => {
    if (cancellationBusy) return;

    setShowCancelModal(false);
    clearCancelError();
};

const handleCancelOrder = async () => {
    if (!order || cancellationBusy) return;

    setSynchronizing(true);

    try {
        const result = await requestCancellation(order.id);

        if (!result) return;

        if (result.status === "ERROR") {
            return;
        }

        setShowCancelModal(false);

        // Retrieve the authoritative order status.

        try {
            const updatedOrder = await getOrder(order.id);

            setOrder(updatedOrder);

            if (updatedOrder.status === "CANCELLED") {
                setCancellationUncertain(false);

                if (
                    result.data?.refund_reconciliation_required
                ) {
                    setActionMessage(
                        "Order cancelled. Your refund request " +
                        "requires reconciliation."
                    );
                } else {
                    setActionMessage(
                        "Your order has been cancelled successfully."
                    );
                }

            } else {
                setCancellationUncertain(true);

                setActionMessage(
                    "Cancellation has not been confirmed. " +
                    "Please refresh your order status."
                );
            }

        } catch {
            setCancellationUncertain(true);

            setActionMessage(
                "Unable to retrieve the latest order status. " +
                "Please refresh before taking another action."
            );
        }

    } finally {
        setSynchronizing(false);
    }
};

    const handleCheckRefund = async () => {
        if (checkingRefund || order?.payment_status !== "REFUND_INITIATED") return;

        setCheckingRefund(true);
        setActionMessage("");
        setRefundMessage("");
        try {
            const result = await checkRefundStatus(order.id);
            if (result.payment_status === "REFUNDED") {
                setOrder(current => current?.id === order.id
                    ? { ...current, payment_status: "REFUNDED" }
                    : current
                );
            } else {
                setRefundMessage(result.message || "Your refund is awaiting confirmation.");
            }
        } catch (error) {
            setRefundMessage(
                error.response?.data?.message ||
                "Unable to check your refund status. Please try again."
            );
        } finally {
            setCheckingRefund(false);
        }
    };

    useEffect(() => {
        let active = true;

        const loadOrder = async () => {
            try {
                setLoading(true);
                setError("");
                setOrder(null);
                setRefundMessage("");

                const data = await getOrder(orderId);

                if (active) {
                    setOrder(data);
                    setCancellationUncertain(false);
                    setActionMessage("");
                }
            } catch {
                if (active) {
                    setError(
                        "Unable to retrieve your order details."
                    );
                }

            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadOrder();

        return () => {
            active = false;
        };
    }, [orderId, reloadKey]);

    const formatPrice = (amount) =>
        Number(amount).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
        });

    const formatDate = (date) =>
        new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });

    if (loading) {
        return (
            <div className="orders-message">
                Loading order details...
            </div>
        );
    }

    if (error || !order) {
        return (
            <div className="orders-message">

                <h2>Unable to load order</h2>

                <p>{error || "Order not found."}</p>

                <button
                    className="button button--primary orders-primary-btn"
                    onClick={() =>
                        setReloadKey((previous) => previous + 1)
                    }
                >
                    Try again
                </button>

                <Link
                    to="/orders"
                    className="button orders-secondary-btn"
                >
                    Back to my orders
                </Link>

            </div>
        );
    }

    const items = order.items ?? [];

    const totalQuantity = items.reduce(
        (total, item) => total + Number(item.quantity),
        0
    );

    const paymentMethod =
        order.payment_method === "COD"
            ? "Cash on delivery"
            : "Online payment";

    const PAYMENT_STATUS_LABELS = {
        PENDING: "Payment pending",
        SUCCESS: "Paid",
        FAILED: "Payment failed",
        REFUND_INITIATED: "Refund initiated",
        REFUNDED: "Refunded",
    };

    const paymentStatus =
        order.payment_method === "COD"
            ? order.status === "CANCELLED"
                ? "Not applicable"
                : "Cash on delivery"
            : PAYMENT_STATUS_LABELS[order.payment_status] ||
              order.payment_status ||
              "Not confirmed";
const canCancelOrder =
    !cancellationUncertain &&
    order.status === "CONFIRMED" &&
    (
        order.payment_method === "COD" ||
        (
            order.payment_method === "ONLINE" &&
            order.payment_status === "SUCCESS"
        )
    );

    return (
        <main className="order-details-page">

            {/* Page Header */}

            <div className="order-details-heading">

                <Link
                    to="/orders"
                    className="text-action order-back-link"
                >
                    ← My orders
                </Link>

                <div className="order-details-title">

                    <div>
                        <h1>Order details</h1>

                        <p>Order #{order.order_number}</p>
                    </div>

                    <OrderStatus status={order.status} />

                </div>

            </div>
            {actionMessage && (
    <div
        className={`order-action-message ${
            cancellationUncertain
                ? "warning"
                : "success"
        }`}
        role="status"
    >
        {actionMessage}
    </div>
)}

            <div className="order-details-layout">

                <div className="order-details-main">

                    {/* Order Tracking */}

                    <section className="orders-section">

                        <h2>Track your order</h2>

                        <OrderTimeline status={order.status} />

                    </section>

                    {/* Purchased Products */}

                    <section className="orders-section">

                        <h2>
                            Purchased products ({totalQuantity})
                        </h2>

                        {items.length > 0 ? (
                            items.map((item) => (
                                <OrderItem
                                    key={item.id}
                                    item={item}
                                />
                            ))
                        ) : (
                            <p>
                                Product details are unavailable.
                            </p>
                        )}

                        <div className="order-total-row">

                            <span>Total amount</span>

                            <strong>
                                {formatPrice(order.total_amount)}
                            </strong>

                        </div>

                    </section>

                    {/* Delivery Address */}

                    <section className="orders-section">

                        <h2>Delivery address</h2>

                        <p className="order-shipping-address">
                            {order.shipping_address}
                        </p>

                    </section>

                </div>

                <aside className="surface order-details-sidebar">

                    {/* Order Information */}

                    <section className="orders-section">

                        <h2>Order information</h2>

                        <div className="order-details-info">

                            <div>
                                <span>Order number</span>

                                <strong>
                                    #{order.order_number}
                                </strong>
                            </div>

                            <div>
                                <span>Order date</span>

                                <strong>
                                    {formatDate(order.created_at)}
                                </strong>
                            </div>

                            <div>
                                <span>Order status</span>

                                <OrderStatus
                                    status={order.status}
                                />
                            </div>

                            <div>
                                <span>Total items</span>

                                <strong>{totalQuantity}</strong>
                            </div>

                        </div>

                    </section>

                    {/* Payment Information */}

                    <section className="orders-section">

                        <h2>Payment information</h2>

                        <div className="order-details-info">

                            <div>
                                <span>Payment method</span>

                                <strong>{paymentMethod}</strong>
                            </div>

                            <div>
                                <span>Payment status</span>

                                <strong>{paymentStatus}</strong>
                            </div>

                            <div>
                                <span>Order total</span>

                                <strong>
                                    {formatPrice(order.total_amount)}
                                </strong>
                            </div>

                        </div>

                        {order.payment_status === "REFUND_INITIATED" && (
                            <p className="order-refund-note" role="status">
                                {checkingRefund
                                    ? "Checking your refund with Razorpay…"
                                    : refundMessage || "Your refund is awaiting confirmation."}
                            </p>
                        )}

                        {order.payment_status === "REFUNDED" && (
                            <p className="order-refund-note refunded" role="status">
                                Razorpay has processed your refund.
                                Your bank may take additional time to reflect the amount.
                            </p>
                        )}

                    </section>

                    {/* Order Actions */}

                    <section className="orders-section">

                        <h2>Order actions</h2>

                        <div className="order-details-actions">
                            <ReturnRequest order={order} />
                            {order.payment_status === "REFUND_INITIATED" && (
                                <button
                                    type="button"
                                    className="button button--primary orders-primary-btn"
                                    disabled={checkingRefund || cancellationBusy}
                                    onClick={handleCheckRefund}
                                >
                                    {checkingRefund ? "Checking…" : "Check refund status"}
                                </button>
                            )}

                            <button
                                type="button"
                                className="button orders-secondary-btn"
                                disabled={cancellationBusy || checkingRefund}
                                onClick={() => setReloadKey(previous => previous + 1)}
                            >
                                Refresh order status
                            </button>

                           {canCancelOrder && (
    <button
        type="button"
        className="button button--danger order-cancel-btn"
        disabled={cancellationBusy}
        onClick={handleOpenCancelModal}
    >
        Cancel order
    </button>
)}

                            <Link
                                to="/"
                                className="text-action orders-continue"
                            >
                                Continue shopping
                            </Link>

                        </div>

                    </section>

                </aside>

            </div>

            {showCancelModal && (
    <CancelOrderModal
        order={order}
        processing={cancellationBusy}
        error={cancelError}
        onClose={handleCloseCancelModal}
        onConfirm={handleCancelOrder}
    />
)}
        </main>
    );
};

export default OrderDetailsPage;
