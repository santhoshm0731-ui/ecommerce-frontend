import api from "../../../shared/api/axiosClient";

export async function getCart() {
    const response = await api.get("/api/cart/");
    return response.data;
}

export async function createCart() {
    const response = await api.post("/api/cart/", {});
    return response.data;
}

export async function getCartItems() {
    const response = await api.get("/api/cart/items/");
    return response.data;
}

export async function addCartItem(variantId, quantity = 1) {
    const response = await api.post("/api/cart/items/", {
        variant: variantId,
        quantity
    });

    return response.data;
}

export async function updateCartItem(itemId, quantity) {
    const response = await api.patch(
        `/api/cart/items/${itemId}/`,
        { quantity }
    );

    return response.data;
}

export async function removeCartItem(itemId) {
    const response = await api.delete(
        `/api/cart/items/${itemId}/`
    );

    return response.data;
}