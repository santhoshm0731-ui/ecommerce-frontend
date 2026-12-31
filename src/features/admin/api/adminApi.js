import api from "../../../shared/api/axiosClient";

export async function checkAdminAccess() {
    const response = await api.get("/api/auth/admin-test/");
    return response.data;
}

export async function getAdminProducts({ page = 1, search = "" } = {}) {
    const response = await api.get("/api/products/", {
        params: { page, page_size: 10, search: search || undefined }
    });
    return response.data;
}

export async function getAdminProductOptions() {
    const [categoriesResponse, subcategoriesResponse] = await Promise.all([
        api.get("/api/products/categories/"),
        api.get("/api/products/subcategories/")
    ]);
    return {
        categories: categoriesResponse.data.categories,
        subcategories: subcategoriesResponse.data.results ?? subcategoriesResponse.data
    };
}

export async function saveAdminProduct(product, productId) {
    const response = productId
        ? await api.patch(`/api/products/${productId}/`, product)
        : await api.post("/api/products/", product);
    return response.data;
}

export async function deleteAdminProduct(productId) {
    await api.delete(`/api/products/${productId}/`);
}

export async function saveAdminVariant(variant, variantId) {
    const response = variantId
        ? await api.patch(`/api/products/variants/${variantId}/`, variant)
        : await api.post("/api/products/variants/", variant);
    return response.data;
}

export async function deleteAdminVariant(variantId) {
    await api.delete(`/api/products/variants/${variantId}/`);
}

export async function saveAdminProductImage(image, imageId) {
    const response = imageId
        ? await api.patch(`/api/products/images/${imageId}/`, image)
        : await api.post("/api/products/images/", image);
    return response.data;
}

export async function deleteAdminProductImage(imageId) {
    await api.delete(`/api/products/images/${imageId}/`);
}

export async function getAdminOrders() {
    const response = await api.get("/api/auth/orders/admin/");
    return response.data.results ?? response.data;
}

export async function updateAdminOrderStatus(orderId, status) {
    const response = await api.patch(`/api/auth/orders/admin/${orderId}/`, { status });
    return response.data;
}

export async function getAdminUsers({ search = "" } = {}) {
    const response = await api.get("/api/auth/admin/users/", {
        params: { search: search || undefined }
    });
    return response.data;
}

export async function updateAdminUserStatus(userId, isActive) {
    const response = await api.patch(`/api/auth/admin/users/${userId}/`, {
        is_active: isActive
    });
    return response.data;
}

export function getAdminErrorMessage(error, fallback) {
    const data = error.response?.data;
    if (typeof data?.detail === "string") return data.detail;
    if (typeof data?.message === "string") return data.message;
    if (typeof data === "string") return data;
    if (data && typeof data === "object") {
        const messages = Object.entries(data).flatMap(([field, value]) => {
            const errors = Array.isArray(value) ? value : [value];
            return errors.filter(message => typeof message === "string")
                .map(message => field === "non_field_errors" ? message : `${field}: ${message}`);
        });
        if (messages.length) return messages.join(" ");
    }
    return fallback;
}
