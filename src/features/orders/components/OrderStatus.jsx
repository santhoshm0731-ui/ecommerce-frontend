const STATUS_CONFIG = {
    PENDING: {
        label: "Pending",
        className: "pending",
    },
    CONFIRMED: {
        label: "Confirmed",
        className: "confirmed",
    },
    PROCESSING: {
        label: "Processing",
        className: "processing",
    },
    SHIPPED: {
        label: "Shipped",
        className: "shipped",
    },
    DELIVERED: {
        label: "Delivered",
        className: "delivered",
    },
    CANCELLED: {
        label: "Cancelled",
        className: "cancelled",
    },
};

const OrderStatus = ({ status }) => {
    const config = STATUS_CONFIG[status] || {
        label: status || "Unknown",
        className: "unknown",
    };

    return (
        <span
            className={`order-status order-status--${config.className}`}
        >
            <span className="order-status-dot" />

            {config.label}
        </span>
    );
};

export default OrderStatus;