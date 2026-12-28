import axiosClient from "../../../shared/api/axiosClient";

export const getOrders = async () => {
    const response = await axiosClient.get(
        "/api/auth/orders/"
    );

    return response.data;
};

export const getOrder = async (orderId) => {
    const response = await axiosClient.get(
        `/api/auth/orders/${orderId}/`
    );

    return response.data;
};

export const checkRefundStatus = async (orderId) => {
    const response = await axiosClient.post(
        `/api/auth/orders/${orderId}/check-refund/`
    );
    return response.data;
};

export const getOrderItems = async () => {
    const response = await axiosClient.get(
        "/api/auth/orders/items/"
    );

    return response.data;
};

export const cancelOrder = async (orderId) => {
    const response = await axiosClient.post(
        "/api/auth/orders/cancel/",
        {
            order_id: orderId
        }
    );

    return response.data;
};
