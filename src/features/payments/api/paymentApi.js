import axiosClient from "../../../shared/api/axiosClient";

export const createPayment = async (checkoutSessionId) => {
    const response = await axiosClient.post(
        "/api/auth/payments/create/",
        {
            checkout_session_id: checkoutSessionId,
        }
    );

    return response.data;
};

export const verifyPayment = async (paymentDetails) => {
    const response = await axiosClient.post(
        "/api/auth/payments/verify/",
        {
            razorpay_order_id: paymentDetails.razorpay_order_id,
            razorpay_payment_id: paymentDetails.razorpay_payment_id,
            razorpay_signature: paymentDetails.razorpay_signature,
        }
    );

    return response.data;
};