import api from "../../../shared/api/axiosClient";

export async function getCategories() {
    const response = await api.get("/api/products/categories/");
    return response.data.categories;
}