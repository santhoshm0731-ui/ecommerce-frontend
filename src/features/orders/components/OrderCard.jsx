import { Link } from "react-router-dom";
import OrderStatus from "./OrderStatus";
import OrderItem from "./OrderItem";
import ReturnRequest from "./ReturnRequest";

const OrderCard = ({ order }) => {
    const items = order.items ?? [];

    const totalQuantity = items.reduce(
        (total, item) => total + item.quantity,
        0
    );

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

    return (
        <article className="surface order-card">

            <div className="order-card-header">

                <div className="order-card-reference">
                    <span>Order number</span>
                    <h3>#{order.order_number}</h3>
                </div>

                <OrderStatus status={order.status} />

            </div>

            <div className="order-card-information">

                <div>
                    <span>Placed on</span>
                    <strong>
                        {formatDate(order.created_at)}
                    </strong>
                </div>

                <div>
                    <span>Total amount</span>
                    <strong>
                        {formatPrice(order.total_amount)}
                    </strong>
                </div>

                <div>
                    <span>Payment method</span>
                    <strong>
                        {order.payment_method === "COD"
                            ? "Cash on delivery"
                            : "Online payment"}
                    </strong>
                </div>

            </div>

            <div className="order-card-products">

                {items.slice(0, 2).map((item) => (
                    <OrderItem
                        key={item.id}
                        item={item}
                    />
                ))}

                {items.length > 2 && (
                    <p className="order-card-more">
                        + {items.length - 2} more products
                    </p>
                )}

            </div>

            <div className="order-card-footer">

                <span>
                    {totalQuantity}{" "}
                    {totalQuantity === 1 ? "item" : "items"}
                </span>

                <div className="order-card-actions">
                    <ReturnRequest order={order} />
                    <Link
                        to={`/orders/${order.id}`}
                        className="button orders-secondary-btn"
                    >
                        View order
                    </Link>
                </div>

            </div>

        </article>
    );
};

export default OrderCard;
