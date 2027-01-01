import { Check, Info } from "lucide-react";

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { getOrder } from "../api/orderApi";

import OrderItem from "../components/OrderItem";
import OrderStatus from "../components/OrderStatus";
import LoadError from "../../../components/LoadError";
import ReturnRequest from "../components/ReturnRequest";

import "../styles/Orders.css";

const OrderConfirmationPage = () => {
    const { orderId } = useParams();
    const navigate = useNavigate();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let active = true;

        const loadOrder = async () => {
            try {
                setLoading(true);
                setError(null);
                setOrder(null);

                const data = await getOrder(orderId);

                if (active) {
                    setOrder(data);
                }

            } catch (err) {
                if (active) {
                    setError(err);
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
    }, [orderId, attempt]);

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
                Loading your order...
            </div>
        );
    }

    if (error || !order) {
        return (
            <main>
                <LoadError error={error} title="We couldn’t load your order confirmation"
                    onRetry={() => setAttempt(value => value + 1)}>
                    <button type="button" className="button" onClick={() => navigate("/orders")}>
                        My orders
                    </button>
                </LoadError>
            </main>
        );
    }

    const isCancelled = order.status === "CANCELLED";

    const isConfirmed = [
        "CONFIRMED",
        "PROCESSING",
        "SHIPPED",
        "DELIVERED",
    ].includes(order.status);

    const paymentMethod =
        order.payment_method === "COD"
            ? "Cash on delivery"
            : "Online payment";

    const paymentStatus =
        order.payment_method === "COD"
            ? "Cash on delivery"
            : order.payment_status === "SUCCESS"
                ? "Paid"
                : order.payment_status?.replaceAll("_", " ") ||
                  "Not confirmed";

    const orderItems = order.items ?? [];

    return (
        <main className="order-confirmation-page">

            {/* Confirmation Header */}

            <section className="order-confirmation-hero">

                <div
                    className={`order-confirmation-icon ${
                        isConfirmed ? "success" : "neutral"
                    }`}
                    aria-hidden="true"
                >
                    {isConfirmed ? <Check /> : <Info />}
                </div>

                <h1>
                    {isCancelled
                        ? "Order cancelled"
                        : isConfirmed
                            ? "Order confirmed"
                            : "Order status"}
                </h1>

                <p className="order-confirmation-description">
                    {isCancelled
                        ? "This order has been cancelled."
                        : isConfirmed
                            ? "Thank you for your order."
                            : "Please check your current order status below."}
                </p>

                <p className="order-confirmation-number">
                    Order #{order.order_number}
                </p>

            </section>

            {/* Order Information */}

            <section className="orders-section">

                <h2>Order information</h2>

                <div className="order-information-grid">

                    <div>
                        <span>Order number</span>
                        <strong>#{order.order_number}</strong>
                    </div>

                    <div>
                        <span>Order date</span>
                        <strong>
                            {formatDate(order.created_at)}
                        </strong>
                    </div>

                    <div>
                        <span>Order status</span>
                        <OrderStatus status={order.status} />
                    </div>

                    <div>
                        <span>Payment method</span>
                        <strong>{paymentMethod}</strong>
                    </div>

                    <div>
                        <span>Payment status</span>
                        <strong>{paymentStatus}</strong>
                    </div>

                    <div>
                        <span>Total amount</span>
                        <strong>
                            {formatPrice(order.total_amount)}
                        </strong>
                    </div>

                </div>

            </section>

            {/* Purchased Products */}

            <section className="orders-section">

                <h2>Order summary</h2>

                {orderItems.length > 0 ? (
                    orderItems.map((item) => (
                        <OrderItem
                            key={item.id}
                            item={item}
                        />
                    ))
                ) : (
                    <p>Order item details are unavailable.</p>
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

            {/* Navigation */}

            <div className="order-confirmation-actions">
                <ReturnRequest order={order} />

                <button
                    className="button button--primary orders-primary-btn"
                    onClick={() =>
                        navigate(`/orders/${order.id}`)
                    }
                >
                    View order
                </button>

                <button
                    className="button orders-secondary-btn"
                    onClick={() => navigate("/")}
                >
                    Continue shopping
                </button>

            </div>

        </main>
    );
};

export default OrderConfirmationPage;
