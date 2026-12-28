import axiosClient from "../../../shared/api/axiosClient";

export const checkout = async (addressId, paymentMethod) => {
    const response = await axiosClient.post(
        "/api/auth/orders/checkout/",
        {
            address_id: addressId,
            payment_method: paymentMethod,
        }
    );

    return response.data;
};

export const getCheckoutSessions = async () => {
    const response = await axiosClient.get(
        "/api/auth/orders/checkout-sessions/"
    );

    return response.data;
};

export const getCheckoutSession = async (sessionId) => {
    const response = await axiosClient.get(
        `/api/auth/orders/checkout-sessions/${sessionId}/`
    );

    return response.data;
};

export const reconcileCheckout = async (sessionId) => {
    const response = await axiosClient.post(
        `/api/auth/orders/checkout-sessions/${sessionId}/reconcile/`
    );
    return response.data;
};
