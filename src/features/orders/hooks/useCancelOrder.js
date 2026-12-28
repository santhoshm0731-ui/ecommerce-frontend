import { useRef, useState } from "react";
import { cancelOrder } from "../api/orderApi";

const useCancelOrder = () => {
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState("");

    const processingRef = useRef(false);

    const requestCancellation = async (orderId) => {
        if (processingRef.current) return null;

        processingRef.current = true;

        setProcessing(true);
        setError("");

        try {
            const data = await cancelOrder(orderId);

            return {
                status: "SUCCESS",
                data,
            };

        } catch (error) {
            const response = error.response;

            if (!response || response.status >= 500) {
                setError(
                    "Unable to confirm cancellation. " +
                    "Please check your latest order status."
                );

                return {
                    status: "UNKNOWN",
                };
            }

            const message =
                response.data?.message ||
                response.data?.detail ||
                "Unable to cancel this order.";

            setError(
                typeof message === "string"
                    ? message
                    : "Unable to cancel this order."
            );

            return {
                status: "ERROR",
            };

        } finally {
            processingRef.current = false;
            setProcessing(false);
        }
    };

    const clearError = () => {
        setError("");
    };

    return {
        requestCancellation,
        processing,
        error,
        clearError,
    };
};

export default useCancelOrder;